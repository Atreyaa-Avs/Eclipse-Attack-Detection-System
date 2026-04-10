/**
 * API Service for Blockchain Network Analyzer
 * Handles all HTTP requests to the FastAPI backend
 */

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface NetworkCreateResponse {
  status: string;
  nodes: number;
  message?: string;
}

export interface AttackResponse {
  status: string;
  message?: string;
}

/**
 * Generic API call handler with error handling
 */
async function apiCall<T = any>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error(`API call failed [${endpoint}]:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Create a new blockchain network
 * @param nNodes - Number of nodes to create (default: 4)
 */
export async function createNetwork(
  nNodes: number = 4
): Promise<ApiResponse<NetworkCreateResponse>> {
  return apiCall<NetworkCreateResponse>("/network/create", {
    method: "POST",
    body: JSON.stringify({ n_nodes: nNodes }),
  });
}

/**
 * Stop the running blockchain network
 */
export async function stopNetwork(): Promise<ApiResponse<{ status: string }>> {
  return apiCall("/network/stop");
}

/**
 * Start an Eclipse attack simulation
 */
export async function startAttack(): Promise<ApiResponse<AttackResponse>> {
  return apiCall<AttackResponse>("/attack/start");
}

/**
 * Stop the Eclipse attack simulation
 */
export async function stopAttack(): Promise<ApiResponse<AttackResponse>> {
  return apiCall<AttackResponse>("/attack/stop");
}

/**
 * Health check endpoint
 */
export async function healthCheck(): Promise<ApiResponse<{ status: string }>> {
  try {
    const response = await fetch(`${API_BASE}/health`, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Health check failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

// Export all API functions as a single object
export const api = {
  createNetwork,
  stopNetwork,
  startAttack,
  stopAttack,
  healthCheck,
};

export default api;
