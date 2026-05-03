"use client";

import { Gate, GateStatus } from "@/lib/gates";
import { useReportStatus } from "@/hooks/useGates";
import { canReport, recordReport } from "@/lib/rate-limit";
import { useState } from "react";

interface GateReportingProps {
  gate: Gate;
  onClose: () => void;
}

export function GateReporting({ gate, onClose }: GateReportingProps) {
  const reportMutation = useReportStatus();
  const [error, setError] = useState<string | null>(null);

  const handleReport = async (status: GateStatus) => {
    const { allowed, waitTime } = canReport(gate.id);
    if (!allowed) {
      setError(`Please wait ${waitTime} minutes before reporting again for this gate.`);
      return;
    }

    try {
      await reportMutation.mutateAsync({ gateId: gate.id, status });
      recordReport(gate.id);
      onClose();
    } catch (err) {
      setError("Failed to submit report. Please try again.");
    }
  };

  return (
    <div className="p-4 border rounded-lg shadow-lg bg-white dark:bg-zinc-900">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold">{gate.name}</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-black dark:hover:text-white">✕</button>
      </div>
      
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        Current Official Status: <span className="font-semibold">{gate.status}</span>
      </p>

      {error && (
        <div className="mb-4 p-2 text-xs bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {(['Open', 'Busy', 'Crowded', 'Closed'] as GateStatus[]).map((status) => (
          <button
            key={status}
            onClick={() => handleReport(status)}
            disabled={reportMutation.isPending}
            className={`py-2 px-4 rounded text-sm font-medium transition-colors ${
              status === 'Open' ? 'bg-green-100 text-green-700 hover:bg-green-200' :
              status === 'Busy' ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' :
              status === 'Crowded' ? 'bg-red-100 text-red-700 hover:bg-red-200' :
              'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {reportMutation.isPending ? 'Syncing...' : status}
          </button>
        ))}
      </div>
    </div>
  );
}
