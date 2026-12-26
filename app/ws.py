from __future__ import annotations

import json
from typing import Any, Set
from fastapi import WebSocket


class LiveEventHub:
    """Broadcasts live order alerts, delivery status changes, and rider GPS coordinates."""

    def __init__(self) -> None:
        self._connections: Set[WebSocket] = set()

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self._connections.add(ws)

    def disconnect(self, ws: WebSocket) -> None:
        self._connections.discard(ws)

    async def broadcast(self, event_type: str, data: dict[str, Any]) -> None:
        if not self._connections:
            return
        payload = json.dumps({"event": event_type, "data": data})
        dead: list[WebSocket] = []
        for ws in list(self._connections):
            try:
                await ws.send_text(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self._connections.discard(ws)


hub = LiveEventHub()
