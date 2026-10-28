"""Application configuration loaded from environment variables."""
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "AI Voice Detector API"
    api_version: str = "1.0.0"
    environment: str = "development"

    cors_origins: list[str] = ["http://localhost:3000"]

    max_upload_mb: int = 100
    allowed_extensions: set[str] = {
        ".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".webm", ".mpeg", ".mpg", ".mpga",
    }

    upload_dir: Path = Path("uploads")
    results_dir: Path = Path("results")

    rate_limit_per_minute: int = 20

    detector_model_id: str = "Gustking/wav2vec2-large-xlsr-deepfake-audio-classification"
    detector_device: str = "cpu"

    redis_url: str | None = None

    def __post_init_paths__(self):
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self.results_dir.mkdir(parents=True, exist_ok=True)


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    settings.results_dir.mkdir(parents=True, exist_ok=True)
    return settings
