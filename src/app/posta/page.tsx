"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Crown,
  FolderCog,
  Paperclip,
  Pencil,
  Plus,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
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
    postponeEmail,
    markNotSpam,
    moveEmailToFolder,
    simulateIncomingEmail,
    createFolder,
    renameFolder,
    deleteFolder,
    confirmCalendarEvent,
    toggleTask,
    addSuggestedContact,
  } = useStandByMe();

  const [activeFolder, setActiveFolder] = useState<string>("Tutte");
  const [searchQuery, setSearchQuery] = useState("");
  const [tone, setTone] = useState<ReplyTone>("formale");
  const [draftText, setDraftText] = useState("");

  // Custom groupings management
  const [showGroupManager, setShowGroupManager] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [editingGroup, setEditingGroup] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");

  // Presentation live email simulation
  const [simIntervalSec, setSimIntervalSec] = useState<0 | 15 | 30>(0);

  const folders = ["Tutte", ...settings.folders];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.shiftKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        simulateIncomingEmail();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [simulateIncomingEmail]);

  useEffect(() => {
    if (simIntervalSec === 0) return;
    const timer = setInterval(() => {
      simulateIncomingEmail();
    }, simIntervalSec * 1000);
    return () => clearInterval(timer);
  }, [simIntervalSec, simulateIncomingEmail]);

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

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    createFolder(newGroupName);
    setNewGroupName("");
  };

  const handleSaveRename = (oldName: string) => {
    if (editingValue.trim() && editingValue.trim() !== oldName) {
      renameFolder(oldName, editingValue.trim());
      if (activeFolder === oldName) setActiveFolder(editingValue.trim());
    }
    setEditingGroup(null);
    setEditingValue("");
  };

  return (
    <div className="flex flex-col gap-3.5 lg:h-full lg:overflow-hidden">
      {/* Header */}
      <header className="flex shrink-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#0F172A]">
            Posta
          </h1>
          <p className="text-xs text-[#64748B]">
            Smistamento per raggruppamenti personalizzati e bozze AI
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Live Presentation Simulation */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1">
            <button
              type="button"
              onClick={simulateIncomingEmail}
              title="Simula arrivo email live (Shift+E)"
              className="inline-flex items-center gap-1.5 rounded-md bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 transition hover:bg-teal-100"
            >
              <Radio className="h-3.5 w-3.5 text-[#14B8A6]" />
              Simula arrivo
            </button>
            <select
              aria-label="Timer simulazione live"
              value={simIntervalSec}
              onChange={(e) =>
                setSimIntervalSec(Number(e.target.value) as 0 | 15 | 30)
              }
              className="rounded-md bg-transparent px-1.5 py-1 text-[11px] font-medium text-[#64748B] focus:outline-none"
            >
              <option value={0}>Manuale</option>
              <option value={15}>Auto 15s</option>
              <option value={30}>Auto 30s</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowGroupManager((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              showGroupManager
                ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5]"
                : "border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <FolderCog className="h-3.5 w-3.5" />
            Raggruppamenti
          </button>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca email..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white py-1.5 pl-8 pr-3 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#4F46E5] focus:outline-none"
            />
          </div>
        </div>
      </header>

      {/* Groupings Manager Drawer */}
      {showGroupManager && (
        <section className="shrink-0 rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Personalizza raggruppamenti posta
            </h2>
            <button
              type="button"
              onClick={() => setShowGroupManager(false)}
              className="rounded p-1 text-[#64748B] hover:bg-slate-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {settings.folders.map((folder) => (
              <div
                key={folder}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs"
              >
                {editingGroup === folder ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSaveRename(folder);
                    }}
                    className="inline-flex items-center gap-1"
                  >
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      autoFocus
                      className="w-28 rounded border border-[#4F46E5] bg-white px-1.5 py-0.5 text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="text-[#16A34A]"
                      aria-label="Salva nome"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="font-medium text-[#0F172A]">{folder}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroup(folder);
                        setEditingValue(folder);
                      }}
                      title="Rinomina"
                      className="text-[#64748B] hover:text-[#4F46E5]"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    {settings.folders.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          deleteFolder(folder);
                          if (activeFolder === folder) setActiveFolder("Tutte");
                        }}
                        title="Elimina"
                        className="text-[#64748B] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateGroup} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Nuovo raggruppamento (es. Partner, Legale)..."
              className="w-full max-w-xs rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#0F172A] focus:border-[#4F46E5] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newGroupName.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#3730A3] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" /> Aggiungi
            </button>
          </form>
        </section>
      )}

      {/* Folder Pills */}
      <div className="flex shrink-0 gap-1.5 overflow-x-auto pb-0.5">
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
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                active
                  ? "bg-[#4F46E5] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#64748B] hover:border-slate-300 hover:text-[#0F172A]"
              }`}
            >
              <span>{folder}</span>
              <span
                className={`font-mono-tech rounded-full px-1.5 py-0.5 text-[10px] ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-[#0F172A]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Master-Detail */}
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
        {/* Email List */}
        <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1 lg:col-span-5 lg:max-h-none">
          {filteredEmails.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
              Nessuna email trovata in questo raggruppamento.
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
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? "border-[#4F46E5] bg-indigo-50/40"
                      : "border-[#E2E8F0] bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <PriorityBadge priority={em.ai.priority} />
                      <span className="truncate text-xs font-semibold text-[#0F172A]">
                        {c?.name ?? em.from}
                      </span>
                      {c?.tier === "vip" && (
                        <Crown className="h-3 w-3 shrink-0 text-amber-500" />
                      )}
                    </div>
                    <span className="font-mono-tech shrink-0 text-[11px] text-[#64748B]">
                      {formatTimeShort(em.date)}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm font-medium text-[#0F172A]">
                    {em.subject}
                  </p>

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-[#64748B]">
                      {em.ai.summary}
                    </p>
                    {em.status === "gestita" && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Email Detail */}
        <div className="overflow-y-auto lg:col-span-7">
          {!selectedEmail ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              Seleziona un&apos;email per visualizzarne i dettagli.
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5">
              {/* Top Meta & Quick Folder Move */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityBadge priority={selectedEmail.ai.priority} />
                    <select
                      aria-label="Sposta in raggruppamento"
                      value={selectedEmail.ai.folder}
                      onChange={(e) =>
                        moveEmailToFolder(selectedEmail.id, e.target.value)
                      }
                      className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-medium text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                    >
                      {settings.folders.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-[#64748B]">
                      {formatDateShort(selectedEmail.date)} ·{" "}
                      {formatTimeShort(selectedEmail.date)}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-[#0F172A]">
                    {selectedEmail.subject}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Da{" "}
                    <strong className="text-[#0F172A]">
                      {senderContact?.name ?? selectedEmail.from}
                    </strong>{" "}
                    &lt;{selectedEmail.from}&gt;
                  </p>
                </div>

                {selectedEmail.status === "da_gestire" &&
                  !selectedEmail.ai.isSpam && (
                    <button
                      type="button"
                      onClick={() => postponeEmail(selectedEmail.id)}
                      className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
                    >
                      Posticipa
                    </button>
                  )}
              </div>

              {/* Spam / New contact alerts */}
              {selectedEmail.ai.isSpam && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#DC2626]">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>{selectedEmail.ai.flagReason ?? "Segnalata come spam"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => markNotSpam(selectedEmail.id)}
                    className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-red-100"
                  >
                    Non è spam
                  </button>
                </div>
              )}

              {selectedEmail.ai.suggestedContact && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5">
                  <span className="text-xs text-[#0F172A]">
                    Nuovo contatto:{" "}
                    <strong>{selectedEmail.ai.suggestedContact.name}</strong> (
                    {selectedEmail.ai.suggestedContact.company})
                  </span>
                  <button
                    type="button"
                    onClick={() => addSuggestedContact(selectedEmail.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#4F46E5] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#3730A3]"
                  >
                    <UserPlus className="h-3 w-3" /> Salva
                  </button>
                </div>
              )}

              {/* Body */}
              <div className="whitespace-pre-line text-sm leading-relaxed text-[#0F172A]">
                {selectedEmail.body}
              </div>

              {/* Attachments */}
              {selectedEmail.attachments.length > 0 && (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <div className="flex flex-wrap gap-2">
                    {selectedEmail.attachments.map((att) => (
                      <span
                        key={att.name}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs text-[#0F172A]"
                      >
                        <Paperclip className="h-3 w-3 text-[#64748B]" />
                        {att.name}
                      </span>
                    ))}
                  </div>
                  {selectedEmail.ai.attachmentSummary && (
                    <p className="mt-2 text-xs text-[#64748B]">
                      {selectedEmail.ai.attachmentSummary}
                    </p>
                  )}
                </div>
              )}

              {/* Linked tasks & calendar */}
              {(linkedTasks.length > 0 || linkedCalEvent) && (
                <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  {linkedTasks.map((t) => (
                    <label
                      key={t.id}
                      className="flex cursor-pointer items-center justify-between gap-2 text-xs"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={t.done}
                          onChange={() => toggleTask(t.id)}
                          className="accent-[#4F46E5]"
                        />
                        <span
                          className={
                            t.done ? "line-through text-[#64748B]" : "text-[#0F172A]"
                          }
                        >
                          {t.title}
                        </span>
                      </span>
                      <span className="font-mono-tech text-[#64748B]">
                        {formatDateShort(t.dueDate)}
                      </span>
                    </label>
                  ))}

                  {linkedCalEvent && (
                    <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2 text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-[#0F172A]">
                        <Calendar className="h-3.5 w-3.5 text-[#4F46E5]" />
                        {linkedCalEvent.title} ·{" "}
                        {formatTimeShort(linkedCalEvent.start)}
                      </span>
                      {linkedCalEvent.status === "draft" ? (
                        <button
                          type="button"
                          onClick={() => confirmCalendarEvent(linkedCalEvent.id)}
                          className="rounded-md bg-[#4F46E5] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#3730A3]"
                        >
                          Conferma invito
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-[#16A34A]">
                          Confermato
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* AI Reply Draft */}
              {selectedEmail.ai.suggestedReply !== null &&
                !selectedEmail.ai.isSpam && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                        <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" />
                        Bozza risposta AI
                      </span>
                      <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5 text-[11px]">
                        {(["formale", "cordiale"] as ReplyTone[]).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setTone(t);
                              regenerateReply(selectedEmail.id, t);
                            }}
                            className={`rounded-md px-2.5 py-0.5 font-medium capitalize ${
                              tone === t
                                ? "bg-[#4F46E5] text-white"
                                : "text-[#64748B]"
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
                      className="mt-2.5 w-full rounded-lg border border-[#E2E8F0] bg-white p-2.5 text-xs leading-relaxed text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                    />

                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => approveReply(selectedEmail.id, draftText)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#3730A3]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approva e invia
                      </button>
                      <button
                        type="button"
                        onClick={() => regenerateReply(selectedEmail.id, tone)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
                      >
                        <RefreshCw className="h-3 w-3" /> Rigenera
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
