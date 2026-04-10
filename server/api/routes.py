from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from services.websocket import manager
from services.geth_manager import geth_manager
from services.simulation import simulation
from services.orchestrator import orchestrator

router = APIRouter()

@router.get("/health")
async def health_check():
    return {"status": "ok"}

@router.post("/network/create")
async def create_network(n_nodes: int = 4):
    result = geth_manager.create_network(n_nodes)
    return result

@router.post("/network/stop")
async def stop_network():
    geth_manager.stop_network()
    return {"status": "stopped"}

@router.post("/attack/start")
async def start_attack():
    simulation.simulate_eclipse_attack()
    orchestrator.set_attack_mode(True)
    return {"status": "attack_started"}

@router.post("/attack/stop")
async def stop_attack():
    simulation.simulate_normal()
    orchestrator.set_attack_mode(False)
    return {"status": "attack_stopped"}

@router.websocket("/ws/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
