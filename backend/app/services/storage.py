"""Lightweight JSON-file-backed history store.

Swappable for a real database (Postgres/Redis) later without touching the API
layer — callers only depend on `save_result` / `list_history` / `get_result`.
"""
from __future__ import annotations

import json
import threading
from pathlib import Path

from app.core.config import get_settings

_lock = threading.Lock()


def _index_path() -> Path:
    return get_settings().results_dir / "history_index.json"


def save_result(result: dict, filename: str) -> None:
    settings = get_settings()
    result_path = settings.results_dir / f"{result['id']}.json"
    with _lock:
        result_path.write_text(json.dumps(result, indent=2))
        index = _read_index()
        index.insert(0, {
            "id": result["id"],
            "filename": filename,
            "ai_probability": result["ai_probability"],
            "prediction": result["prediction"],
            "created_at": result["created_at"],
        })
        _index_path().write_text(json.dumps(index[:500], indent=2))


def _read_index() -> list[dict]:
    path = _index_path()
    if not path.exists():
        return []
    return json.loads(path.read_text())


def list_history(limit: int = 50, offset: int = 0) -> tuple[list[dict], int]:
    index = _read_index()
    return index[offset:offset + limit], len(index)


def get_result(result_id: str) -> dict | None:
    path = get_settings().results_dir / f"{result_id}.json"
    if not path.exists():
        return None
    return json.loads(path.read_text())
