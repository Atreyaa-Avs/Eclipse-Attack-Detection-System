import asyncio
from services.websocket import manager
from services.simulation import simulation
from services.graph_builder import graph_builder
from services.detection import detect_eclipse
from services.packet_sniffer import sniffer
from services.feature_extractor import extract_features, group_by_subnet

class Orchestrator:
    def __init__(self):
        self.running = False
        self.attack_mode = False

    def set_attack_mode(self, mode: bool):
        self.attack_mode = mode

    async def run_cycle(self):
        """One iteration of the pipeline"""
        if self.attack_mode:
            simulation.simulate_eclipse_attack()
        else:
            simulation.simulate_normal()

        graph_builder.clear()
        
        peers = simulation.get_peers()
        for i, peer in enumerate(peers):
            node_id = f"peer_{i}"
            graph_builder.add_node(node_id, peer["ip"], peer)
            if i > 0:
                graph_builder.add_edge(f"peer_{i-1}", node_id)

        graph = graph_builder.get_graph()
        detection = detect_eclipse(graph)

        message = "Normal network activity" if not self.attack_mode else "Eclipse attack detected"

        await manager.broadcast({
            "graph": graph,
            "detection": detection,
            "attack_mode": self.attack_mode,
            "message": message
        })

    async def run_loop(self, interval: float = 2.0):
        """Run the pipeline continuously"""
        self.running = True
        while self.running:
            await self.run_cycle()
            await asyncio.sleep(interval)

    def stop(self):
        self.running = False

orchestrator = Orchestrator()
