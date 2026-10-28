"""Upload + analyze endpoints. `/upload` stores the file and returns a
reference; `/analyze` accepts a file directly and returns the full detection
result in one call (used by the frontend upload-and-detect flow)."""
from __future__ import annotations

import logging

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.analysis import AnalyzeResponse
from app.services.analysis_pipeline import run_analysis
from app.services.audio_processing import AudioProcessingError
from app.utils.validation import secure_filename, unique_upload_path, validate_upload

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    content, suffix = await validate_upload(file)
    path = unique_upload_path(suffix)
    path.write_bytes(content)
    return {"upload_id": path.stem, "filename": secure_filename(file.filename or ""), "size": len(content)}


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_audio(file: UploadFile = File(...)):
    content, suffix = await validate_upload(file)
    path = unique_upload_path(suffix)
    path.write_bytes(content)

    try:
        result = run_analysis(path, secure_filename(file.filename or "audio"))
    except AudioProcessingError as exc:
        raise HTTPException(422, str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        logger.exception("Analysis failed")
        raise HTTPException(500, "Internal analysis error") from exc

    return AnalyzeResponse(success=True, result=result)
