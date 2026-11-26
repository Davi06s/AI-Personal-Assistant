"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Mail, User } from "lucide-react";
import { PriorityBadge } from "@/components/PriorityBadge";
import { useStandByMe } from "@/context/StandByMeContext";
import { formatDateShort } from "@/lib/data";

export default function TaskPage() {
  const router = useRouter();
  const {
    tasks,
    contacts,
    emails,
    settings,
    toggleTask,
    setSelectedEmailId,
  } = useStandByMe();

  const [ownerFilter, setOwnerFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "done">("all");
  const [dueFilter, setDueFilter] = useState<
    "all" | "overdue" | "today" | "upcoming"
  >("all");

  const today = settings.demoToday;
  const internalContacts = contacts.filter((c) => c.type === "interno");

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (ownerFilter !== "all" && t.ownerId !== ownerFilter) return false;
      if (statusFilter === "open" && t.done) return false;
      if (statusFilter === "done" && !t.done) return false;
      if (dueFilter === "overdue" && !(t.dueDate < today && !t.done)) return false;
      if (dueFilter === "today" && t.dueDate !== today) return false;
      if (dueFilter === "upcoming" && !(t.dueDate > today)) return false;
      return true;
    });
  }, [tasks, ownerFilter, statusFilter, dueFilter, today]);

  const completedCount = tasks.filter((t) => t.done).length;
  const progressPct =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[28px] font-semibold leading-[36px] text-[#0F172A]">
            Task e Checklist
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Azioni estratte automaticamente dai thread email con owner e scadenze
          </p>
        </div>

        <div className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3.5 sm:w-64">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#64748B]">Completamento</span>
            <span className="font-mono-tech font-semibold text-[#0F172A]">
              {completedCount}/{tasks.length} ({progressPct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#14B8A6] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-[#64748B]" />
          <select
            aria-label="Filtra per owner"
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
          >
            <option value="all">Tutti gli owner</option>
            {internalContacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.role})
              </option>
            ))}
          </select>
        </div>

        <div className="flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs">
          {(
            [
              { id: "all", label: "Tutti" },
              { id: "open", label: "Aperti" },
              { id: "done", label: "Completati" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`rounded-md px-3 py-1 font-medium transition ${
                statusFilter === s.id
                  ? "bg-white text-[#4F46E5] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs">
          {(
            [
              { id: "all", label: "Tutte le scadenze" },
              { id: "overdue", label: "Scaduti" },
              { id: "today", label: "Oggi" },
              { id: "upcoming", label: "Prossimi" },
            ] as const
          ).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDueFilter(d.id)}
              className={`rounded-md px-3 py-1 font-medium transition ${
                dueFilter === d.id
                  ? "bg-white text-[#4F46E5] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-white p-10 text-center">
            <CheckCircle2 className="h-8 w-8 text-[#16A34A]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-medium text-[#0F172A]">
              Nessun task corrisponde ai filtri selezionati
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const owner = contacts.find((c) => c.id === task.ownerId);
            const sourceEmail = emails.find((e) => e.id === task.emailId);
            const isOverdue = !task.done && task.dueDate < today;
            const isToday = !task.done && task.dueDate === today;

            return (
              <div
                key={task.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] transition sm:flex-row sm:items-center ${
                  isOverdue ? "border-red-200" : "border-[#E2E8F0]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    aria-label={`Segna ${task.title} come completato`}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                  />
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        task.done
                          ? "text-[#64748B] line-through"
                          : "text-[#0F172A]"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-medium text-[#0F172A]">
                        <User className="h-3 w-3 text-[#64748B]" />
                        {owner?.name ?? task.ownerId}
                      </span>
                      {sourceEmail && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEmailId(sourceEmail.id);
                            router.push("/posta");
                          }}
                          className="inline-flex items-center gap-1 text-[#4F46E5] hover:underline"
                        >
                          <Mail className="h-3 w-3" />
                          {sourceEmail.subject}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <PriorityBadge priority={task.priority} />
                  <span
                    className={`font-mono-tech inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
                      isOverdue
                        ? "bg-red-50 text-[#DC2626]"
                        : isToday
                          ? "bg-amber-50 text-[#EA580C]"
                          : "bg-slate-100 text-[#64748B]"
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {formatDateShort(task.dueDate)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
