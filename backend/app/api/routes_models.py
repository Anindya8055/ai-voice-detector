from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.analysis import ModelInfo, ModelsResponse
from app.services.detector import HeuristicDetector, get_detector

router = APIRouter()


@router.get("/models", response_model=ModelsResponse)
async def list_models() -> ModelsResponse:
    settings = get_settings()
    detector = get_detector()
    is_heuristic = isinstance(detector, HeuristicDetector)

    return ModelsResponse(models=[
        ModelInfo(
            name="Primary Detector",
            version=detector.model_version,
            type="heuristic-dsp" if is_heuristic else "wav2vec2-classification",
            description=(
                "DSP heuristic fallback analyzing jitter, pitch and spectral variance."
                if is_heuristic
                else f"Pretrained transformer classifier ({settings.detector_model_id})."
            ),
            active=True,
        ),
    ])
