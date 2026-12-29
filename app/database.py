from __future__ import annotations

import os
import sqlite3
import time
from pathlib import Path
from typing import Generator, Optional

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import get_settings

IS_VERCEL = os.getenv("VERCEL") == "1"
CLOUD_SQLITE_PATH = "/tmp/foodcity_cloud.db"
CLOUD_SNAP_PATH = "/tmp/foodcity_cloud_snap.db"
BLOB_DB_KEY = "foodcity_cloud.db"
_last_blob_status = "not-applicable"
_last_blob_etag: Optional[str] = None
_last_etag_check_ts: float = 0.0


def blob_sync_status() -> str:
    return _last_blob_status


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
    """Downloads persisted SQLite database snapshot from private Vercel Blob on cold start or ETag change."""
    global _last_blob_status, _last_blob_etag, _last_etag_check_ts
    if not using_vercel_blob_sqlite():
        return False
    try:
        from vercel import blob  # type: ignore

        result = await blob.get_blob(BLOB_DB_KEY, access="private")
        body = getattr(result, "body", None)
        meta = getattr(result, "metadata", None)
        etag = getattr(meta, "etag", None) or getattr(result, "etag", None)
        if body and len(body) > 1024:
            engine.dispose()
            Path(CLOUD_SQLITE_PATH).write_bytes(body)
            _last_blob_etag = etag
            _last_etag_check_ts = time.monotonic()
            _last_blob_status = f"hydrated ({len(body)} bytes)"
            return True
        _last_blob_status = "empty-blob-seeded-fresh"
    except Exception as exc:
        # First boot before blob exists — fresh DB will be created, seeded, and persisted
        _last_blob_status = f"cold-start-seed ({type(exc).__name__})"
        print(f"[cloud-db] hydrate note: {type(exc).__name__}: {exc}", flush=True)
        return False
    return False


async def sync_cloud_db_if_stale(force: bool = False) -> bool:
    """Checks Vercel Blob ETag so multiple serverless instances stay 100% consistent across Website & Mobile App."""
    global _last_etag_check_ts
    if not using_vercel_blob_sqlite():
        return False
    now = time.monotonic()
    if not force and (now - _last_etag_check_ts) < 2.0:
        return False
    try:
        from vercel import blob  # type: ignore

        meta = await blob.head_blob(BLOB_DB_KEY)
        _last_etag_check_ts = now
        remote_etag = getattr(meta, "etag", None)
        if remote_etag and remote_etag != _last_blob_etag:
            return await hydrate_cloud_db_from_blob()
    except Exception as exc:
        _last_etag_check_ts = now
        print(f"[cloud-db] head_blob note: {type(exc).__name__}: {exc}", flush=True)
    return False


async def persist_cloud_db_to_blob() -> bool:
    """Atomically snapshots SQLite DB via sqlite3 backup() and saves it to private Vercel Blob."""
    global _last_blob_status, _last_blob_etag, _last_etag_check_ts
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
        uploaded = await blob.put_blob(
            BLOB_DB_KEY,
            data,
            access="private",
            content_type="application/octet-stream",
            add_random_suffix=False,
            allow_overwrite=True,
            cache_control_max_age=0,
        )
        _last_blob_etag = getattr(uploaded, "etag", _last_blob_etag)
        _last_etag_check_ts = time.monotonic()
        _last_blob_status = f"persisted ({len(data)} bytes)"
        return True
    except Exception as exc:
        _last_blob_status = f"persist-error ({type(exc).__name__}: {exc})"
        print(f"[cloud-db] persist error: {type(exc).__name__}: {exc}", flush=True)
        return False


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
