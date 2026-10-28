"""Vocal isolation via Demucs.

Music/song uploads (vocals + instrumentation) fall outside the training
distribution of speech-based deepfake detectors, which expect clean spoken
utterances. Stripping the instrumental backing before running detection lets
the same pipeline handle both plain speech and AI-generated songs.
"""
from __future__ import annotations

import logging

import numpy as np
import torch

logger = logging.getLogger(__name__)

_separator = None


def get_separator():
    global _separator
    if _separator is None:
        import demucs.api
        _separator = demucs.api.Separator(model="htdemucs", device="cpu")
    return _separator


def isolate_vocals(y: np.ndarray, sr: int) -> np.ndarray:
    """Given a mono waveform at `sr`, return a mono vocals-only waveform at
    the same sample rate. Falls back to the original signal if separation
    fails for any reason (missing model download, out of memory, etc.)."""
    try:
        separator = get_separator()
        wav = torch.from_numpy(y).float().unsqueeze(0).repeat(2, 1)
        _, separated = separator.separate_tensor(wav, sr)
        vocals = separated["vocals"].mean(dim=0).cpu().numpy()
        return vocals.astype(np.float32)
    except Exception as exc:  # noqa: BLE001 - deliberate broad fallback
        logger.warning("Vocal separation failed, analyzing original mix: %s", exc)
        return y
