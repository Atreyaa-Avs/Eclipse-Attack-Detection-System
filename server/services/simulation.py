import random
from typing import List, Dict

class Simulation:
    def __init__(self):
        self.peers: List[Dict] = []
        self.attack_mode = False
        self.normal_peers = [
            {"ip": f"192.168.1.{i}", "subnet": "192.168.1.0/24"}
            for i in range(10, 20)
        ]
        self.eclipse_peers = [
            {"ip": f"10.0.0.{i}", "subnet": "10.0.0.0/24"}
            for i in range(100, 115)
        ]

    def simulate_normal(self):
        """Simulate normal peer connections"""
        self.attack_mode = False
        self.peers = self.normal_peers.copy()
        return self.peers

    def simulate_eclipse_attack(self):
        """Simulate eclipse attack by replacing peers"""
        self.attack_mode = True
        self.peers = self.eclipse_peers.copy()
        return self.peers

    def reset_network(self):
        """Reset to normal state"""
        self.attack_mode = False
        self.peers = []

    def get_peers(self) -> List[Dict]:
        return self.peers

    def is_attack(self) -> bool:
        return self.attack_mode

simulation = Simulation()
