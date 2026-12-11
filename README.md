# VoiceGuard AI — AI Voice Detector

![AI Voice Detector](docs/cover.jpg)


A production-ready web application that detects whether an uploaded audio recording is AI-generated or human speech, with forensic-grade analysis: probability scores, confidence rating, waveform/spectrogram visualization, and a plain-English explanation.

## Screenshots

**Upload a recording**

![Upload a recording](docs/screenshots/upload.jpg)

**Result: verdict, probability, waveform and spectrogram**

![Result: verdict, probability, waveform and spectrogram](docs/screenshots/result.jpg)

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, react-dropzone
- **Backend**: FastAPI, Python 3.12+, Pydantic, Uvicorn
- **AI**: Pretrained wav2vec2-based audio deepfake classifier (HuggingFace Transformers), with an explainable DSP-heuristic fallback (librosa: MFCC, pitch/jitter, spectral centroid, energy) if the model can't be loaded (no internet / no GPU)
- **Audio**: FFmpeg (format conversion), librosa/soundfile (preprocessing & features)

## Folder Structure

```
backend/
  app/
    main.py                 # FastAPI app, CORS, rate limiting
    core/config.py          # Settings (env-driven)
    api/                    # Route modules (health, analyze, history, models)
    schemas/analysis.py     # Pydantic request/response models
    services/
      audio_processing.py   # ffmpeg conversion, resample, trim, normalize
      feature_extraction.py # MFCC, pitch, spectral centroid, ZCR, energy
      detector.py           # Wav2Vec2Detector + HeuristicDetector fallback
      explainer.py          # Human-readable explanation generation
      analysis_pipeline.py  # Orchestrates the full pipeline end-to-end
      storage.py            # JSON-file history store (swap for a DB later)
    utils/validation.py     # Upload validation, secure filenames
  tests/test_api.py
  requirements.txt
  Dockerfile
  render.yaml

frontend/
  app/                      # Next.js App Router pages
    page.tsx                # Landing page
    result/[id]/page.tsx    # Result dashboard route
    history/page.tsx        # Detection history
    docs/page.tsx           # Links to Swagger/ReDoc
  src/
    components/
      landing/               # Hero, features, how-it-works, FAQ
      upload/                # Dropzone, analyzing overlay
      dashboard/             # Result dashboard, stat cards, explanation, export
      charts/                # Waveform, spectrogram, donut, gauge
      layout/                # Navbar, footer, theme
      ui/                    # Button, Card primitives
    lib/                     # api.ts, utils.ts
    types/analysis.ts        # Shared TypeScript types
  tests/utils.test.ts
  Dockerfile
  vercel.json

docker-compose.yml
```

## Installation

### Prerequisites
- Node.js 20+
- Python 3.12+
- FFmpeg installed and on PATH

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows; use `source .venv/bin/activate` on macOS/Linux
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

API available at `http://localhost:8000`, Swagger UI at `/docs`.

### Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

App available at `http://localhost:3000`.

## Model Setup

The detector defaults to a pretrained HuggingFace audio-classification checkpoint (`DETECTOR_MODEL_ID` in `backend/.env`). On first request it downloads the model from HuggingFace Hub — this requires internet access and several hundred MB of disk. If the model can't be loaded (no internet, incompatible checkpoint, out of memory), the API automatically falls back to `HeuristicDetector`, a fully explainable DSP-based scorer (jitter, pitch variance, spectral/energy variance) so the app keeps working.

To swap in a different model, implement `BaseDetector.predict()` in `backend/app/services/detector.py` and point `DETECTOR_MODEL_ID` at it, or wire in an ONNX Runtime session directly for faster CPU inference.

## API Documentation

- `GET /api/health` — service + model status
- `POST /api/upload` — store a file, get an upload reference
- `POST /api/analyze` — upload + run the full detection pipeline, returns `DetectionResult`
- `GET /api/history` — paginated list of past analyses
- `GET /api/history/{id}` — full stored result
- `GET /api/models` — active model info

Interactive Swagger UI: `http://localhost:8000/docs`. ReDoc: `http://localhost:8000/redoc`.

## Testing

```bash
# Backend
cd backend && pytest

# Frontend
cd frontend && npm run test
```

## Deployment

### Docker (full stack)

```bash
docker-compose up --build
```

### Frontend → Vercel
Deploy the `frontend/` directory as a Vercel project. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.

### Backend → Render / Railway
Use `backend/render.yaml` (Render) or point Railway at `backend/Dockerfile`. Set `CORS_ORIGINS` to your frontend's deployed URL, and configure `DETECTOR_MODEL_ID` / `DETECTOR_DEVICE`.

### Ubuntu VPS
```bash
git clone <repo> && cd <repo>
docker-compose up -d --build
```
Put Nginx in front for TLS termination and to serve both services under one domain.

## Environment Variables

**Backend** (`backend/.env`): see `backend/.env.example` — `CORS_ORIGINS`, `MAX_UPLOAD_MB`, `RATE_LIMIT_PER_MINUTE`, `DETECTOR_MODEL_ID`, `DETECTOR_DEVICE`, `REDIS_URL`.

**Frontend** (`frontend/.env.local`): see `frontend/.env.local.example` — `NEXT_PUBLIC_API_URL`.

## Troubleshooting

- **"ffmpeg conversion failed"**: FFmpeg isn't installed or not on PATH. Install it (`apt install ffmpeg` / `brew install ffmpeg` / Windows binary + PATH entry).
- **Model download fails / very slow first request**: no internet access, or the HF checkpoint is large. The API automatically falls back to the heuristic detector — check `/api/models` to see which is active.
- **CORS errors in the browser**: make sure `CORS_ORIGINS` in the backend `.env` includes the exact frontend origin.
- **413 on upload**: file exceeds `MAX_UPLOAD_MB` (default 100MB).
- **Rate limited (429)**: default is 20 requests/minute per IP; adjust `RATE_LIMIT_PER_MINUTE`.

## Notes on Scope

This build covers the core product end-to-end: upload → preprocessing → feature extraction → detection → explanation → premium dashboard, plus dark/light theming, SEO metadata, Docker/Vercel/Render deployment configs, and tests. Bonus items from the original spec not yet implemented (auth, PWA/offline, live mic detection, batch upload, multilingual UI, admin panel, GPU acceleration, ensemble voting) are straightforward to add on top of this architecture — the detector, storage, and API layers are already designed to be swapped/extended without touching the frontend contract.
