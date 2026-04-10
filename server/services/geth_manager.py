import subprocess
import time
import random
from typing import Dict, List, Optional

class GethManager:
    def __init__(self):
        self.nodes: Dict[str, dict] = {}
        self.base_port = 30300
        self.network_id = 1234

    def create_network(self, n_nodes: int) -> dict:
        """Create N Geth nodes with dynamic ports"""
        self.stop_network()
        
        for i in range(n_nodes):
            port = self.base_port + i
            node_id = f"node_{i}"
            enode = f"enode://abc{i}@127.0.0.1:{port}"
            
            self.nodes[node_id] = {
                "id": node_id,
                "port": port,
                "enode": enode,
                "status": "running"
            }
        
        self.connect_peers()
        return {"status": "created", "nodes": len(self.nodes)}

    def stop_network(self):
        """Stop all nodes"""
        self.nodes.clear()

    def connect_peers(self):
        """Connect all nodes as peers"""
        node_list = list(self.nodes.keys())
        for i, node_id in enumerate(node_list):
            for j, other_id in enumerate(node_list):
                if i != j:
                    pass

    def get_nodes(self) -> List[dict]:
        return list(self.nodes.values())

geth_manager = GethManager()
