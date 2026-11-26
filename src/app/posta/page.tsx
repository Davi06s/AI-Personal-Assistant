"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Crown,
  Paperclip,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { ConfidenceBar } from "@/components/ConfidenceBar";
import { PriorityBadge } from "@/components/PriorityBadge";
import { useStandByMe } from "@/context/StandByMeContext";
import { formatDateShort, formatTimeShort, resolveContact } from "@/lib/data";
import type { ReplyTone } from "@/types";

export default function PostaPage() {
  const {
    emails,
    contacts,
    tasks,
    calendarEvents,
    settings,
    selectedEmailId,
    setSelectedEmailId,
    approveReply,
    regenerateReply,
    markNotSpam,
    confirmCalendarEvent,
    toggleTask,
    addSuggestedContact,
  } = useStandByMe();

  const [activeFolder, setActiveFolder] = useState<string>("Tutte");
  const [searchQuery, setSearchQuery] = useState("");
  const [tone, setTone] = useState<ReplyTone>("formale");
  const [draftText, setDraftText] = useState("");

  const folders = ["Tutte", ...settings.folders];

  const filteredEmails = useMemo(() => {
    return emails.filter((e) => {
      const folderMatch =
        activeFolder === "Tutte" || e.ai.folder === activeFolder;
      const q = searchQuery.toLowerCase().trim();
      const searchMatch =
        !q ||
        e.subject.toLowerCase().includes(q) ||
        e.from.toLowerCase().includes(q) ||
        e.body.toLowerCase().includes(q);
      return folderMatch && searchMatch;
    });
  }, [emails, activeFolder, searchQuery]);

  const selectedEmail = useMemo(() => {
    return (
      emails.find((e) => e.id === selectedEmailId) ??
      filteredEmails[0] ??
      null
    );
  }, [emails, selectedEmailId, filteredEmails]);

  useEffect(() => {
    if (selectedEmail?.ai.suggestedReply) {
      setDraftText(selectedEmail.ai.suggestedReply);
    } else {
      setDraftText("");
    }
  }, [selectedEmail?.id, selectedEmail?.ai.suggestedReply]);

  const senderContact = selectedEmail
    ? resolveContact(selectedEmail.fromId, selectedEmail.from, contacts)
    : null;

  const linkedTasks = selectedEmail
    ? tasks.filter((t) => selectedEmail.ai.taskIds.includes(t.id))
    : [];

  const linkedCalEvent = selectedEmail
    ? calendarEvents.find((ev) => ev.emailId === selectedEmail.id)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-semibold leading-[36px] text-[#0F172A]">
            Posta Intelligente
          </h1>
          <p className="text-sm text-[#64748B]">
            Smistamento automatico per cartelle, sintesi allegati e bozze AI
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca mittente o oggetto..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#4F46E5] focus:outline-none"
          />
        </div>
      </div>

      {/* Folder pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {folders.map((folder) => {
          const count =
            folder === "Tutte"
              ? emails.length
              : emails.filter((e) => e.ai.folder === folder).length;
          const active = activeFolder === folder;

          return (
            <button
              key={folder}
              type="button"
              onClick={() => setActiveFolder(folder)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-[#4F46E5] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#64748B] hover:border-slate-300 hover:text-[#0F172A]"
              }`}
            >
              <span>{folder}</span>
              <span
                className={`font-mono-tech rounded-full px-1.5 py-0.5 text-[11px] ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-[#0F172A]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2-Column Master/Detail */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Email List */}
        <div className="space-y-2 lg:col-span-5">
          {filteredEmails.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
              Nessuna email trovata in questa cartella.
            </div>
          ) : (
            filteredEmails.map((em) => {
              const c = resolveContact(em.fromId, em.from, contacts);
              const isSelected = selectedEmail?.id === em.id;

              return (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => setSelectedEmailId(em.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[#4F46E5] bg-indigo-50/40 ring-1 ring-[#4F46E5]"
                      : "border-[#E2E8F0] bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[#0F172A]">
                      {c?.name ?? em.from}
                      {c?.company ? ` · ${c.company}` : ""}
                    </span>
                    <span className="font-mono-tech shrink-0 text-[11px] text-[#64748B]">
                      {formatDateShort(em.date)} {formatTimeShort(em.date)}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm font-semibold text-[#0F172A]">
                    {em.subject}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">
                    {em.ai.summary}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <PriorityBadge
                      priority={em.ai.priority}
                      isNewsletter={em.ai.isNewsletter}
                      isSpam={em.ai.isSpam}
                      category={em.ai.category}
                      status={em.status}
                    />
                    <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                      {em.attachments.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Paperclip className="h-3 w-3" />
                          {em.attachments.length}
                        </span>
                      )}
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                        {em.ai.folder}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Email Detail */}
        <div className="lg:col-span-7">
          {!selectedEmail ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              Seleziona un&apos;email per visualizzare il dettaglio e le azioni AI.
            </div>
          ) : (
            <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.08)] sm:p-6">
              {/* Header Dettaglio */}
              <div className="border-b border-[#E2E8F0] pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityBadge
                      priority={selectedEmail.ai.priority}
                      isNewsletter={selectedEmail.ai.isNewsletter}
                      isSpam={selectedEmail.ai.isSpam}
                      category={selectedEmail.ai.category}
                      status={selectedEmail.status}
                    />
                    {senderContact?.tier === "vip" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-600/20">
                        <Crown className="h-3 w-3" />
                        VIP
                      </span>
                    )}
                  </div>
                  <ConfidenceBar
                    confidence={selectedEmail.ai.confidence}
                    threshold={settings.autonomy.minConfidenceForAutoAction}
                  />
                </div>

                <h2 className="mt-3 text-lg font-semibold text-[#0F172A]">
                  {selectedEmail.subject}
                </h2>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                  <div>
                    <span className="font-medium text-[#0F172A]">
                      {senderContact?.name ?? selectedEmail.from}
                    </span>{" "}
                    &lt;{selectedEmail.from}&gt;
                    {senderContact?.company && ` · ${senderContact.company}`}
                    {senderContact?.role && ` · ${senderContact.role}`}
                  </div>
                  <span className="font-mono-tech">
                    {formatDateShort(selectedEmail.date)}{" "}
                    {formatTimeShort(selectedEmail.date)}
                  </span>
                </div>
              </div>

              {/* Banner Suggested Contact (e.g. e13 Roberto Galli) */}
              {selectedEmail.ai.suggestedContact && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <UserPlus className="h-5 w-5 text-[#14B8A6]" />
                    <div>
                      <p className="text-xs font-semibold text-[#0F172A]">
                        ✦ Nuovo contatto rilevato:{" "}
                        {selectedEmail.ai.suggestedContact.name}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {selectedEmail.ai.suggestedContact.company} ·{" "}
                        {selectedEmail.ai.suggestedContact.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addSuggestedContact(selectedEmail.id)}
                    className="rounded-lg bg-[#14B8A6] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-600"
                  >
                    Aggiungi in rubrica
                  </button>
                </div>
              )}

              {/* Banner Spam / Phishing */}
              {selectedEmail.ai.isSpam && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <div>
                      <p className="text-xs font-semibold text-amber-900">
                        Segnalata come{" "}
                        {selectedEmail.ai.category === "phishing"
                          ? "tentativo di phishing"
                          : "spam"}
                      </p>
                      <p className="text-xs text-amber-800">
                        {selectedEmail.ai.flagReason}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => markNotSpam(selectedEmail.id)}
                    className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100"
                  >
                    Non è spam
                  </button>
                </div>
              )}

              {/* Original Body */}
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#0F172A] whitespace-pre-line">
                {selectedEmail.body}
              </div>

              {/* Attachments + ✦ Sintesi allegato */}
              {selectedEmail.attachments.length > 0 && (
                <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedEmail.attachments.map((att) => (
                      <span
                        key={att.name}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A]"
                      >
                        <Paperclip className="h-3.5 w-3.5 text-[#64748B]" />
                        {att.name}
                        <span className="font-mono-tech text-[11px] text-[#64748B]">
                          ({att.sizeKb} KB)
                        </span>
                      </span>
                    ))}
                  </div>
                  {selectedEmail.ai.attachmentSummary && (
                    <div className="rounded-lg bg-teal-50/60 p-3 text-xs leading-relaxed text-[#0F172A]">
                      <span className="font-semibold text-[#14B8A6]">
                        ✦ Sintesi allegato:{" "}
                      </span>
                      {selectedEmail.ai.attachmentSummary}
                    </div>
                  )}
                </div>
              )}

              {/* Bozza Invito Calendario */}
              {selectedEmail.ai.calendarEvent && linkedCalEvent && (
                <div className="rounded-xl border border-dashed border-[#4F46E5] bg-indigo-50/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <Calendar className="mt-0.5 h-5 w-5 text-[#4F46E5]" />
                      <div>
                        <p className="text-xs font-semibold text-[#4F46E5]">
                          ✦ Bozza Invito Calendario
                        </p>
                        <p className="text-sm font-semibold text-[#0F172A]">
                          {linkedCalEvent.title}
                        </p>
                        <p className="font-mono-tech mt-0.5 text-xs text-[#64748B]">
                          {formatDateShort(linkedCalEvent.start)} alle{" "}
                          {formatTimeShort(linkedCalEvent.start)} ·{" "}
                          {linkedCalEvent.durationMinutes} min
                        </p>
                      </div>
                    </div>

                    {linkedCalEvent.status === "confirmed" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-[#16A34A]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confermato
                      </span>
                    ) : linkedCalEvent.status === "discarded" ? (
                      <span className="text-xs font-medium text-[#64748B]">
                        Scartato
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => confirmCalendarEvent(linkedCalEvent.id)}
                        className="rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#3730A3]"
                      >
                        Conferma invito
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Task collegati */}
              {linkedTasks.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    ✦ Task collegati ({linkedTasks.length})
                  </h3>
                  <div className="space-y-1.5">
                    {linkedTasks.map((tk) => {
                      const owner = contacts.find((c) => c.id === tk.ownerId);
                      return (
                        <label
                          key={tk.id}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] p-2.5 transition hover:bg-slate-50"
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={tk.done}
                              onChange={() => toggleTask(tk.id)}
                              className="h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                            />
                            <span
                              className={`text-xs font-medium ${
                                tk.done
                                  ? "text-[#64748B] line-through"
                                  : "text-[#0F172A]"
                              }`}
                            >
                              {tk.title}
                            </span>
                          </div>
                          <span className="shrink-0 text-[11px] text-[#64748B]">
                            {owner?.name ?? tk.ownerId} ·{" "}
                            <span className="font-mono-tech">
                              {formatDateShort(tk.dueDate)}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bozza di Risposta AI */}
              {selectedEmail.ai.suggestedReply !== null && (
                <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                      <Sparkles className="h-4 w-4 text-[#14B8A6]" />
                      Bozza di risposta generata dall&apos;AI
                    </div>

                    <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs">
                      {(["formale", "cordiale"] as ReplyTone[]).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            setTone(t);
                            regenerateReply(selectedEmail.id, t);
                          }}
                          className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${
                            tone === t
                              ? "bg-white text-[#4F46E5] shadow-xs"
                              : "text-[#64748B] hover:text-[#0F172A]"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={4}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => regenerateReply(selectedEmail.id, tone)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] transition hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#64748B]" />
                      Rigenera
                    </button>

                    <button
                      type="button"
                      onClick={() => approveReply(selectedEmail.id, draftText)}
                      disabled={
                        !draftText.trim() || selectedEmail.status === "gestita"
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3730A3] disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" />
                      {selectedEmail.status === "gestita"
                        ? "Già approvata e inviata"
                        : "Approva e Invia"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
