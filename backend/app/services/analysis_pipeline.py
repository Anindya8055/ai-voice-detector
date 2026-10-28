"""Orchestrates the full detection pipeline: preprocess -> features -> model
-> post-process -> explanation -> persisted result."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from pathlib import Path

from app.core.config import get_settings
from app.schemas.analysis import (
    AudioMetadata,
    DetectionResult,
    ExplanationPoint,
    FeatureSummary,
)
from app.services import storage
from app.services.audio_processing import convert_to_wav, load_and_preprocess, probe_metadata
from app.services.detector import get_detector
from app.services.explainer import build_explanation, risk_level
from app.services.feature_extraction import (
    compute_spectrogram_preview,
    compute_waveform_preview,
    extract_features,
)
from app.services.music_detector import predict_music_ai_probability

MUSIC_MODEL_VERSION = "lofcz/ai-music-detector"


def run_analysis(upload_path: Path, original_filename: str) -> DetectionResult:
    settings = get_settings()

    metadata = probe_metadata(upload_path)

    wav_path = upload_path
    if upload_path.suffix.lower() != ".wav":
        wav_path = upload_path.with_suffix(".processed.wav")
        convert_to_wav(upload_path, wav_path)

    y, sr = load_and_preprocess(wav_path)
    features = extract_features(y, sr)

    detector = get_detector()
    raw = detector.predict(y, sr, features)
    speech_ai_probability = round(raw.ai_probability, 2)

    # Speech deepfake models have no learned signal for AI-generated singing
    # (Suno/Udio-style generation) since they're trained purely on spoken-word
    # spoofing corpora. Run a second, music-specific spectral-artifact model
    # on the original mix and take the stronger signal of the two.
    music_ai_probability = predict_music_ai_probability(y, sr)

    if music_ai_probability is not None and music_ai_probability > speech_ai_probability:
        ai_probability = round(music_ai_probability, 2)
        model_version = f"{raw.model_version} + {MUSIC_MODEL_VERSION}"
        explanation = build_explanation(features, speech_ai_probability)
        explanation.append(ExplanationPoint(
            factor="Music generation artifacts",
            detail=(
                f"A spectral fakeprint model tuned for AI-generated songs (Suno/Udio-style) "
                f"detected a {music_ai_probability:.1f}% probability of synthetic vocoder "
                f"artifacts, stronger than the speech model's signal."
            ),
            impact=(music_ai_probability - 50) / 100,
        ))
    else:
        ai_probability = speech_ai_probability
        model_version = raw.model_version
        explanation = build_explanation(features, speech_ai_probability)
        if music_ai_probability is not None:
            explanation.append(ExplanationPoint(
                factor="Music generation artifacts",
                detail=(
                    f"The music-specific fakeprint model found only a {music_ai_probability:.1f}% "
                    f"probability of AI song-generation artifacts."
                ),
                impact=(music_ai_probability - 50) / 100,
            ))

    human_probability = round(100 - ai_probability, 2)
    confidence = round(abs(ai_probability - 50) * 2, 2)
    prediction = "AI-Generated" if ai_probability >= 50 else "Human"

    result = DetectionResult(
        id=str(uuid.uuid4()),
        ai_probability=ai_probability,
        human_probability=human_probability,
        confidence=confidence,
        risk_level=risk_level(ai_probability),
        prediction=prediction,
        model_version=model_version,
        inference_time_ms=round(raw.inference_time_ms, 2),
        created_at=datetime.now(timezone.utc).isoformat(),
        metadata=AudioMetadata(**metadata),
        features=FeatureSummary(
            mfcc_mean=features["mfcc_mean"],
            spectral_centroid_mean=features["spectral_centroid_mean"],
            zero_crossing_rate_mean=features["zero_crossing_rate_mean"],
            pitch_mean_hz=features["pitch_mean_hz"],
            energy_mean=features["energy_mean"],
        ),
        explanation=explanation,
        waveform=compute_waveform_preview(y),
        spectrogram=compute_spectrogram_preview(y, sr),
    )

    storage.save_result(result.model_dump(mode="json"), original_filename)
    return result
