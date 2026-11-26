"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  buildInitialAuditLog,
  buildInitialCalendarEvents,
  initialContacts,
  initialEmails,
  initialSettings,
  initialTasks,
} from "@/lib/data";
import type {
  AuditLogEntry,
  AutonomySettings,
  CalendarEvent,
  Contact,
  ContactTier,
  Email,
  EmailStatus,
  ReplyTone,
  Settings,
  Task,
  ToastMessage,
} from "@/types";

const STORAGE_KEY = "standbyme_mvp_state_v1";

interface PersistedState {
  emails: Email[];
  contacts: Contact[];
  tasks: Task[];
  settings: Settings;
  calendarEvents: CalendarEvent[];
  auditLog: AuditLogEntry[];
}

interface UndoSnapshot {
  emailId?: string;
  prevEmailStatus?: EmailStatus;
  prevEmailFolder?: string;
  prevIsSpam?: boolean;
  taskId?: string;
  prevTaskDone?: boolean;
  eventId?: string;
  prevEventStatus?: CalendarEvent["status"];
  addedContactId?: string;
}

interface StandByMeContextValue {
  emails: Email[];
  contacts: Contact[];
  tasks: Task[];
  settings: Settings;
  calendarEvents: CalendarEvent[];
  auditLog: AuditLogEntry[];
  toasts: ToastMessage[];
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  selectedEmailId: string | null;
  setSelectedEmailId: (id: string | null) => void;
  isHydrated: boolean;

  approveReply: (emailId: string, replyText: string) => void;
  regenerateReply: (emailId: string, tone: ReplyTone) => void;
  postponeEmail: (emailId: string) => void;
  markNotSpam: (emailId: string) => void;
  confirmCalendarEvent: (eventId: string) => void;
  discardCalendarEvent: (eventId: string) => void;
  toggleTask: (taskId: string) => void;
  addSuggestedContact: (emailId: string) => void;
  toggleContactTier: (contactId: string) => void;
  updateAutonomy: (next: AutonomySettings) => void;
  updatePrivacy: (next: Settings["privacy"]) => void;
  sendSollecito: (emailId: string, title: string) => void;
  undoAuditEntry: (auditId: string) => void;
  dismissToast: (toastId: string) => void;
  resetDemo: () => void;
}

const StandByMeContext = createContext<StandByMeContextValue | null>(null);

function createDefaultState(): PersistedState {
  const emails = structuredClone(initialEmails);
  const contacts = structuredClone(initialContacts);
  const tasks = structuredClone(initialTasks);
  const settings = structuredClone(initialSettings);
  const calendarEvents = buildInitialCalendarEvents(emails, contacts);
  const auditLog = buildInitialAuditLog(emails);
  return { emails, contacts, tasks, settings, calendarEvents, auditLog };
}

