import io
import wave

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _make_wav_bytes(seconds: float = 1.0, sr: int = 16000) -> bytes:
    import numpy as np
    buf = io.BytesIO()
    t = np.linspace(0, seconds, int(sr * seconds), endpoint=False)
    signal = (0.3 * np.sin(2 * np.pi * 220 * t) * 32767).astype("int16")
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(signal.tobytes())
    buf.seek(0)
    return buf.read()


def test_health():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_models():
    resp = client.get("/api/models")
    assert resp.status_code == 200
    assert len(resp.json()["models"]) >= 1


def test_analyze_valid_wav():
    audio_bytes = _make_wav_bytes()
    resp = client.post(
        "/api/analyze",
        files={"file": ("test.wav", audio_bytes, "audio/wav")},
    )
    assert resp.status_code == 200
    data = resp.json()["result"]
    assert 0 <= data["ai_probability"] <= 100
    assert data["metadata"]["sample_rate"] == 16000


def test_analyze_rejects_bad_extension():
    resp = client.post(
        "/api/analyze",
        files={"file": ("test.exe", b"not audio", "application/octet-stream")},
    )
    assert resp.status_code == 400


def test_history_empty_or_list():
    resp = client.get("/api/history")
    assert resp.status_code == 200
    assert "items" in resp.json()
