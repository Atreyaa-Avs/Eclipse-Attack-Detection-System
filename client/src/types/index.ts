export interface GraphNode {
  id: string;
  label: string;
  metadata?: Record<string, unknown>;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface DetectionResult {
  status: "NORMAL" | "ATTACK";
  reason: string;
}

export interface LogEntry {
  time: string;
  status: "NORMAL" | "ATTACK";
  message: string;
}