export function StandByMeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<PersistedState>(() => createDefaultState());
  const [undoSnapshots, setUndoSnapshots] = useState<
    Record<string, UndoSnapshot>
  >({});
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>("e1");
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PersistedState;
        if (parsed.emails && parsed.contacts && parsed.tasks && parsed.settings) {
          setState(parsed);
        }
      }
    } catch {
      // Ignora errori di parsing localStorage e usa stato iniziale
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignora errori quota localStorage
    }
  }, [state, isHydrated]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "/") {
        e.preventDefault();
        setIsChatOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5500);
    },
    []
  );

  const dismissToast = useCallback((toastId: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  const recordAudit = useCallback(
    (
      entry: Omit<AuditLogEntry, "id" | "timestamp" | "undone">,
      snapshot?: UndoSnapshot
    ): string => {
      const id = `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const fullEntry: AuditLogEntry = {
        ...entry,
        id,
        timestamp: new Date().toISOString(),
        undone: false,
      };
      if (snapshot) {
        setUndoSnapshots((prev) => ({ ...prev, [id]: snapshot }));
      }
      setState((prev) => ({
        ...prev,
        auditLog: [fullEntry, ...prev.auditLog],
      }));
      return id;
    },
    []
  );

  const approveReply = useCallback(
    (emailId: string, replyText: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      const snapshot: UndoSnapshot = {
        emailId,
        prevEmailStatus: target.status,
      };

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId
            ? {
                ...e,
                status: "gestita",
                ai: { ...e.ai, suggestedReply: replyText },
              }
            : e
        ),
      }));

      const auditId = recordAudit(
        {
          actionType: "approve_reply",
          actor: state.settings.autonomy.autoSendReply ? "ai" : "user",
          description: `Risposta approvata per "${target.subject}"`,
          reason: state.settings.autonomy.autoSendReply
            ? "Invio automatico abilitato nelle impostazioni"
            : "Approvazione esplicita dell'utente dalla bozza AI",
          emailId,
        },
        snapshot
      );

      // Sync non bloccante con API Route
      fetch(`/api/drafts/${emailId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "reply", editedText: replyText }),
      }).catch(() => {});

      pushToast({
        title: "Risposta inviata e archiviata",
        description: `Email "${target.subject}" segnata come gestita.`,
        variant: "success",
        auditId,
      });
    },
    [state.emails, state.settings.autonomy.autoSendReply, recordAudit, pushToast]
  );

  const regenerateReply = useCallback(
    (emailId: string, tone: ReplyTone) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      const sender = state.contacts.find((c) => c.id === target.fromId);
      const firstName = sender?.name.split(" ")[0] ?? "Gentile cliente";

      const baseBody =
        tone === "formale"
          ? `Gentile ${sender?.name ?? "Cliente"},\n\nLa ringrazio per il Suo messaggio relativo a "${target.subject}". Abbiamo preso in carico la richiesta e Le forniremo un riscontro puntuale secondo le tempistiche indicate.\n\nCordiali saluti,\nMarco Bianchi\nProject Manager · CODE PLAY`
          : `Ciao ${firstName},\n\ngrazie mille per l'aggiornamento! Ci siamo già attivati internamente su "${target.subject}" e ti teniamo aggiornato a stretto giro.\n\nA presto,\nMarco`;

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId
            ? { ...e, ai: { ...e.ai, suggestedReply: baseBody } }
            : e
        ),
      }));

      pushToast({
        title: `Bozza rigenerata (tono ${tone})`,
        description: "Puoi modificare il testo prima di approvare.",
        variant: "info",
      });
    },
    [state.emails, state.contacts, pushToast]
  );

  const postponeEmail = useCallback(
    (emailId: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      const snapshot: UndoSnapshot = {
        emailId,
        prevEmailStatus: target.status,
      };

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId ? { ...e, status: "posticipata" } : e
        ),
      }));

      const auditId = recordAudit(
        {
          actionType: "postpone_email",
          actor: "user",
          description: `Email "${target.subject}" posticipata a domani`,
          reason: "Azione rapida di posticipo dal Daily Briefing",
          emailId,
        },
        snapshot
      );

      pushToast({
        title: "Email posticipata",
        description: "Rimossa dalle priorità immediate.",
        variant: "info",
        auditId,
      });
    },
    [state.emails, recordAudit, pushToast]
  );

  const markNotSpam = useCallback(
    (emailId: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      const snapshot: UndoSnapshot = {
        emailId,
        prevEmailStatus: target.status,
        prevEmailFolder: target.ai.folder,
        prevIsSpam: target.ai.isSpam,
      };

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId
            ? {
                ...e,
                status: "da_gestire",
                ai: {
                  ...e.ai,
                  isSpam: false,
                  folder: "Clienti",
                  category: "cliente",
                  flagReason: null,
                },
              }
            : e
        ),
      }));

      const auditId = recordAudit(
        {
          actionType: "mark_not_spam",
          actor: "user",
          description: `Ripristinata email "${target.subject}" da Spam a Clienti`,
          reason: "Segnalazione utente: non è spam (regola appresa)",
          emailId,
        },
        snapshot
      );

      pushToast({
        title: "Spostata fuori da Spam",
        description: "L'assistente ha registrato la correzione.",
        variant: "success",
        auditId,
      });
    },
    [state.emails, recordAudit, pushToast]
  );

  const confirmCalendarEvent = useCallback(
    (eventId: string) => {
      const target = state.calendarEvents.find((ev) => ev.id === eventId);
      if (!target) return;

      const snapshot: UndoSnapshot = {
        eventId,
        prevEventStatus: target.status,
      };

      setState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.map((ev) =>
          ev.id === eventId ? { ...ev, status: "confirmed" } : ev
        ),
      }));

      const auditId = recordAudit(
        {
          actionType: "confirm_calendar",
          actor: state.settings.autonomy.autoAddCalendar ? "ai" : "user",
          description: `Invito confermato: "${target.title}"`,
          reason: "Bozza meeting AI approvata e aggiunta al calendario",
          emailId: target.emailId,
          eventId,
        },
        snapshot
      );

      pushToast({
        title: "Evento aggiunto al calendario",
        description: target.title,
        variant: "success",
        auditId,
      });
    },
    [state.calendarEvents, state.settings.autonomy.autoAddCalendar, recordAudit, pushToast]
  );

  const discardCalendarEvent = useCallback(
    (eventId: string) => {
      const target = state.calendarEvents.find((ev) => ev.id === eventId);
      if (!target) return;

      const snapshot: UndoSnapshot = {
        eventId,
        prevEventStatus: target.status,
      };

      setState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.map((ev) =>
          ev.id === eventId ? { ...ev, status: "discarded" } : ev
        ),
      }));

      const auditId = recordAudit(
        {
          actionType: "discard_calendar",
          actor: "user",
          description: `Bozza invito scartata: "${target.title}"`,
          reason: "Proposta meeting rifiutata dall'utente",
          emailId: target.emailId,
          eventId,
        },
        snapshot
      );

      pushToast({
        title: "Bozza invito scartata",
        variant: "info",
        auditId,
      });
    },
    [state.calendarEvents, recordAudit, pushToast]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;

      const nextDone = !target.done;
      const snapshot: UndoSnapshot = {
        taskId,
        prevTaskDone: target.done,
      };

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, done: nextDone } : t
        ),
      }));

      fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId, done: nextDone }),
      }).catch(() => {});

      const auditId = recordAudit(
        {
          actionType: "toggle_task",
          actor: "user",
          description: `Task ${nextDone ? "completato" : "riaperto"}: "${target.title}"`,
          reason: "Aggiornamento manuale checklist",
          taskId,
          emailId: target.emailId,
        },
        snapshot
      );

      pushToast({
        title: nextDone ? "Task completato" : "Task riaperto",
        description: target.title,
        variant: nextDone ? "success" : "info",
        auditId,
      });
    },
    [state.tasks, recordAudit, pushToast]
  );

  const addSuggestedContact = useCallback(
    (emailId: string) => {
      const email = state.emails.find((e) => e.id === emailId);
      const suggested = email?.ai.suggestedContact;
      if (!email || !suggested) return;

      const newId = `c-${Date.now()}`;
      const newContact: Contact = {
        id: newId,
        name: suggested.name,
        email: suggested.email,
        company: suggested.company,
        type: suggested.type,
        tier: "standard",
      };

      setState((prev) => ({
        ...prev,
        contacts: [...prev.contacts, newContact],
        emails: prev.emails.map((e) =>
          e.id === emailId
            ? {
                ...e,
                fromId: newId,
                ai: { ...e.ai, suggestedContact: null },
              }
            : e
        ),
      }));

      const auditId = recordAudit(
        {
          actionType: "add_contact",
          actor: "user",
          description: `Aggiunto contatto in rubrica: ${suggested.name} (${suggested.company})`,
          reason: "Contatto estratto automaticamente dall'AI e confermato",
          emailId,
        },
        { addedContactId: newId, emailId }
      );

      pushToast({
        title: "Contatto aggiunto in rubrica",
        description: `${suggested.name} · ${suggested.company}`,
        variant: "success",
        auditId,
      });
    },
    [state.emails, recordAudit, pushToast]
  );

  const toggleContactTier = useCallback(
    (contactId: string) => {
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) => {
          if (c.id !== contactId) return c;
          const nextTier: ContactTier = c.tier === "vip" ? "standard" : "vip";
          return { ...c, tier: nextTier };
        }),
      }));
      pushToast({
        title: "Stato VIP aggiornato",
        description: "Le regole di priorità terranno conto della modifica.",
        variant: "info",
      });
    },
    [pushToast]
  );

  const updateAutonomy = useCallback(
    (next: AutonomySettings) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, autonomy: next },
      }));

      fetch("/api/settings/autonomy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      }).catch(() => {});

      recordAudit({
        actionType: "autonomy_change",
        actor: "user",
        description: `Aggiornati limiti di autonomia (soglia confidenza ${Math.round(next.minConfidenceForAutoAction * 100)}%)`,
        reason: "Configurazione manuale pannello Autonomia",
      });
    },
    [recordAudit]
  );

  const updatePrivacy = useCallback((next: Settings["privacy"]) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, privacy: next },
    }));
  }, []);

  const sendSollecito = useCallback(
    (emailId: string, title: string) => {
      const auditId = recordAudit({
        actionType: "sollecito",
        actor: "user",
        description: `Sollecito inviato per "${title}"`,
        reason: "Scadenza superata o imminente rilevata nel Daily Briefing",
        emailId,
      });
      pushToast({
        title: "Sollecito inviato",
        description: `Promemoria registrato per "${title}"`,
        variant: "success",
        auditId,
      });
    },
    [recordAudit, pushToast]
  );

  const undoAuditEntry = useCallback(
    (auditId: string) => {
      const entry = state.auditLog.find((a) => a.id === auditId);
      if (!entry || entry.undone) return;

      const snap = undoSnapshots[auditId];

      setState((prev) => {
        let emails = prev.emails;
        let tasks = prev.tasks;
        let calendarEvents = prev.calendarEvents;
        let contacts = prev.contacts;

        // Ripristino per azioni iniziali pre-popolate o snapshot
        if (entry.actionType === "archive_newsletter" && entry.emailId) {
          emails = emails.map((e) =>
            e.id === entry.emailId
              ? { ...e, status: "da_gestire" }
              : e
          );
        } else if (entry.actionType === "move_spam" && entry.emailId) {
          emails = emails.map((e) =>
            e.id === entry.emailId
              ? {
                  ...e,
                  status: "da_gestire",
                  ai: { ...e.ai, isSpam: false, folder: "Clienti" },
                }
              : e
          );
        } else if (snap) {
          if (snap.emailId && snap.prevEmailStatus) {
            emails = emails.map((e) =>
              e.id === snap.emailId
                ? {
                    ...e,
                    status: snap.prevEmailStatus!,
                    ai: {
                      ...e.ai,
                      folder: snap.prevEmailFolder ?? e.ai.folder,
                      isSpam: snap.prevIsSpam ?? e.ai.isSpam,
                    },
                  }
                : e
            );
          }
          if (snap.taskId && typeof snap.prevTaskDone === "boolean") {
            tasks = tasks.map((t) =>
              t.id === snap.taskId ? { ...t, done: snap.prevTaskDone! } : t
            );
          }
          if (snap.eventId && snap.prevEventStatus) {
            calendarEvents = calendarEvents.map((ev) =>
              ev.id === snap.eventId
                ? { ...ev, status: snap.prevEventStatus! }
                : ev
            );
          }
          if (snap.addedContactId) {
            contacts = contacts.filter((c) => c.id !== snap.addedContactId);
          }
        }

        return {
          ...prev,
          emails,
          tasks,
          calendarEvents,
          contacts,
          auditLog: prev.auditLog.map((a) =>
            a.id === auditId ? { ...a, undone: true } : a
          ),
        };
      });

      pushToast({
        title: "Azione annullata",
        description: entry.description,
        variant: "info",
      });
    },
    [state.auditLog, undoSnapshots, pushToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
    setUndoSnapshots({});
    setSelectedEmailId("e1");
    localStorage.removeItem(STORAGE_KEY);
    pushToast({
      title: "Demo ripristinata",
      description: "Tutti i dati sono tornati allo stato iniziale del dataset.",
      variant: "info",
    });
  }, [pushToast]);

  return (
    <StandByMeContext.Provider
      value={{
        emails: state.emails,
        contacts: state.contacts,
        tasks: state.tasks,
        settings: state.settings,
        calendarEvents: state.calendarEvents,
        auditLog: state.auditLog,
        toasts,
        isChatOpen,
        setIsChatOpen,
        selectedEmailId,
        setSelectedEmailId,
        isHydrated,
        approveReply,
        regenerateReply,
        postponeEmail,
        markNotSpam,
        confirmCalendarEvent,
        discardCalendarEvent,
        toggleTask,
        addSuggestedContact,
        toggleContactTier,
        updateAutonomy,
        updatePrivacy,
        sendSollecito,
        undoAuditEntry,
        dismissToast,
        resetDemo,
      }}
    >
      {children}
    </StandByMeContext.Provider>
  );
}

export function useStandByMe() {
  const ctx = useContext(StandByMeContext);
  if (!ctx) {
    throw new Error("useStandByMe deve essere usato dentro StandByMeProvider");
  }
  return ctx;
}
