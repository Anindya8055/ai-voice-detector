import time

from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.analysis import HealthResponse
from app.services.detector import get_detector

router = APIRouter()
_start_time = time.time()


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    settings = get_settings()
    detector = get_detector()
    return HealthResponse(
        status="ok",
        version=settings.api_version,
        model_loaded=detector is not None,
        uptime_seconds=round(time.time() - _start_time, 2),
    )
