"""Generates human-readable explanations for a detection result."""
from __future__ import annotations

from app.schemas.analysis import ExplanationPoint


def build_explanation(features: dict, ai_probability: float) -> list[ExplanationPoint]:
    points: list[ExplanationPoint] = []

    jitter = features["jitter"]
    if jitter < 0.015:
        points.append(ExplanationPoint(
            factor="Pitch stability",
            detail=f"Cycle-to-cycle pitch jitter is unusually low ({jitter:.4f}), consistent with vocoder-generated speech.",
            impact=0.3,
        ))
    else:
        points.append(ExplanationPoint(
            factor="Pitch stability",
            detail=f"Pitch jitter ({jitter:.4f}) falls within the natural range typical of human vocal cords.",
            impact=-0.2,
        ))

    pitch_std = features.get("pitch_std_hz") or 0.0
    if pitch_std < 15:
        points.append(ExplanationPoint(
            factor="Pitch variance",
            detail=f"Pitch standard deviation is low ({pitch_std:.1f} Hz), suggesting a flatter, more synthetic intonation pattern.",
            impact=0.25,
        ))
    else:
        points.append(ExplanationPoint(
            factor="Pitch variance",
            detail=f"Natural intonation variance detected ({pitch_std:.1f} Hz standard deviation).",
            impact=-0.15,
        ))

    centroid_std = features["spectral_centroid_std"]
    if centroid_std < 400:
        points.append(ExplanationPoint(
            factor="Spectral variability",
            detail="Spectral centroid shows low frame-to-frame variability, a common signature of neural vocoders.",
            impact=0.2,
        ))
    else:
        points.append(ExplanationPoint(
            factor="Spectral variability",
            detail="Spectral content varies naturally across the recording, consistent with organic speech production.",
            impact=-0.15,
        ))

    energy_std = features["energy_std"]
    if energy_std < 0.02:
        points.append(ExplanationPoint(
            factor="Energy dynamics",
            detail="Loudness envelope is very smooth with minimal micro-variation, atypical of unprocessed human speech.",
            impact=0.15,
        ))
    else:
        points.append(ExplanationPoint(
            factor="Energy dynamics",
            detail="Natural breathing and articulation-driven energy fluctuations were detected.",
            impact=-0.1,
        ))

    points.append(ExplanationPoint(
        factor="Overall model confidence",
        detail=f"The detection model assigned a {ai_probability:.1f}% probability of AI generation based on learned acoustic patterns.",
        impact=(ai_probability - 50) / 100,
    ))

    return points


def risk_level(ai_probability: float) -> str:
    if ai_probability >= 85:
        return "critical"
    if ai_probability >= 60:
        return "high"
    if ai_probability >= 35:
        return "medium"
    return "low"
