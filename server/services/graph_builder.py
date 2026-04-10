from typing import Dict, List, Set, Tuple

class GraphBuilder:
    def __init__(self):
        self.nodes: Dict[str, dict] = {}
        self.edges: List[dict] = []

    def add_node(self, node_id: str, label: str = "", metadata: dict = {}):
        """Add or update a node"""
        self.nodes[node_id] = {
            "id": node_id,
            "label": label or node_id,
            "metadata": metadata
        }

    def add_edge(self, source: str, target: str):
        """Add an edge between nodes"""
        edge = {"source": source, "target": target}
        if edge not in self.edges:
            self.edges.append(edge)

    def clear(self):
        """Clear the graph"""
        self.nodes.clear()
        self.edges.clear()

    def get_graph(self) -> dict:
        """Return graph in React Flow format"""
        return {
            "nodes": list(self.nodes.values()),
            "edges": self.edges
        }

graph_builder = GraphBuilder()
