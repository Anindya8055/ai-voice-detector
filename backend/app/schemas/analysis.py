"""Pydantic schemas for the analysis API surface."""
from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field


class RiskLevel(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class AudioMetadata(BaseModel):
    duration_seconds: float
    sample_rate: int
    channels: int
    bitrate_kbps: int | None = None
    format: str
    file_size_bytes: int


class FeatureSummary(BaseModel):
    mfcc_mean: list[float]
    spectral_centroid_mean: float
    zero_crossing_rate_mean: float
    pitch_mean_hz: float | None
    energy_mean: float


class ExplanationPoint(BaseModel):
    factor: str
    detail: str
    impact: float = Field(description="Signed contribution to the AI probability, -1..1")


class DetectionResult(BaseModel):
    id: str
    ai_probability: float = Field(ge=0, le=100)
    human_probability: float = Field(ge=0, le=100)
    confidence: float = Field(ge=0, le=100)
    risk_level: RiskLevel
    prediction: str
    model_version: str
    inference_time_ms: float
    created_at: str
    metadata: AudioMetadata
    features: FeatureSummary
    explanation: list[ExplanationPoint]
    waveform: list[float]
    spectrogram: list[list[float]]


class AnalyzeResponse(BaseModel):
    success: bool
    result: DetectionResult


class HistoryItem(BaseModel):
    id: str
    filename: str
    ai_probability: float
    prediction: str
    created_at: str


class HistoryResponse(BaseModel):
    items: list[HistoryItem]
    total: int


class ModelInfo(BaseModel):
    name: str
    version: str
    type: str
    description: str
    active: bool


class ModelsResponse(BaseModel):
    models: list[ModelInfo]


class HealthResponse(BaseModel):
    status: str
    version: str
    model_loaded: bool
    uptime_seconds: float
