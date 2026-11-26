"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, History, Mail, RotateCcw, User } from "lucide-react";
import { useStandByMe } from "@/context/StandByMeContext";
import { formatDateShort, formatTimeShort } from "@/lib/data";

export default function RegistroPage() {
  const router = useRouter();
  const { auditLog, undoAuditEntry, setSelectedEmailId } = useStandByMe();
  const [actorFilter, setActorFilter] = useState<"all" | "ai" | "user">("all");

  const filtered = useMemo(() => {
    return auditLog.filter(
      (entry) => actorFilter === "all" || entry.actor === actorFilter
    );
  }, [auditLog, actorFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-semibold leading-[36px] text-[#0F172A]">
            Registro Attività (Audit Log)
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Ogni azione proposta o eseguita dall&apos;assistente è tracciata e
            annullabile con un clic
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-1 text-xs font-medium">
          {(
            [
              { id: "all", label: "Tutte" },
              { id: "ai", label: "Solo AI" },
              { id: "user", label: "Solo Utente" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActorFilter(f.id)}
              className={`rounded-md px-3 py-1.5 transition ${
                actorFilter === f.id
                  ? "bg-[#4F46E5] text-white"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-white p-10 text-center">
            <History className="h-8 w-8 text-[#64748B]" strokeWidth={1.5} />
            <p className="mt-2 text-sm text-[#64748B]">
              Nessuna attività registrata per questo filtro.
            </p>
          </div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:flex-row sm:items-center ${
                entry.undone
                  ? "border-slate-200 opacity-60"
                  : "border-[#E2E8F0]"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    entry.actor === "ai"
                      ? "bg-teal-50 text-[#14B8A6]"
                      : "bg-indigo-50 text-[#4F46E5]"
                  }`}
                >
                  {entry.actor === "ai" ? (
                    <Bot className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-xs font-medium text-[#64748B]">
                      {formatDateShort(entry.timestamp)}{" "}
                      {formatTimeShort(entry.timestamp)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        entry.actor === "ai"
                          ? "bg-teal-50 text-teal-800"
                          : "bg-indigo-50 text-[#4F46E5]"
                      }`}
                    >
                      {entry.actor === "ai" ? "Agente AI" : "Marco Bianchi"}
                    </span>
                    {entry.undone && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#64748B]">
                        Annullata
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-1 text-sm font-semibold ${
                      entry.undone
                        ? "text-[#64748B] line-through"
                        : "text-[#0F172A]"
                    }`}
                  >
                    {entry.description}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Motivo: {entry.reason}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {entry.emailId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEmailId(entry.emailId!);
                      router.push("/posta");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
                  >
                    <Mail className="h-3.5 w-3.5" /> Email
                  </button>
                )}

                {!entry.undone && entry.actionType !== "autonomy_change" && (
                  <button
                    type="button"
                    onClick={() => undoAuditEntry(entry.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#4F46E5]" />
                    Annulla
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
