"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Crown,
  Edit3,
  Mail,
  Newspaper,
  Send,
  Sparkles,
} from "lucide-react";
import { ConfidenceBar } from "@/components/ConfidenceBar";
import { PriorityBadge } from "@/components/PriorityBadge";
import { useStandByMe } from "@/context/StandByMeContext";
import {
  formatDateShort,
  formatItalianDate,
  formatTimeShort,
  resolveContact,
} from "@/lib/data";

export default function DailyBriefingPage() {
  const router = useRouter();
  const {
    emails,
    contacts,
    calendarEvents,
    settings,
    approveReply,
    postponeEmail,
    sendSollecito,
    confirmCalendarEvent,
    setSelectedEmailId,
  } = useStandByMe();

  const [newsletterOpen, setNewsletterOpen] = useState(true);

  const today = settings.demoToday;
  const owner = contacts.find((c) => c.id === settings.mailboxOwnerId);
  const firstName = owner?.name.split(" ")[0] ?? "Marco";

  const urgentEmails = emails.filter(
    (e) => e.ai.priority === "alta" && e.status === "da_gestire"
  );

  const allDeadlines = emails
    .filter((e) => e.status !== "gestita" && e.status !== "archiviata")
    .flatMap((e) =>
      e.ai.deadlines.map((d) => ({
        emailId: e.id,
        subject: e.subject,
        sender:
          resolveContact(e.fromId, e.from, contacts)?.company ??
          resolveContact(e.fromId, e.from, contacts)?.name ??
          e.from,
        date: d.date,
        description: d.description,
      }))
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const dueSoonCount = allDeadlines.filter((d) => d.date <= "2026-11-28").length;
  const draftMeetings = calendarEvents.filter((ev) => ev.status === "draft");
  const newsletters = emails.filter((e) => e.ai.isNewsletter);

  const openEmailInPosta = (emailId: string) => {
    setSelectedEmailId(emailId);
    router.push("/posta");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            Daily Briefing · Stand By Me
          </p>
          <h1 className="mt-1 text-[28px] font-semibold leading-[36px] text-[#0F172A]">
            Buongiorno {firstName}
          </h1>
          <p className="mt-1 text-sm capitalize text-[#64748B]">
            {formatItalianDate(today)}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#64748B] shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" />
          <span>
            Soglia autonomia:{" "}
            <strong className="font-mono-tech text-[#0F172A]">
              {Math.round(settings.autonomy.minConfidenceForAutoAction * 100)}%
            </strong>
          </span>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Email Urgenti / Da gestire
            </span>
            <AlertCircle className="h-5 w-5 text-[#DC2626]" strokeWidth={1.5} />
          </div>
          <p className="font-mono-tech mt-2 text-2xl font-bold text-[#0F172A]">
            {urgentEmails.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Priorità alta in attesa di risposta
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Scadenze vicine o superate
            </span>
            <Clock className="h-5 w-5 text-[#EA580C]" strokeWidth={1.5} />
          </div>
          <p className="font-mono-tech mt-2 text-2xl font-bold text-[#0F172A]">
            {dueSoonCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Entro i prossimi 2 giorni
          </p>
        </div>

        <Link
          href="/calendario"
          className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition hover:border-[#4F46E5]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Meeting da pianificare
            </span>
            <Calendar className="h-5 w-5 text-[#4F46E5]" strokeWidth={1.5} />
          </div>
          <p className="font-mono-tech mt-2 text-2xl font-bold text-[#0F172A]">
            {draftMeetings.length}
          </p>
          <p className="mt-1 text-xs text-[#4F46E5]">
            Bozze invito AI pronte →
          </p>
        </Link>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Newsletter riassunte
            </span>
            <Newspaper className="h-5 w-5 text-[#7C3AED]" strokeWidth={1.5} />
          </div>
          <p className="font-mono-tech mt-2 text-2xl font-bold text-[#0F172A]">
            {newsletters.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Archiviate nel digest serale
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Priorità del giorno (2 cols) */}
        <section className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-semibold leading-[28px] text-[#0F172A]">
              Priorità del giorno
            </h2>
            <Link
              href="/posta"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#3730A3]"
            >
              Vedi tutta la posta <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {urgentEmails.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-green-300 bg-green-50/50 p-10 text-center">
              <CheckCircle2
                className="h-10 w-10 text-[#16A34A]"
                strokeWidth={1.5}
              />
              <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
                Tutte le email urgenti sono state gestite
              </h3>
              <p className="mt-1 max-w-sm text-sm text-[#64748B]">
                Ottimo lavoro! Puoi consultare la posta ordinaria o verificare i
                task del team.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {urgentEmails.map((email) => {
                const contact = resolveContact(
                  email.fromId,
                  email.from,
                  contacts
                );
                const isVip = contact?.tier === "vip";
                const matchingDraftEvent = calendarEvents.find(
                  (ev) => ev.emailId === email.id && ev.status === "draft"
                );

                return (
                  <article
                    key={email.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition hover:border-slate-300"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <PriorityBadge
                          priority={email.ai.priority}
                          status={email.status}
                        />
                        {isVip && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
                            <Crown className="h-3 w-3" />
                            VIP · {contact?.company}
                          </span>
                        )}
                        <span className="text-xs font-medium text-[#64748B]">
                          {contact?.name ?? email.from} ·{" "}
                          {formatTimeShort(email.date)}
                        </span>
                      </div>

                      <ConfidenceBar
                        confidence={email.ai.confidence}
                        threshold={settings.autonomy.minConfidenceForAutoAction}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => openEmailInPosta(email.id)}
                      className="mt-2.5 block text-left text-base font-semibold text-[#0F172A] hover:text-[#4F46E5]"
                    >
                      {email.subject}
                    </button>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                      <span className="font-semibold text-[#14B8A6]">✦ </span>
                      {email.ai.summary}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-[#64748B]">
                        <strong className="text-[#0F172A]">Perché qui:</strong>{" "}
                        {email.ai.priorityReason}
                      </span>
                      {email.ai.flagReason && (
                        <span className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800">
                          {email.ai.flagReason}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                      {email.ai.suggestedReply && (
                        <button
                          type="button"
                          onClick={() =>
                            approveReply(email.id, email.ai.suggestedReply!)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#3730A3]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approva bozza
                        </button>
                      )}

                      {matchingDraftEvent && (
                        <button
                          type="button"
                          onClick={() =>
                            confirmCalendarEvent(matchingDraftEvent.id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 transition hover:bg-teal-100"
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          Conferma invito
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openEmailInPosta(email.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#64748B]" />
                        Modifica / Dettagli
                      </button>

                      <button
                        type="button"
                        onClick={() => postponeEmail(email.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#64748B] transition hover:bg-slate-100 hover:text-[#0F172A]"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Posticipa
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Scadenze & Digest Newsletter */}
        <aside className="space-y-6">
          {/* Scadenze e risposte mancanti */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Scadenze e risposte mancanti
              </h2>
              <Clock className="h-4 w-4 text-[#EA580C]" />
            </div>

            <div className="mt-4 space-y-3">
              {allDeadlines.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  Nessuna scadenza attiva rilevata.
                </p>
              ) : (
                allDeadlines.map((d) => {
                  const isOverdue = d.date < today;
                  const isToday = d.date === today;

                  return (
                    <div
                      key={`${d.emailId}-${d.date}`}
                      className={`rounded-lg border p-3 ${
                        isOverdue
                          ? "border-red-200 bg-red-50/50"
                          : isToday
                            ? "border-amber-200 bg-amber-50/50"
                            : "border-[#E2E8F0] bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono-tech text-[11px] font-semibold ${
                            isOverdue
                              ? "text-[#DC2626]"
                              : isToday
                                ? "text-[#EA580C]"
                                : "text-[#2563EB]"
                          }`}
                        >
                          {isOverdue
                            ? `SCADUTA · ${formatDateShort(d.date)}`
                            : isToday
                              ? `OGGI · ${formatDateShort(d.date)}`
                              : formatDateShort(d.date)}
                        </span>
                        <span className="text-[11px] font-medium text-[#64748B]">
                          {d.sender}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openEmailInPosta(d.emailId)}
                        className="mt-1 block text-left text-xs font-semibold text-[#0F172A] hover:text-[#4F46E5]"
                      >
                        {d.description}
                      </button>
                      <div className="mt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => openEmailInPosta(d.emailId)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4F46E5] hover:underline"
                        >
                          <Mail className="h-3 w-3" /> Apri email
                        </button>
                        <button
                          type="button"
                          onClick={() => sendSollecito(d.emailId, d.description)}
                          className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-medium text-[#0F172A] ring-1 ring-[#E2E8F0] transition hover:bg-slate-50"
                        >
                          <Send className="h-3 w-3 text-[#4F46E5]" /> Sollecita
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Digest Newsletter */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
            <button
              type="button"
              onClick={() => setNewsletterOpen((prev) => !prev)}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <Newspaper className="h-4 w-4 text-[#7C3AED]" />
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Digest Newsletter ({newsletters.length})
                </h2>
              </div>
              {newsletterOpen ? (
                <ChevronUp className="h-4 w-4 text-[#64748B]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#64748B]" />
              )}
            </button>

            {newsletterOpen && (
              <div className="mt-3 space-y-2.5">
                <p className="text-xs text-[#64748B]">
                  ✦ Archiviate automaticamente per non interrompere il tuo
                  flusso mattutino:
                </p>
                {newsletters.map((nl) => (
                  <div
                    key={nl.id}
                    className="rounded-lg border border-violet-100 bg-violet-50/40 p-3"
                  >
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {nl.subject}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {nl.ai.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => openEmailInPosta(nl.id)}
                      className="mt-1.5 text-[11px] font-medium text-[#7C3AED] hover:underline"
                    >
                      Leggi originale →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
