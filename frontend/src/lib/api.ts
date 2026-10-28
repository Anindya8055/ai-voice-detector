import { AnalyzeResponse, HistoryResponse, ModelsResponse } from "@/types/analysis";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed with ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function analyzeAudio(file: File): Promise<AnalyzeResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/api/analyze`, { method: "POST", body: form });
  return handle<AnalyzeResponse>(res);
}

export async function fetchHistory(limit = 50): Promise<HistoryResponse> {
  const res = await fetch(`${API_BASE}/api/history?limit=${limit}`);
  return handle<HistoryResponse>(res);
}

export async function fetchModels(): Promise<ModelsResponse> {
  const res = await fetch(`${API_BASE}/api/models`);
  return handle<ModelsResponse>(res);
}

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  return handle(res);
}
