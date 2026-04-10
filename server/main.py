from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router as api_router
from services.websocket import manager
from services.orchestrator import orchestrator
import uvicorn
import asyncio

app = FastAPI(title="Blockchain Network Analyzer")

# CORS for frontend - allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins in development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

# WebSocket endpoint at the root level (not under /api)
@app.websocket("/ws/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Keep connection alive and receive messages
        while True:
            # Wait for messages from client (can be empty/ping)
            data = await websocket.receive_text()
            # Optionally process data here
            if data:
                # Broadcast to all connected clients
                await manager.broadcast({"type": "echo", "data": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket)

@app.on_event("startup")
async def startup():
    print("🚀 Server starting on http://localhost:8000")
    print("🔌 WebSocket available at ws://localhost:8000/ws/live")
    # Start the orchestrator loop in the background
    asyncio.create_task(orchestrator.run_loop(interval=2.0))

@app.on_event("shutdown")
async def shutdown():
    print("🛑 Server shutting down")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
