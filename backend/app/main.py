"""AI Voice Detector API entrypoint."""
from __future__ import annotations

import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.api import routes_analyze, routes_health, routes_history, routes_models
from app.core.config import get_settings

logging.basicConfig(level=logging.INFO)

settings = get_settings()
limiter = Limiter(key_func=get_remote_address, default_limits=[f"{settings.rate_limit_per_minute}/minute"])

app = FastAPI(
    title=settings.app_name,
    version=settings.api_version,
    description="Production-grade AI-generated voice detection API.",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logging.exception("Unhandled error on %s", request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


app.include_router(routes_health.router, prefix="/api", tags=["health"])
app.include_router(routes_analyze.router, prefix="/api", tags=["analyze"])
app.include_router(routes_history.router, prefix="/api", tags=["history"])
app.include_router(routes_models.router, prefix="/api", tags=["models"])
