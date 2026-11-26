"use client";

import React from "react";
import { CheckCircle2, Info, RotateCcw, X } from "lucide-react";
import { useStandByMe } from "@/context/StandByMeContext";

export function ToastContainer() {
  const { toasts, dismissToast, undoAuditEntry } = useStandByMe();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 md:bottom-6 md:right-6"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
        >
          {toast.variant === "success" ? (
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]"
              strokeWidth={1.75}
            />
          ) : (
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[#4F46E5]"
              strokeWidth={1.75}
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#0F172A]">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-[#64748B]">
                {toast.description}
              </p>
            )}
            {toast.auditId && (
              <button
                type="button"
                onClick={() => {
                  undoAuditEntry(toast.auditId!);
                  dismissToast(toast.id);
                }}
                className="mt-2 inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-[#0F172A] transition hover:bg-slate-200"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                Annulla
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Chiudi notifica"
            className="rounded-md p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
