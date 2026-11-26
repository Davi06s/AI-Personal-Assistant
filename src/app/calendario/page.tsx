"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  Check,
  Clock,
  Mail,
  MapPin,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useStandByMe } from "@/context/StandByMeContext";
import { formatDateShort, formatTimeShort } from "@/lib/data";

const WEEKS = [
  {
    id: "w1",
    label: "Settimana corrente (23 – 29 Nov 2026)",
    days: [
      { date: "2026-11-23", label: "Lun 23 Nov" },
      { date: "2026-11-24", label: "Mar 24 Nov" },
      { date: "2026-11-25", label: "Mer 25 Nov" },
      { date: "2026-11-26", label: "Gio 26 Nov · Oggi" },
      { date: "2026-11-27", label: "Ven 27 Nov" },
    ],
  },
  {
    id: "w2",
    label: "Prossima settimana (30 Nov – 4 Dic 2026)",
    days: [
      { date: "2026-11-30", label: "Lun 30 Nov" },
      { date: "2026-12-01", label: "Mar 1 Dic" },
      { date: "2026-12-02", label: "Mer 2 Dic" },
      { date: "2026-12-03", label: "Gio 3 Dic" },
      { date: "2026-12-04", label: "Ven 4 Dic" },
    ],
  },
];

export default function CalendarioPage() {
  const router = useRouter();
  const {
    calendarEvents,
    confirmCalendarEvent,
    discardCalendarEvent,
    setSelectedEmailId,
  } = useStandByMe();

  const [weekIdx, setWeekIdx] = useState(0);
  const currentWeek = WEEKS[weekIdx];

  const pendingDrafts = calendarEvents.filter((ev) => ev.status === "draft");

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-semibold leading-[36px] text-[#0F172A]">
            Calendario e Bozze Invito
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Eventi confermati e proposte di meeting estratte dalle email (in
            stile tratteggiato)
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-1 text-xs font-medium">
          {WEEKS.map((w, idx) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setWeekIdx(idx)}
              className={`rounded-md px-3 py-1.5 transition ${
                weekIdx === idx
                  ? "bg-[#4F46E5] text-white"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {idx === 0 ? "23–29 Nov" : "30 Nov–4 Dic"}
            </button>
          ))}
        </div>
      </div>

      {/* Bozze AI in attesa */}
      {pendingDrafts.length > 0 && (
        <section className="rounded-xl border border-dashed border-[#4F46E5] bg-indigo-50/40 p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#14B8A6]" />
            <h2 className="text-sm font-semibold text-[#0F172A]">
              ✦ Bozze d&apos;invito AI da confermare ({pendingDrafts.length})
            </h2>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {pendingDrafts.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between rounded-xl border border-dashed border-indigo-300 bg-white p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {ev.title}
                  </p>
                  <p className="font-mono-tech mt-1 flex items-center gap-1.5 text-xs text-[#4F46E5]">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDateShort(ev.start)} · {formatTimeShort(ev.start)} (
                    {ev.durationMinutes}m)
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Users className="h-3.5 w-3.5" />
                    {ev.participants.join(", ")}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                  <button
                    type="button"
                    onClick={() => confirmCalendarEvent(ev.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#3730A3]"
                  >
                    <Check className="h-3.5 w-3.5" /> Conferma
                  </button>
                  <button
                    type="button"
                    onClick={() => discardCalendarEvent(ev.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
                  >
                    <X className="h-3.5 w-3.5" /> Scarta
                  </button>
                  {ev.emailId && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEmailId(ev.emailId!);
                        router.push("/posta");
                      }}
                      className="ml-auto text-xs font-medium text-[#4F46E5] hover:underline"
                    >
                      <Mail className="inline h-3.5 w-3.5" /> Email
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Griglia settimanale */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          {currentWeek.label}
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {currentWeek.days.map((day) => {
            const isToday = day.date === "2026-11-26";
            const dayEvents = calendarEvents
              .filter(
                (ev) =>
                  ev.status !== "discarded" && ev.start.startsWith(day.date)
              )
              .sort((a, b) => a.start.localeCompare(b.start));

            return (
              <div
                key={day.date}
                className={`min-h-[240px] rounded-xl border p-3.5 ${
                  isToday
                    ? "border-[#4F46E5] bg-indigo-50/20"
                    : "border-[#E2E8F0] bg-white"
                }`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <span
                    className={`text-xs font-semibold ${
                      isToday ? "text-[#4F46E5]" : "text-[#0F172A]"
                    }`}
                  >
                    {day.label}
                  </span>
                  <CalendarIcon className="h-3.5 w-3.5 text-[#64748B]" />
                </div>

                <div className="space-y-2.5">
                  {dayEvents.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">
                      Nessun evento
                    </p>
                  ) : (
                    dayEvents.map((ev) => {
                      const isDraft = ev.status === "draft";
                      return (
                        <div
                          key={ev.id}
                          className={`rounded-lg p-3 text-xs ${
                            isDraft
                              ? "border border-dashed border-[#4F46E5] bg-indigo-50/50"
                              : "border border-slate-200 bg-[#F8FAFC]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono-tech font-semibold text-[#4F46E5]">
                              {formatTimeShort(ev.start)}
                            </span>
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                                isDraft
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-green-100 text-[#16A34A]"
                              }`}
                            >
                              {isDraft ? "Bozza AI" : "Confermato"}
                            </span>
                          </div>
                          <p className="mt-1 font-semibold text-[#0F172A]">
                            {ev.title}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B]">
                            <MapPin className="h-3 w-3" />
                            {ev.location ?? "Online"} · {ev.durationMinutes}m
                          </p>
                          {isDraft && (
                            <div className="mt-2 flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => confirmCalendarEvent(ev.id)}
                                className="flex-1 rounded bg-[#4F46E5] py-1 text-[11px] font-medium text-white hover:bg-[#3730A3]"
                              >
                                Conferma
                              </button>
                              <button
                                type="button"
                                onClick={() => discardCalendarEvent(ev.id)}
                                className="rounded border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] text-[#64748B] hover:text-[#0F172A]"
                              >
                                Scarta
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
