import { useWebSocket, useApi } from "@/hooks/useData";
import NetworkGraph from "@/components/NetworkGraph";
import ControlPanel from "@/components/ControlPanel";
import LogsPanel from "@/components/LogsPanel";
import {
  IconShieldLock,
  IconCircleCheck,
  IconCircle,
  IconNetwork,
  IconTerminal2,
  IconActivity,
  IconShieldCheck,
} from "@tabler/icons-react";
import "./index.css";

function Dashboard() {
  const { graph, detection, logs, connected } = useWebSocket();
  const { createNetwork, startAttack, stopAttack, loading, error } = useApi();

  const isAttack = detection.status === "ATTACK";

  // Handle API calls with proper async/await
  const handleCreateNetwork = async () => {
    await createNetwork(4);
  };

  const handleStartAttack = async () => {
    await startAttack();
  };

  const handleStopAttack = async () => {
    await stopAttack();
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* ── Dark Header Bar ── */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">
            <IconShieldLock size={18} color="#1a1a1a" />
          </div>
          <div>
            <div className="logo-title">Blockchain Network Analyzer</div>
            <div className="logo-subtitle">
              Eclipse Attack Detection · Real-time Analysis
            </div>
          </div>
        </div>

        <div className="header-actions">
          <div
            className={`status-badge ${connected ? "status-badge-online" : "status-badge-offline"}`}
          >
            {connected ? (
              <IconCircleCheck size={12} />
            ) : (
              <IconCircle size={12} />
            )}
            {connected ? "Connected" : "Offline"}
          </div>

          <div
            className={`status-badge ${isAttack ? "status-badge-attack" : "status-badge-normal"}`}
          >
            {isAttack ? (
              <IconShieldLock size={12} />
            ) : (
              <IconShieldCheck size={12} />
            )}
            {detection.status}
          </div>
        </div>
      </header>

      {/* ── Controls Strip ── */}
      <div className="px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <ControlPanel
          onCreateNetwork={handleCreateNetwork}
          onStartAttack={handleStartAttack}
          onStopAttack={handleStopAttack}
        />
        {error && (
          <div className="mt-3 px-3 py-2 bg-red-50 border border-red-200 rounded-md text-sm text-red-900">
            Error: {error}
          </div>
        )}
      </div>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-hidden grid grid-cols-[1fr_420px] gap-5 p-6">
        {/* Network Graph Card */}
        <div className="dash-card animate-fade-in flex flex-col min-h-0">
          <div className="dash-card-header">
            <div>
              <div className="card-title">
                <span className="w-7 h-7 rounded-lg bg-[var(--color-accent-light)] inline-flex items-center justify-center">
                  <IconNetwork size={15} color="var(--color-accent)" />
                </span>
                Network Topology
              </div>
              <div className="card-subtitle">
                Real-time P2P network visualization
              </div>
            </div>
            <div className="stat-pill">
              <IconActivity size={13} />
              {graph.nodes?.length ?? 0} nodes · {graph.edges?.length ?? 0}{" "}
              edges
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <NetworkGraph graph={graph} detection={detection} />
          </div>
        </div>

        {/* Activity Log Card */}
        <div className="dash-card animate-fade-in-delay-1 flex flex-col min-h-0">
          <div className="dash-card-header">
            <div>
              <div className="card-title">
                <span className="w-7 h-7 rounded-lg bg-[var(--color-violet-bg)] inline-flex items-center justify-center">
                  <IconTerminal2 size={15} color="var(--color-violet)" />
                </span>
                Activity Log
              </div>
              <div className="card-subtitle">Live network event stream</div>
            </div>
            <div className="stat-pill">
              {logs.length} events
            </div>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <LogsPanel logs={logs} />
          </div>
        </div>
      </main>

      {/* ── Status Bar ── */}
      <div className="status-bar animate-fade-in-delay-2">
        <div className="flex items-center gap-3">
          <div className="stat-pill">
            <IconActivity size={13} />
            {graph.nodes?.length ?? 0} nodes · {graph.edges?.length ?? 0} edges
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div
            className={`status-badge ${isAttack ? "status-badge-attack" : "status-badge-normal"}`}
          >
            {isAttack ? (
              <IconShieldLock size={12} />
            ) : (
              <IconCircleCheck size={12} />
            )}
            {detection.status}
          </div>
          {detection.reason && (
            <span className="text-xs text-[var(--color-text-muted)] max-w-[360px] overflow-hidden text-ellipsis whitespace-nowrap">
              {detection.reason}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return <Dashboard />;
}
