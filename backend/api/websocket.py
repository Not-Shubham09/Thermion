"""
Thermion — WebSocket Handler

Manages persistent WebSocket connections on ws://host/ws
Broadcasts real-time prediction updates to all connected frontend clients.

Owner: Gautam (Backend Engineer)

TODO:
  - Implement ConnectionManager to track active WebSocket connections
  - On each new prediction (POST /predict), call manager.broadcast(data)
  - Handle connect / disconnect events gracefully
  - Add authentication token check on handshake if needed
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List

ws_router = APIRouter()


class ConnectionManager:
    """Tracks all active WebSocket client connections."""

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        """Send a JSON message to all connected clients."""
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                # Client disconnected mid-broadcast — remove silently
                self.active_connections.remove(connection)


# Singleton — imported by routes.py to broadcast after each prediction
manager = ConnectionManager()


@ws_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    Persistent WebSocket connection for real-time telemetry streaming.
    Frontend connects once and receives prediction broadcasts as JSON.
    """
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive — frontend can also send messages here
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
