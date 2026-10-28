"""Classical DSP feature extraction used for explanation and heuristics."""
from __future__ import annotations

import librosa
import numpy as np

N_MFCC = 20


def extract_features(y: np.ndarray, sr: int) -> dict:
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=N_MFCC)
    spectral_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
    zcr = librosa.feature.zero_crossing_rate(y)
    rms = librosa.feature.rms(y=y)

    # librosa.yin is dramatically faster than pyin (no HMM/Viterbi decoding)
    # at the cost of not distinguishing voiced/unvoiced frames itself, so we
    # approximate that by keeping only frames with above-threshold energy.
    f0 = librosa.yin(y, fmin=librosa.note_to_hz("C2"), fmax=librosa.note_to_hz("C7"), sr=sr)
    frame_rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
    n = min(len(f0), len(frame_rms))
    voiced_mask = frame_rms[:n] > (frame_rms.max() * 0.1 if frame_rms.max() > 0 else 0)
    voiced_f0 = f0[:n][voiced_mask]

    return {
        "mfcc_mean": mfcc.mean(axis=1).tolist(),
        "mfcc_std": mfcc.std(axis=1).tolist(),
        "spectral_centroid_mean": float(spectral_centroid.mean()),
        "spectral_centroid_std": float(spectral_centroid.std()),
        "zero_crossing_rate_mean": float(zcr.mean()),
        "energy_mean": float(rms.mean()),
        "energy_std": float(rms.std()),
        "pitch_mean_hz": float(voiced_f0.mean()) if voiced_f0.size else None,
        "pitch_std_hz": float(voiced_f0.std()) if voiced_f0.size else None,
        "jitter": _jitter(voiced_f0),
    }


def _jitter(f0: np.ndarray) -> float:
    """Cycle-to-cycle pitch variability; unnaturally low jitter is a common
    synthetic-speech artifact because TTS vocoders produce very stable pitch."""
    if f0.size < 3:
        return 0.0
    diffs = np.abs(np.diff(f0))
    return float(diffs.mean() / (f0.mean() + 1e-6))


def compute_waveform_preview(y: np.ndarray, points: int = 400) -> list[float]:
    if y.size == 0:
        return [0.0] * points
    chunks = np.array_split(y, points)
    return [float(np.abs(c).max()) if c.size else 0.0 for c in chunks]


def compute_spectrogram_preview(y: np.ndarray, sr: int, bins: int = 64, frames: int = 128) -> list[list[float]]:
    S = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=bins)
    S_db = librosa.power_to_db(S, ref=np.max)
    if S_db.shape[1] > frames:
        idx = np.linspace(0, S_db.shape[1] - 1, frames).astype(int)
        S_db = S_db[:, idx]
    normalized = (S_db - S_db.min()) / (S_db.max() - S_db.min() + 1e-6)
    return normalized.tolist()
