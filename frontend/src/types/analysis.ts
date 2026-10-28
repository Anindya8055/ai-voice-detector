export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface AudioMetadata {
  duration_seconds: number;
  sample_rate: number;
  channels: number;
  bitrate_kbps: number | null;
  format: string;
  file_size_bytes: number;
}

export interface FeatureSummary {
  mfcc_mean: number[];
  spectral_centroid_mean: number;
  zero_crossing_rate_mean: number;
  pitch_mean_hz: number | null;
  energy_mean: number;
}

export interface ExplanationPoint {
  factor: string;
  detail: string;
  impact: number;
}

export interface DetectionResult {
  id: string;
  ai_probability: number;
  human_probability: number;
  confidence: number;
  risk_level: RiskLevel;
  prediction: string;
  model_version: string;
  inference_time_ms: number;
  created_at: string;
  metadata: AudioMetadata;
  features: FeatureSummary;
  explanation: ExplanationPoint[];
  waveform: number[];
  spectrogram: number[][];
}

export interface AnalyzeResponse {
  success: boolean;
  result: DetectionResult;
}

export interface HistoryItem {
  id: string;
  filename: string;
  ai_probability: number;
  prediction: string;
  created_at: string;
}

export interface HistoryResponse {
  items: HistoryItem[];
  total: number;
}

export interface ModelInfo {
  name: string;
  version: string;
  type: string;
  description: string;
  active: boolean;
}

export interface ModelsResponse {
  models: ModelInfo[];
}
