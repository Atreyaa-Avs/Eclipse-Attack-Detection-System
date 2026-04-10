import { useEffect, useRef } from "react";
import { IconAlertTriangle, IconShieldCheck } from "@tabler/icons-react";
import type { LogEntry } from "@/types";

interface LogsPanelProps {
  logs: LogEntry[];
}

function LogsPanel({ logs }: LogsPanelProps) {
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {logs.length === 0 ? (
          <div className="empty-state" style={{ height: "100%" }}>
            <div className="empty-state-icon">
              <IconShieldCheck size={24} />
            </div>
            <span className="empty-state-text">
              Waiting for network activity…
            </span>
            <span className="text-xs text-[var(--color-text-faint)]">
              Events will appear here in real-time
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {logs.map((log, i) => (
              <div key={i}>
                <div
                  className={`log-entry ${
                    log.status === "ATTACK" ? "log-entry-attack" : ""
                  }`}
                >
                  <div
                    className={`log-icon ${
                      log.status === "ATTACK"
                        ? "log-icon-attack"
                        : "log-icon-normal"
                    }`}
                  >
                    {log.status === "ATTACK" ? (
                      <IconAlertTriangle size={14} />
                    ) : (
                      <IconShieldCheck size={14} />
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="log-time">{log.time}</span>
                      <span
                        className={`log-badge ${
                          log.status === "ATTACK"
                            ? "log-badge-attack"
                            : "log-badge-normal"
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                    {log.message && (
                      <span className="log-message">{log.message}</span>
                    )}
                  </div>
                </div>

                {i < logs.length - 1 && (
                  <div className="h-px bg-[var(--color-log-sep)] mx-4 my-0.5" />
                )}
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}

export default LogsPanel;
