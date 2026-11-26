"use client";

import React from "react";

interface ConfidenceBarProps {
  confidence: number;
  threshold?: number;
}

export function ConfidenceBar({
  confidence,
  threshold = 0.85,
}: ConfidenceBarProps) {
  const pct = Math.round(confidence * 100);
  const belowThreshold = confidence < threshold;

  return (
    <div
      className="flex items-center gap-2"
      title={`Confidenza AI: ${pct}% (soglia autonomia: ${Math.round(threshold * 100)}%)`}
    >
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all ${
            belowThreshold ? "bg-amber-500" : "bg-[#14B8A6]"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-mono-tech text-xs font-medium text-[#64748B]">
        {pct}%
      </span>
      {belowThreshold && (
        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200">
          Da verificare
        </span>
      )}
    </div>
  );
}
