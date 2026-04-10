import { useState } from "react";
import { IconPlus, IconAlertTriangle, IconShieldCheck, IconLoader2 } from "@tabler/icons-react";

interface ControlPanelProps {
  onCreateNetwork: () => Promise<void>;
  onStartAttack: () => Promise<void>;
  onStopAttack: () => Promise<void>;
}

function ControlPanel({
  onCreateNetwork,
  onStartAttack,
  onStopAttack,
}: ControlPanelProps) {
  const [loadingState, setLoadingState] = useState<{
    createNetwork: boolean;
    startAttack: boolean;
    stopAttack: boolean;
  }>({
    createNetwork: false,
    startAttack: false,
    stopAttack: false,
  });

  const handleCreateNetwork = async () => {
    setLoadingState((prev) => ({ ...prev, createNetwork: true }));
    try {
      await onCreateNetwork();
    } finally {
      setLoadingState((prev) => ({ ...prev, createNetwork: false }));
    }
  };

  const handleStartAttack = async () => {
    setLoadingState((prev) => ({ ...prev, startAttack: true }));
    try {
      await onStartAttack();
    } finally {
      setLoadingState((prev) => ({ ...prev, startAttack: false }));
    }
  };

  const handleStopAttack = async () => {
    setLoadingState((prev) => ({ ...prev, stopAttack: true }));
    try {
      await onStopAttack();
    } finally {
      setLoadingState((prev) => ({ ...prev, stopAttack: false }));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        className="ctrl-btn ctrl-btn-primary"
        onClick={handleCreateNetwork}
        disabled={loadingState.createNetwork}
      >
        {loadingState.createNetwork ? (
          <IconLoader2 size={15} className="animate-spin" />
        ) : (
          <IconPlus size={15} />
        )}
        {loadingState.createNetwork ? "Creating..." : "Create Network"}
      </button>

      <div className="w-px h-6 bg-[var(--color-border)] mx-1" />

      <button
        className="ctrl-btn ctrl-btn-danger"
        onClick={handleStartAttack}
        disabled={loadingState.startAttack}
      >
        {loadingState.startAttack ? (
          <IconLoader2 size={15} className="animate-spin" />
        ) : (
          <IconAlertTriangle size={15} />
        )}
        {loadingState.startAttack ? "Starting..." : "Start Eclipse Attack"}
      </button>

      <button
        className="ctrl-btn ctrl-btn-success"
        onClick={handleStopAttack}
        disabled={loadingState.stopAttack}
      >
        {loadingState.stopAttack ? (
          <IconLoader2 size={15} className="animate-spin" />
        ) : (
          <IconShieldCheck size={15} />
        )}
        {loadingState.stopAttack ? "Stopping..." : "Stop Attack"}
      </button>
    </div>
  );
}

export default ControlPanel;
