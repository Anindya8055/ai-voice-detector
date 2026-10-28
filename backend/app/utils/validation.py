"""Upload validation and secure filename helpers."""
from __future__ import annotations

import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile

from app.core.config import get_settings

_SAFE_CHARS = re.compile(r"[^A-Za-z0-9._-]")


def secure_filename(filename: str) -> str:
    name = Path(filename).name
    name = _SAFE_CHARS.sub("_", name)
    return name or "upload"


async def validate_upload(file: UploadFile) -> tuple[bytes, str]:
    settings = get_settings()
    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in settings.allowed_extensions:
        raise HTTPException(400, f"Unsupported file type '{suffix}'. Allowed: {sorted(settings.allowed_extensions)}")

    content = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(413, f"File exceeds maximum size of {settings.max_upload_mb}MB")
    if len(content) == 0:
        raise HTTPException(400, "Uploaded file is empty")

    return content, suffix


def unique_upload_path(suffix: str) -> Path:
    settings = get_settings()
    return settings.upload_dir / f"{uuid.uuid4()}{suffix}"
