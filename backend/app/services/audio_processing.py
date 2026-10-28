"""Audio ingestion: format conversion, normalization, and preprocessing."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import librosa
import numpy as np

TARGET_SR = 16000

# Detection quality plateaus well before this; capping keeps worst-case
# latency bounded regardless of upload length (a full-length large transformer
# pass + pyin pitch tracking over several minutes of audio can take many
# minutes on CPU). Full duration is still reported in metadata.
MAX_ANALYSIS_SECONDS = 45


class AudioProcessingError(Exception):
    pass


def convert_to_wav(src_path: Path, dst_path: Path) -> None:
    """Use ffmpeg to normalize any supported input into 16kHz mono PCM WAV.
    Capped to the analysis window so transcoding a long upload doesn't waste
    time on audio that gets truncated right after anyway."""
    cmd = [
        "ffmpeg", "-y", "-i", str(src_path),
        "-t", str(MAX_ANALYSIS_SECONDS + 5),
        "-ac", "1", "-ar", str(TARGET_SR), "-sample_fmt", "s16",
        str(dst_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise AudioProcessingError(f"ffmpeg conversion failed: {proc.stderr[-500:]}")


def load_and_preprocess(path: Path) -> tuple[np.ndarray, int]:
    """Load audio, resample to 16kHz mono, trim silence, peak-normalize, and
    cap to MAX_ANALYSIS_SECONDS to bound worst-case processing time."""
    y, sr = librosa.load(str(path), sr=TARGET_SR, mono=True, duration=MAX_ANALYSIS_SECONDS + 5)
    y, _ = librosa.effects.trim(y, top_db=30)
    if y.size == 0:
        raise AudioProcessingError("Audio contains no detectable signal after silence trimming.")
    max_samples = MAX_ANALYSIS_SECONDS * sr
    if y.size > max_samples:
        y = y[:max_samples]
    peak = np.max(np.abs(y))
    if peak > 0:
        y = y / peak * 0.95
    return y.astype(np.float32), sr


def probe_metadata(path: Path) -> dict:
    """Use ffprobe to read container/codec metadata for any supported format
    (soundfile/libsndfile can't natively read MP3/M4A/AAC containers)."""
    cmd = [
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise AudioProcessingError(f"ffprobe failed to read metadata: {proc.stderr[-500:]}")

    probe = json.loads(proc.stdout)
    audio_stream = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), None)
    if audio_stream is None:
        raise AudioProcessingError("No audio stream found in uploaded file.")

    fmt = probe.get("format", {})
    duration = float(fmt.get("duration") or audio_stream.get("duration") or 0)
    bit_rate = fmt.get("bit_rate") or audio_stream.get("bit_rate")

    return {
        "duration_seconds": round(duration, 3),
        "sample_rate": int(audio_stream.get("sample_rate") or TARGET_SR),
        "channels": int(audio_stream.get("channels") or 1),
        "bitrate_kbps": int(int(bit_rate) / 1000) if bit_rate else None,
        "format": (fmt.get("format_name") or path.suffix.lstrip(".")).split(",")[0],
        "file_size_bytes": path.stat().st_size,
    }
