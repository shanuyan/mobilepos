from __future__ import annotations

import os
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Food City Smart Supermarket API"
    app_version: str = "1.0.0"
    environment: str = "development"

    # Production / Docker default: PostgreSQL 16 (postgresql+psycopg://foodcity:foodcity123@postgres:5432/foodcity_db)
    # Local fallback when PostgreSQL is not installed locally: SQLite file in ./backend/
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./foodcity_local.db")

    jwt_secret: str = os.getenv("JWT_SECRET", "foodcity-super-secret-jwt-key-change-in-production-2026")
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 12  # 12-hour POS shift
    refresh_token_expire_days: int = 7

    cors_origins: str = "*"


@lru_cache
def get_settings() -> Settings:
    return Settings()
