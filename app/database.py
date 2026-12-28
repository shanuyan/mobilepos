from __future__ import annotations

import os
import sqlite3
from pathlib import Path
from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import get_settings

IS_VERCEL = os.getenv("VERCEL") == "1"
CLOUD_SQLITE_PATH = "/tmp/foodcity_cloud.db"
CLOUD_SNAP_PATH = "/tmp/foodcity_cloud_snap.db"
BLOB_DB_KEY = "foodcity_cloud.db"


class Base(DeclarativeBase):
    pass


def is_postgres_url(raw_url: str) -> bool:
    return raw_url.strip().startswith(("postgresql", "postgres"))


def _normalize_database_url(raw_url: str) -> str:
    url = raw_url.strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    if IS_VERCEL and url.startswith("sqlite"):
        return f"sqlite:///{CLOUD_SQLITE_PATH}"
    return url


def active_database_driver() -> str:
    settings = get_settings()
    if is_postgres_url(settings.database_url):
        return "postgresql"
    if IS_VERCEL and os.getenv("BLOB_READ_WRITE_TOKEN"):
        return "vercel-blob-cloud-db"
    if IS_VERCEL:
        return "vercel-sqlite"
    return "sqlite-local"


def using_vercel_blob_sqlite() -> bool:
    settings = get_settings()
    return IS_VERCEL and (not is_postgres_url(settings.database_url)) and bool(os.getenv("BLOB_READ_WRITE_TOKEN"))


def _build_engine():
    settings = get_settings()
    url = _normalize_database_url(settings.database_url)
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    return create_engine(url, connect_args=connect_args, pool_pre_ping=True)


engine = _build_engine()
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


async def hydrate_cloud_db_from_blob() -> bool:
    """Downloads persisted SQLite database snapshot from private Vercel Blob on cold start."""
    if not using_vercel_blob_sqlite():
        return False
    try:
        from vercel import blob  # type: ignore

        result = await blob.get_blob(BLOB_DB_KEY, access="private")
        body = getattr(result, "body", None)
        if body and len(body) > 1024:
            engine.dispose()
            Path(CLOUD_SQLITE_PATH).write_bytes(body)
            return True
    except Exception:
        # First boot before blob exists — fresh DB will be created, seeded, and persisted
        return False
    return False


async def persist_cloud_db_to_blob() -> bool:
    """Atomically snapshots SQLite DB via sqlite3 backup() and saves it to private Vercel Blob."""
    if not using_vercel_blob_sqlite():
        return False
    if not Path(CLOUD_SQLITE_PATH).exists():
        return False
    try:
        from vercel import blob  # type: ignore

        src = sqlite3.connect(CLOUD_SQLITE_PATH)
        dst = sqlite3.connect(CLOUD_SNAP_PATH)
        try:
            src.backup(dst)
        finally:
            dst.close()
            src.close()

        data = Path(CLOUD_SNAP_PATH).read_bytes()
        await blob.put_blob(
            BLOB_DB_KEY,
            data,
            access="private",
            content_type="application/octet-stream",
            add_random_suffix=False,
            allow_overwrite=True,
        )
        return True
    except Exception:
        return False


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
