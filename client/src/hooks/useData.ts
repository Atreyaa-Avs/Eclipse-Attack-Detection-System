import { useState, useEffect, useRef, useCallback } from "react";
import type { GraphData, DetectionResult, LogEntry } from "@/types";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8000/ws/live";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// WebSocket hook with automatic reconnection
export function useWebSocket() {
  const [graph, setGraph] = useState<GraphData>({ nodes: [], edges: [] });
  const [detection, setDetection] = useState<DetectionResult>({
    status: "NORMAL",
    reason: "No data yet",
  });
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 10;
  const reconnectDelay = 3000; // 3 seconds

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected");
        setConnected(true);
        reconnectAttemptsRef.current = 0; // Reset reconnect attempts on successful connection
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected");
        setConnected(false);

        // Attempt to reconnect
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          console.log(
            `Reconnecting... Attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts}`,
          );

          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectDelay);
        } else {
          console.error("Max reconnection attempts reached");
          setLogs((prev) => [
            ...prev,
            {
              time: new Date().toLocaleTimeString(),
              status: "NORMAL",
              message: "WebSocket connection lost. Please refresh the page.",
            },
          ]);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          // Update graph data if present
          if (data.graph) {
            setGraph(data.graph);
          }

          // Update detection status if present
          if (data.detection) {
            setDetection(data.detection);
          }

          // Add log entry
          setLogs((prev) => [
            ...prev.slice(-100), // Keep last 100 logs
            {
              time: new Date().toLocaleTimeString(),
              status: data.detection?.status || "NORMAL",
              message:
                data.detection?.reason ||
                data.message ||
                "Network update received",
            },
          ]);
        } catch (err) {
          console.error("Failed to parse WebSocket message:", err);
        }
      };
    } catch (err) {
      console.error("Failed to create WebSocket connection:", err);
    }
  }, []);

  useEffect(() => {
    connect();

    // Cleanup on unmount
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  return { graph, detection, logs, connected };
}

// API hook with loading states and error handling
export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callApi = useCallback(async (endpoint: string, body?: any) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!res.ok) {
        throw new Error(`API request failed: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      setLoading(false);
      return data;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      console.error(`API call failed: ${endpoint}`, err);
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  }, []);

  return {
    loading,
    error,
    createNetwork: useCallback(
      async (nNodes: number = 4) => {
        try {
          return await callApi("/network/create", { n_nodes: nNodes });
        } catch (err) {
          console.error("Failed to create network:", err);
          return null;
        }
      },
      [callApi],
    ),
    stopNetwork: useCallback(async () => {
      try {
        return await callApi("/network/stop");
      } catch (err) {
        console.error("Failed to stop network:", err);
        return null;
      }
    }, [callApi]),
    startAttack: useCallback(async () => {
      try {
        return await callApi("/attack/start");
      } catch (err) {
        console.error("Failed to start attack:", err);
        return null;
      }
    }, [callApi]),
    stopAttack: useCallback(async () => {
      try {
        return await callApi("/attack/stop");
      } catch (err) {
        console.error("Failed to stop attack:", err);
        return null;
      }
    }, [callApi]),
  };
}
