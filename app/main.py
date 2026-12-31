from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .database import (
    Base,
    SessionLocal,
    active_database_driver,
    blob_sync_status,
    engine,
    hydrate_cloud_db_from_blob,
    persist_cloud_db_to_blob,
    sync_cloud_db_if_stale,
    using_vercel_blob_sqlite,
)
from .routers import admin, ai, auth, barcodes, deliveries, orders, products, sales, users
from .seed import seed_database, upgrade_weak_default_passwords
from .ws import hub

_db_initialized = False
_init_lock = asyncio.Lock()


async def ensure_database_ready() -> None:
    global _db_initialized
    if _db_initialized:
        return
    async with _init_lock:
        if _db_initialized:
            return
        hydrated = await hydrate_cloud_db_from_blob()
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        try:
            seed_database(db)
            migrated = upgrade_weak_default_passwords(db)
        finally:
            db.close()
        if using_vercel_blob_sqlite() and (not hydrated or migrated):
            await persist_cloud_db_to_blob()
        _db_initialized = True


@asynccontextmanager
async def lifespan(_: FastAPI):
    await ensure_database_ready()
    yield


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Food City Smart Supermarket Platform API — FastAPI + Persistent Cloud Database + JWT Auth (Argon2id) + "
        "WebSocket Live Order & GPS Tracking + MobileNetV3 Freshness & LightGBM/XGBoost Demand Forecasting."
    ),
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def cloud_db_sync_middleware(request: Request, call_next):
    path = request.url.path
    is_static = path.startswith("/static/")
    if not is_static:
        await ensure_database_ready()
        if using_vercel_blob_sqlite() and (path.startswith("/api/") or path == "/health"):
            refreshed = await sync_cloud_db_if_stale(
                force=request.method in ("POST", "PUT", "PATCH", "DELETE")
            )
            if refreshed:
                Base.metadata.create_all(bind=engine)
    response = await call_next(request)
    if (
        not is_static
        and using_vercel_blob_sqlite()
        and request.method in ("POST", "PUT", "PATCH", "DELETE")
        and response.status_code < 400
    ):
        await persist_cloud_db_to_blob()
    return response


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(barcodes.router)
app.include_router(sales.router)
app.include_router(orders.router)
app.include_router(deliveries.router)
app.include_router(admin.router)
app.include_router(ai.router)

_STATIC_DIR = Path(__file__).resolve().parent / "static"
_PORTAL_HTML = _STATIC_DIR / "portal.html"
_ADMIN_PORTAL_HTML = _STATIC_DIR / "admin_portal.html"
if _STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(_STATIC_DIR)), name="static")


@app.get("/", response_class=HTMLResponse, include_in_schema=False)
def live_web_portal():
    if _PORTAL_HTML.exists():
        return HTMLResponse(content=_PORTAL_HTML.read_text(encoding="utf-8"))
    return HTMLResponse("<h1>Food City Online</h1>")


@app.get("/admin", response_class=HTMLResponse, include_in_schema=False)
def admin_database_portal():
    if _ADMIN_PORTAL_HTML.exists():
        return HTMLResponse(content=_ADMIN_PORTAL_HTML.read_text(encoding="utf-8"))
    return HTMLResponse("<h1>Food City Admin Console</h1><p>Visit <a href='/docs'>/docs</a></p>")


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "database_driver": active_database_driver(),
        "cloud_storage_sync": blob_sync_status(),
        "docs": "/docs",
        "websocket": "/ws/live",
    }


@app.websocket("/ws/live")
async def live_events_socket(ws: WebSocket):
    await hub.connect(ws)
    try:
        await ws.send_json({"event": "connected", "data": {"message": "Food City Live Event Stream connected"}})
        while True:
            msg = await ws.receive_text()
            if msg.strip().lower() == "ping":
                await ws.send_json({"event": "pong", "data": {"ok": True}})
    except WebSocketDisconnect:
        hub.disconnect(ws)
    except Exception:
        hub.disconnect(ws)
