import type { AgentLog } from "@/types";

interface ReasoningPanelProps {
  logs: AgentLog[];
  loading: boolean;
}

export default function ReasoningPanel({
  logs,
  loading,
}: ReasoningPanelProps) {
  return (
    <section className="flex h-[70vh] flex-col rounded-xl border bg-white shadow-sm">
      <div className="border-b p-5">
        <h2 className="text-lg font-semibold">Agent Activity</h2>
        <p className="text-sm text-gray-500">
          Tool calls and refund validation events.
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {logs.length === 0 && !loading && (
          <p className="text-sm text-gray-500">
            Waiting for a customer request...
          </p>
        )}

        {loading && logs.length === 0 && (
          <p className="text-sm text-gray-500">
            Agent is processing the request...
          </p>
        )}

        {logs.map((log) => (
          <div key={log.id} className="rounded-lg border p-3">
            <div className="mb-1 flex items-center justify-between gap-3">
              <span className="text-xs font-medium uppercase text-gray-500">
                {log.status}
              </span>

              <time className="text-xs text-gray-400">
                {new Date(log.timestamp).toLocaleTimeString()}
              </time>
            </div>

            <p className="text-sm text-slate-700">{log.message}</p>
          </div>
        ))}
      </div>
    </section>
  );
}