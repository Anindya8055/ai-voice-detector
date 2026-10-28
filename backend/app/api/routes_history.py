from fastapi import APIRouter, Query

from app.schemas.analysis import HistoryItem, HistoryResponse
from app.services import storage

router = APIRouter()


@router.get("/history", response_model=HistoryResponse)
async def get_history(limit: int = Query(50, le=200), offset: int = Query(0, ge=0)) -> HistoryResponse:
    items, total = storage.list_history(limit=limit, offset=offset)
    return HistoryResponse(items=[HistoryItem(**item) for item in items], total=total)


@router.get("/history/{result_id}")
async def get_history_item(result_id: str):
    result = storage.get_result(result_id)
    if result is None:
        from fastapi import HTTPException
        raise HTTPException(404, "Result not found")
    return result
