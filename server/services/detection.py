from typing import Dict, List
from collections import Counter

def calculate_subnet_distribution(graph: dict) -> Dict[str, int]:
    """Count nodes per subnet"""
    subnets = []
    for node in graph["nodes"]:
        ip = node.get("label", "")
        if ip:
            parts = ip.split(".")
            if len(parts) == 4:
                subnet = ".".join(parts[:3]) + ".0/24"
                subnets.append(subnet)
    return dict(Counter(subnets))

def detect_eclipse(graph: dict, threshold: int = 5) -> dict:
    """
    Detect eclipse attack based on subnet diversity.
    If one subnet has too many nodes, it's likely an attack.
    """
    distribution = calculate_subnet_distribution(graph)
    
    if not distribution:
        return {"status": "NORMAL", "reason": "No nodes in graph"}
    
    max_count = max(distribution.values())
    dominant_subnet = max(distribution, key=distribution.get)
    
    if max_count > threshold:
        return {
            "status": "ATTACK",
            "reason": f"Subnet {dominant_subnet} has {max_count} nodes (threshold: {threshold})"
        }
    
    return {"status": "NORMAL", "reason": "Peer distribution is healthy"}
