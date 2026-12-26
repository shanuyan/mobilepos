from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

from .config import get_settings
from .database import Base, SessionLocal, engine
from .routers import admin, ai, auth, barcodes, deliveries, orders, products, sales, users
from .seed import seed_database
from .ws import hub


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Food City Smart Supermarket Platform API — FastAPI + PostgreSQL + JWT Auth (Argon2id) + "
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

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(barcodes.router)
app.include_router(sales.router)
app.include_router(orders.router)
app.include_router(deliveries.router)
app.include_router(admin.router)
app.include_router(ai.router)

_PORTAL_HTML = Path(__file__).resolve().parent / "static" / "portal.html"


@app.get("/", response_class=HTMLResponse, include_in_schema=False)
def live_web_portal():
    if _PORTAL_HTML.exists():
        return HTMLResponse(content=_PORTAL_HTML.read_text(encoding="utf-8"))
    return HTMLResponse("<h1>Food City Smart Supermarket API</h1><p>Visit <a href='/docs'>/docs</a></p>")


@app.get("/health", tags=["Health"])
def health_check():
    db_driver = "postgresql" if settings.database_url.strip().startswith(("postgresql", "postgres")) else "sqlite-local"
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "database_driver": db_driver,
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
