"""AI-vs-human voice detector.

Primary path: a pretrained wav2vec2-based deepfake-audio classifier loaded from
HuggingFace. If the model cannot be downloaded/loaded (no internet, disk space,
etc.) the service falls back to a transparent DSP heuristic so the API never
goes down. The interface (`Detector.predict`) is stable either way, so a new
model can be swapped in by implementing the same method.
"""
from __future__ import annotations

import logging
import time
from dataclasses import dataclass

import numpy as np

from app.core.config import get_settings

logger = logging.getLogger(__name__)

MODEL_VERSION_HEURISTIC = "heuristic-dsp-v1"


@dataclass
class RawPrediction:
    ai_probability: float
    model_version: str
    inference_time_ms: float


class BaseDetector:
    model_version: str = "base"

    def predict(self, y: np.ndarray, sr: int, features: dict) -> RawPrediction:
        raise NotImplementedError


class HeuristicDetector(BaseDetector):
    """Explainable fallback: combines jitter, pitch stability, spectral
    flatness, and energy variance into a score. Not state-of-the-art, but
    always available and every contribution is explainable."""

    model_version = MODEL_VERSION_HEURISTIC

    def predict(self, y: np.ndarray, sr: int, features: dict) -> RawPrediction:
        start = time.perf_counter()

        jitter = features["jitter"]
        pitch_std = features.get("pitch_std_hz") or 0.0
        energy_std = features["energy_std"]
        centroid_std = features["spectral_centroid_std"]

        # Low jitter + low pitch variance + low centroid variance => more
        # likely synthetic (TTS vocoders tend to produce very "clean",
        # low-variance signals compared to human vocal tract noise).
        jitter_score = 1.0 - min(jitter / 0.05, 1.0)
        pitch_score = 1.0 - min(pitch_std / 40.0, 1.0)
        energy_score = 1.0 - min(energy_std / 0.05, 1.0)
        centroid_score = 1.0 - min(centroid_std / 800.0, 1.0)

        ai_probability = float(
            np.clip(
                100 * (0.35 * jitter_score + 0.25 * pitch_score + 0.2 * energy_score + 0.2 * centroid_score),
                1,
                99,
            )
        )
        elapsed = (time.perf_counter() - start) * 1000
        return RawPrediction(ai_probability, self.model_version, elapsed)


class Wav2Vec2Detector(BaseDetector):
    """Wraps a pretrained HF sequence-classification checkpoint fine-tuned
    for synthetic speech detection."""

    def __init__(self, model_id: str, device: str = "cpu"):
        import torch
        from transformers import AutoFeatureExtractor, AutoModelForAudioClassification

        self.torch = torch
        self.device = device
        self.feature_extractor = AutoFeatureExtractor.from_pretrained(model_id)
        self.model = AutoModelForAudioClassification.from_pretrained(model_id).to(device)
        self.model.eval()
        self.model_version = model_id
        self.id2label = self.model.config.id2label

    def predict(self, y: np.ndarray, sr: int, features: dict) -> RawPrediction:
        start = time.perf_counter()
        inputs = self.feature_extractor(y, sampling_rate=sr, return_tensors="pt")
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        with self.torch.no_grad():
            logits = self.model(**inputs).logits
            probs = self.torch.softmax(logits, dim=-1)[0].cpu().numpy()

        ai_prob = 0.0
        for idx, label in self.id2label.items():
            if any(tok in label.lower() for tok in ("fake", "spoof", "synthetic", "ai")):
                ai_prob += float(probs[int(idx)])
        if ai_prob == 0.0:
            # Unknown label scheme: assume index 1 is the positive (fake) class.
            ai_prob = float(probs[1]) if len(probs) > 1 else float(probs[0])

        elapsed = (time.perf_counter() - start) * 1000
        return RawPrediction(ai_prob * 100, self.model_version, elapsed)


_detector_instance: BaseDetector | None = None


def get_detector() -> BaseDetector:
    global _detector_instance
    if _detector_instance is not None:
        return _detector_instance

    settings = get_settings()
    try:
        _detector_instance = Wav2Vec2Detector(settings.detector_model_id, settings.detector_device)
        logger.info("Loaded pretrained detector %s", settings.detector_model_id)
    except Exception as exc:  # noqa: BLE001 - deliberate broad fallback
        logger.warning("Falling back to heuristic detector: %s", exc)
        _detector_instance = HeuristicDetector()
    return _detector_instance
