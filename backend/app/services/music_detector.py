"""AI-generated music/song detector ("fakeprint" spectral model).

Speech deepfake detectors (see detector.py) are trained on spoken-word TTS
artifacts and have no learned signal for AI-generated singing (Suno, Udio,
etc.) — they simply weren't trained on that domain. This model instead
targets the neural-vocoder deconvolution artifacts that music generators
leave in the 1-8kHz spectral band, independent of whether the content is
speech or song. Source: https://huggingface.co/lofcz/ai-music-detector (MIT).
"""
from __future__ import annotations

import logging

import numpy as np
import torch
import torchaudio
from scipy.ndimage import minimum_filter1d

logger = logging.getLogger(__name__)

MODEL_REPO = "lofcz/ai-music-detector"
SAMPLE_RATE = 16000
N_FFT = 8192
FREQ_MIN = 1000
FREQ_MAX = 8000
HULL_AREA = 10
MAX_DB = 5
MIN_DB = -45

_session = None
_input_name = None
_expected_features = None
_stft = None


def _load_session():
    global _session, _input_name, _expected_features, _stft
    if _session is not None:
        return _session

    import onnxruntime as ort
    from huggingface_hub import hf_hub_download

    model_path = hf_hub_download(repo_id=MODEL_REPO, filename="ai_music_detector.onnx")
    _session = ort.InferenceSession(model_path)
    _input_name = _session.get_inputs()[0].name
    _expected_features = _session.get_inputs()[0].shape[1]
    # Matches the reference training/inference pipeline exactly (center=True
    # padding, power spectrogram) - a hand-rolled FFT here previously produced
    # near-zero probabilities for genuine AI-generated songs due to framing
    # mismatch against what the model was trained on.
    _stft = torchaudio.transforms.Spectrogram(n_fft=N_FFT, power=2, normalized=False)
    return _session


def _compute_fakeprint(y: np.ndarray, sr: int) -> np.ndarray:
    """Mean power spectrum -> lower spectral envelope removal -> normalized
    residue in the 1-8kHz band. Must match the model's training pipeline."""
    if sr != SAMPLE_RATE:
        import librosa
        y = librosa.resample(y, orig_sr=sr, target_sr=SAMPLE_RATE)

    with torch.no_grad():
        audio = torch.from_numpy(y).float().unsqueeze(0)
        spec = _stft(audio)
        spec_db = 10 * torch.log10(torch.clamp(spec, min=1e-10, max=1e6))
        mean_spectrum = spec_db.mean(dim=(0, 2)).numpy()

    freq_bins = np.linspace(0, SAMPLE_RATE / 2, num=(N_FFT // 2) + 1)
    freq_mask = (freq_bins >= FREQ_MIN) & (freq_bins <= FREQ_MAX)
    freq_spectrum = mean_spectrum[freq_mask]

    hull = minimum_filter1d(freq_spectrum, size=HULL_AREA, mode="nearest")
    hull = np.clip(hull, MIN_DB, None)

    residue = np.clip(freq_spectrum - hull, 0, None)
    residue = np.clip(residue, 0, MAX_DB)
    max_val = np.max(residue) + 1e-6
    return (residue / max_val).astype(np.float32)


def predict_music_ai_probability(y: np.ndarray, sr: int) -> float | None:
    """Returns AI-generated-music probability in [0, 100], or None if the
    model couldn't be loaded/run (caller should fall back gracefully)."""
    try:
        session = _load_session()
        fakeprint = _compute_fakeprint(y, sr)

        if len(fakeprint) != _expected_features:
            old_x = np.linspace(0, 1, len(fakeprint))
            new_x = np.linspace(0, 1, _expected_features)
            fakeprint = np.interp(new_x, old_x, fakeprint).astype(np.float32)

        outputs = session.run(None, {_input_name: fakeprint.reshape(1, -1)})
        probability = float(outputs[0][0, 0])
        return probability * 100
    except Exception as exc:  # noqa: BLE001 - deliberate broad fallback
        logger.warning("Music fakeprint detector unavailable: %s", exc)
        return None
