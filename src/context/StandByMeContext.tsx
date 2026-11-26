"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  buildInitialCalendarEvents,
  initialContacts,
  initialEmails,
  initialSettings,
  initialTasks,
} from "@/lib/data";
import type {
  AutonomySettings,
  CalendarEvent,
  Contact,
  ContactTier,
  Email,
  ReplyTone,
  Settings,
  Task,
  ToastMessage,
} from "@/types";

interface PersistedState {
  emails: Email[];
  contacts: Contact[];
  tasks: Task[];
  settings: Settings;
  calendarEvents: CalendarEvent[];
}

const DEMO_INCOMING_EMAILS: Omit<Email, "id" | "date">[] = [
  {
    fromId: "c2",
    from: "laura.ferrari@acmebank.it",
    to: ["marco.bianchi@codeplay.it"],
    subject: "URGENTE: Firma addendum SLA entro le 17:00",
    body: "Ciao Marco,\nil team legale di Acme Bank ha appena approvato l'addendum SLA per il go-live di venerdì. Ci serve la tua controfirma entro le 17:00 di oggi per sbloccare il rilascio in produzione.\n\nGrazie,\nLaura",
    attachments: [{ name: "Addendum_SLA_AcmeBank_v2.pdf", type: "pdf", sizeKb: 420 }],
    status: "da_gestire",
    ai: {
      category: "cliente",
      folder: "Clienti VIP",
      isSpam: false,
      isNewsletter: false,
      priority: "alta",
      priorityReason: "Cliente VIP + scadenza odierna entro le 17:00",
      flagReason: null,
      summary: "Acme Bank richiede la controfirma dell'addendum SLA entro le 17:00 per sbloccare il rilascio.",
      deadlines: [{ date: "2026-11-26", description: "Controfirma addendum SLA Acme Bank" }],
      taskIds: [],
      suggestedReply:
        "Ciao Laura,\n\nperfetto, verifico subito l'addendum SLA e ti invio il documento controfirmato prima delle 17:00.\n\nUn saluto,\nMarco",
      calendarEvent: null,
      attachmentSummary: "Addendum SLA v2 (420 KB) pronto per firma digitale.",
      suggestedContact: null,
      confidence: 0.96,
    },
  },
  {
    fromId: null,
    from: "davide.moretti@finovate.eu",
    to: ["marco.bianchi@codeplay.it"],
    subject: "Richiesta demo Stand By Me per 40 manager",
    body: "Buongiorno Marco,\nabbiamo visto la vostra piattaforma e vorremmo organizzare una call conoscitiva domani mattina alle 11:00 per valutare un rollout su 40 manager.\n\nA presto,\nDavide Moretti",
    attachments: [],
    status: "da_gestire",
    ai: {
      category: "cliente",
      folder: "Nuovi contatti",
      isSpam: false,
      isNewsletter: false,
      priority: "alta",
      priorityReason: "Nuovo lead enterprise interessato a 40 licenze",
      flagReason: null,
      summary: "Finovate richiede una demo per 40 manager domani alle 11:00.",
      deadlines: [{ date: "2026-11-27", description: "Call demo Finovate" }],
      taskIds: [],
      suggestedReply:
        "Buongiorno Davide,\n\ncon molto piacere! Confermo la disponibilità per domani alle 11:00. Le invio a breve l'invito con il link al meeting.\n\nCordiali saluti,\nMarco Bianchi",
      calendarEvent: {
        title: "Demo Stand By Me · Finovate",
        start: "2026-11-27T11:00:00",
        durationMinutes: 30,
      },
      attachmentSummary: null,
      suggestedContact: {
        name: "Davide Moretti",
        email: "davide.moretti@finovate.eu",
        company: "Finovate",
        type: "cliente",
      },
      confidence: 0.92,
    },
  },
  {
    fromId: "c4",
    from: "elena.marino@novaenergia.it",
    to: ["marco.bianchi@codeplay.it"],
    subject: "Aggiornamento KPI Q4 e materiali workshop",
    body: "Ciao Marco,\nin allegato trovi le slide aggiornate con i KPI Q4 in vista del nostro prossimo workshop operativo.\n\nA presto,\nElena",
    attachments: [{ name: "KPI_Q4_NovaEnergia.pptx", type: "pptx", sizeKb: 1280 }],
    status: "da_gestire",
    ai: {
      category: "cliente",
      folder: "Clienti standard",
      isSpam: false,
      isNewsletter: false,
      priority: "media",
      priorityReason: "Materiale preparatorio cliente",
      flagReason: null,
      summary: "Elena Marino ha condiviso le slide con i KPI Q4 per il workshop.",
      deadlines: [],
      taskIds: [],
      suggestedReply:
        "Ciao Elena,\n\ngrazie mille per le slide! Le esamino prima del workshop e ti aggiorno.\n\nA presto,\nMarco",
      calendarEvent: null,
      attachmentSummary: "Presentazione KPI Q4 Nova Energia (1.28 MB).",
      suggestedContact: null,
      confidence: 0.89,
    },
  },
];

interface StandByMeContextValue {
  emails: Email[];
  contacts: Contact[];
  tasks: Task[];
  settings: Settings;
  calendarEvents: CalendarEvent[];
  toasts: ToastMessage[];
  isChatOpen: boolean;
  setIsChatOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedEmailId: string | null;
  setSelectedEmailId: (id: string | null) => void;
  selectedCalendarDate: string | null;
  setSelectedCalendarDate: (date: string | null) => void;
  isHydrated: boolean;

  approveReply: (emailId: string, replyText: string) => void;
  regenerateReply: (emailId: string, tone: ReplyTone) => void;
  postponeEmail: (emailId: string) => void;
  markNotSpam: (emailId: string) => void;
  moveEmailToFolder: (emailId: string, folder: string) => void;
  simulateIncomingEmail: () => void;

  createFolder: (name: string) => void;
  renameFolder: (oldName: string, newName: string) => void;
  deleteFolder: (name: string) => void;

  confirmCalendarEvent: (eventId: string) => void;
  discardCalendarEvent: (eventId: string) => void;
  addCalendarEvent: (event: Omit<CalendarEvent, "id">) => void;
  deleteCalendarEvent: (eventId: string) => void;

  addTask: (task: Omit<Task, "id">) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;

  addSuggestedContact: (emailId: string) => void;
  toggleContactTier: (contactId: string) => void;
  updateAutonomy: (next: AutonomySettings) => void;
  updatePrivacy: (next: Settings["privacy"]) => void;
  toggleGoogleCalendar: (accountEmail?: string) => void;
  syncGoogleCalendar: () => void;
  sendSollecito: (emailId: string, title: string) => void;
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
  return { emails, contacts, tasks, settings, calendarEvents };
}

export function StandByMeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<PersistedState>(() => createDefaultState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>("e1");
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(
    "2026-11-26"
  );
  const [isHydrated, setIsHydrated] = useState(false);
  const simCounterRef = useRef(0);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsChatOpen(false);
    }

    let cancelled = false;
    fetch("/api/state", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<PersistedState> | null) => {
        if (cancelled || !data) return;
        if (data.emails && data.contacts && data.tasks && data.settings) {
          setState({
            emails: data.emails,
            contacts: data.contacts,
            tasks: data.tasks,
            settings: data.settings,
            calendarEvents:
              data.calendarEvents ??
              buildInitialCalendarEvents(data.emails, data.contacts),
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsHydrated(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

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

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((toastId: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  const approveReply = useCallback(
    (emailId: string, replyText: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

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

      fetch(`/api/drafts/${emailId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "reply", editedText: replyText }),
      }).catch(() => {});

      pushToast({
        title: "Risposta inviata e archiviata",
        description: `"${target.subject}" segnata come gestita.`,
        variant: "success",
      });
    },
    [state.emails, pushToast]
  );

  const regenerateReply = useCallback(
    (emailId: string, tone: ReplyTone) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      const sender = state.contacts.find((c) => c.id === target.fromId);
      const firstName = sender?.name.split(" ")[0] ?? "Gentile cliente";

      const baseBody =
        tone === "formale"
          ? `Gentile ${firstName},\n\nla ringrazio per la comunicazione in merito a "${target.subject}". Confermo la presa in carico da parte del nostro team e provvederò ad aggiornarla puntualmente secondo le tempistiche concordate.\n\nCordiali saluti,\nMarco Bianchi`
          : `Ciao ${firstName},\n\ngrazie mille per il messaggio su "${target.subject}"! Ho già preso in carico la richiesta e ti aggiorno a stretto giro con tutti i dettagli.\n\nA presto,\nMarco`;

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId
            ? { ...e, ai: { ...e.ai, suggestedReply: baseBody } }
            : e
        ),
      }));

      fetch("/api/emails", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: emailId, suggestedReply: baseBody }),
      }).catch(() => {});

      pushToast({
        title: `Bozza rigenerata (${tone})`,
        description: "Il testo è stato adattato al tono selezionato.",
        variant: "info",
      });
    },
    [state.emails, state.contacts, pushToast]
  );

  const postponeEmail = useCallback(
    (emailId: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId ? { ...e, status: "posticipata" } : e
        ),
      }));

      fetch("/api/emails", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: emailId, status: "posticipata" }),
      }).catch(() => {});

      pushToast({
        title: "Email posticipata",
        description: `"${target.subject}" spostata a più tardi.`,
        variant: "info",
      });
    },
    [state.emails, pushToast]
  );

  const markNotSpam = useCallback(
    (emailId: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId
            ? {
                ...e,
                status: "da_gestire",
                ai: { ...e.ai, isSpam: false, folder: "Nuovi contatti" },
              }
            : e
        ),
      }));

      fetch("/api/emails", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: emailId,
          status: "da_gestire",
          isSpam: false,
          folder: "Nuovi contatti",
        }),
      }).catch(() => {});

      pushToast({
        title: "Spostata fuori da Spam",
        description: `"${target.subject}" spostata in Nuovi contatti.`,
        variant: "success",
      });
    },
    [state.emails, pushToast]
  );

  const moveEmailToFolder = useCallback(
    (emailId: string, folder: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        emails: prev.emails.map((e) =>
          e.id === emailId ? { ...e, ai: { ...e.ai, folder } } : e
        ),
      }));

      fetch("/api/emails", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: emailId, folder }),
      }).catch(() => {});

      pushToast({
        title: "Raggruppamento aggiornato",
        description: `Email spostata in "${folder}".`,
        variant: "info",
      });
    },
    [state.emails, pushToast]
  );

  const simulateIncomingEmail = useCallback(() => {
    const idx = simCounterRef.current % DEMO_INCOMING_EMAILS.length;
    simCounterRef.current += 1;
    const template = DEMO_INCOMING_EMAILS[idx];
    const newId = `e-live-${Date.now()}`;
    const folderExists = state.settings.folders.includes(template.ai.folder);
    const assignedFolder = folderExists
      ? template.ai.folder
      : state.settings.folders[0] ?? "Interno";

    const newEmail: Email = {
      ...structuredClone(template),
      id: newId,
      date: new Date().toISOString(),
      ai: {
        ...structuredClone(template.ai),
        folder: assignedFolder,
      },
    };

    setState((prev) => ({
      ...prev,
      emails: [newEmail, ...prev.emails],
    }));
    setSelectedEmailId(newId);

    fetch("/api/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEmail),
    }).catch(() => {});

    pushToast({
      title: "Nuova email ricevuta",
      description: `${newEmail.subject}`,
      variant: newEmail.ai.priority === "alta" ? "info" : "success",
    });
  }, [state.settings.folders, pushToast]);

  const createFolder = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed || state.settings.folders.includes(trimmed)) return;
      const nextFolders = [...state.settings.folders, trimmed];

      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, folders: nextFolders },
      }));

      fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folders: nextFolders }),
      }).catch(() => {});

      pushToast({
        title: "Raggruppamento creato",
        description: `Nuova categoria "${trimmed}" salvata.`,
        variant: "success",
      });
    },
    [state.settings.folders, pushToast]
  );

  const renameFolder = useCallback(
    (oldName: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed || oldName === trimmed || state.settings.folders.includes(trimmed))
        return;

      const nextFolders = state.settings.folders.map((f) =>
        f === oldName ? trimmed : f
      );

      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, folders: nextFolders },
        emails: prev.emails.map((e) =>
          e.ai.folder === oldName
            ? { ...e, ai: { ...e.ai, folder: trimmed } }
            : e
        ),
      }));

      fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folders: nextFolders }),
      }).catch(() => {});

      fetch("/api/emails", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rename_folder",
          oldFolder: oldName,
          newFolder: trimmed,
        }),
      }).catch(() => {});

      pushToast({
        title: "Raggruppamento rinominato",
        description: `"${oldName}" → "${trimmed}".`,
        variant: "info",
      });
    },
    [state.settings.folders, pushToast]
  );

  const deleteFolder = useCallback(
    (name: string) => {
      if (state.settings.folders.length <= 1) return;
      const nextFolders = state.settings.folders.filter((f) => f !== name);
      const fallbackFolder = nextFolders[0];
      const affectedIds = state.emails
        .filter((e) => e.ai.folder === name)
        .map((e) => e.id);

      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, folders: nextFolders },
        emails: prev.emails.map((e) =>
          e.ai.folder === name
            ? { ...e, ai: { ...e.ai, folder: fallbackFolder } }
            : e
        ),
      }));

      fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folders: nextFolders }),
      }).catch(() => {});

      if (affectedIds.length > 0) {
        fetch("/api/emails", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "rename_folder",
            oldFolder: name,
            newFolder: fallbackFolder,
          }),
        }).catch(() => {});
      }

      pushToast({
        title: "Raggruppamento eliminato",
        description: `"${name}" rimosso. Eventuali email spostate in "${fallbackFolder}".`,
        variant: "info",
      });
    },
    [state.settings.folders, state.emails, pushToast]
  );

  const confirmCalendarEvent = useCallback(
    (eventId: string) => {
      const target = state.calendarEvents.find((ev) => ev.id === eventId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.map((ev) =>
          ev.id === eventId ? { ...ev, status: "confirmed" } : ev
        ),
      }));

      fetch("/api/calendar", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: eventId, status: "confirmed" }),
      }).catch(() => {});

      pushToast({
        title: "Meeting confermato in calendario",
        description: `"${target.title}" aggiunto agli impegni confermati.`,
        variant: "success",
      });
    },
    [state.calendarEvents, pushToast]
  );

  const discardCalendarEvent = useCallback(
    (eventId: string) => {
      const target = state.calendarEvents.find((ev) => ev.id === eventId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.map((ev) =>
          ev.id === eventId ? { ...ev, status: "discarded" } : ev
        ),
      }));

      fetch("/api/calendar", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: eventId, status: "discarded" }),
      }).catch(() => {});

      pushToast({
        title: "Bozza invito scartata",
        description: `"${target.title}" rimossa dalle proposte.`,
        variant: "info",
      });
    },
    [state.calendarEvents, pushToast]
  );

  const addCalendarEvent = useCallback(
    (event: Omit<CalendarEvent, "id">) => {
      const newEvent: CalendarEvent = {
        ...event,
        id: `cal-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        calendarEvents: [...prev.calendarEvents, newEvent],
      }));

      fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent),
      }).catch(() => {});

      pushToast({
        title: "Evento aggiunto",
        description: `"${newEvent.title}" salvato in calendario.`,
        variant: "success",
      });
    },
    [pushToast]
  );

  const deleteCalendarEvent = useCallback(
    (eventId: string) => {
      const target = state.calendarEvents.find((ev) => ev.id === eventId);
      setState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.filter((ev) => ev.id !== eventId),
      }));

      fetch(`/api/calendar?id=${encodeURIComponent(eventId)}`, {
        method: "DELETE",
      }).catch(() => {});

      if (target) {
        pushToast({
          title: "Evento eliminato",
          description: `"${target.title}" rimosso dal calendario.`,
          variant: "info",
        });
      }
    },
    [state.calendarEvents, pushToast]
  );

  const addTask = useCallback(
    (task: Omit<Task, "id">) => {
      const newTask: Task = {
        ...task,
        id: `t-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));

      fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      }).catch(() => {});

      pushToast({
        title: "Task aggiunto",
        description: `"${newTask.title}" salvato.`,
        variant: "success",
      });
    },
    [pushToast]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const nextDone = !target.done;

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

      pushToast({
        title: nextDone ? "Task completato" : "Task riaperto",
        description: target.title,
        variant: "success",
      });
    },
    [state.tasks, pushToast]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      const target = state.tasks.find((t) => t.id === taskId);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));

      fetch(`/api/tasks?id=${encodeURIComponent(taskId)}`, {
        method: "DELETE",
      }).catch(() => {});

      if (target) {
        pushToast({
          title: "Task eliminato",
          description: target.title,
          variant: "info",
        });
      }
    },
    [state.tasks, pushToast]
  );

  const addSuggestedContact = useCallback(
    (emailId: string) => {
      const target = state.emails.find((e) => e.id === emailId);
      const suggested = target?.ai.suggestedContact;
      if (!target || !suggested) return;

      const newContactId = `c-${Date.now()}`;
      const newContact: Contact = {
        id: newContactId,
        name: suggested.name,
        email: suggested.email,
        type: suggested.type,
        company: suggested.company,
        tier: "standard",
      };

      setState((prev) => ({
        ...prev,
        contacts: [...prev.contacts, newContact],
        emails: prev.emails.map((e) =>
          e.id === emailId
            ? {
                ...e,
                fromId: newContactId,
                ai: { ...e.ai, suggestedContact: null },
              }
            : e
        ),
      }));

      fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newContact),
      }).catch(() => {});

      pushToast({
        title: "Contatto salvato in rubrica",
        description: `${suggested.name} (${suggested.company}) aggiunto.`,
        variant: "success",
      });
    },
    [state.emails, pushToast]
  );

  const toggleContactTier = useCallback(
    (contactId: string) => {
      const target = state.contacts.find((c) => c.id === contactId);
      if (!target) return;
      const nextTier: ContactTier = target.tier === "vip" ? "standard" : "vip";

      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) =>
          c.id === contactId ? { ...c, tier: nextTier } : c
        ),
      }));

      fetch("/api/contacts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: contactId, tier: nextTier }),
      }).catch(() => {});

      pushToast({
        title: `${target.name} impostato come ${nextTier.toUpperCase()}`,
        variant: "info",
      });
    },
    [state.contacts, pushToast]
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

      pushToast({
        title: "Livelli di autonomia aggiornati",
        variant: "success",
      });
    },
    [pushToast]
  );

  const updatePrivacy = useCallback((next: Settings["privacy"]) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, privacy: next },
    }));

    fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ privacy: next }),
    }).catch(() => {});
  }, []);

  const toggleGoogleCalendar = useCallback(
    (accountEmail?: string) => {
      const isConnected = Boolean(state.settings.googleCalendar?.connected);
      const nextGoogle = isConnected
        ? { connected: false, accountEmail: null, lastSyncedAt: null }
        : {
            connected: true,
            accountEmail: accountEmail ?? "marco.bianchi@codeplay.it",
            lastSyncedAt: new Date().toISOString(),
          };

      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, googleCalendar: nextGoogle },
      }));

      fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ googleCalendar: nextGoogle }),
      }).catch(() => {});

      pushToast({
        title: nextGoogle.connected
          ? "Google Calendar collegato"
          : "Google Calendar scollegato",
        description: nextGoogle.connected
          ? `Account ${nextGoogle.accountEmail} sincronizzato.`
          : "Sincronizzazione esterna disattivata.",
        variant: nextGoogle.connected ? "success" : "info",
      });
    },
    [state.settings.googleCalendar?.connected, pushToast]
  );

  const syncGoogleCalendar = useCallback(() => {
    const current = state.settings.googleCalendar;
    if (!current?.connected) return;
    const nextGoogle = { ...current, lastSyncedAt: new Date().toISOString() };

    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, googleCalendar: nextGoogle },
    }));

    fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ googleCalendar: nextGoogle }),
    }).catch(() => {});

    pushToast({
      title: "Calendario sincronizzato",
      description: "Eventi aggiornati con Google Calendar.",
      variant: "success",
    });
  }, [state.settings.googleCalendar, pushToast]);

  const sendSollecito = useCallback(
    (emailId: string, title: string) => {
      pushToast({
        title: "Sollecito preparato e inviato",
        description: `Promemoria inviato per "${title}".`,
        variant: "success",
      });
      void emailId;
    },
    [pushToast]
  );

  const resetDemo = useCallback(() => {
    fetch("/api/state", { method: "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.emails) {
          setState({
            emails: data.emails,
            contacts: data.contacts,
            tasks: data.tasks,
            settings: data.settings,
            calendarEvents: data.calendarEvents,
          });
        } else {
          setState(createDefaultState());
        }
      })
      .catch(() => setState(createDefaultState()));

    setSelectedEmailId("e1");
    setSelectedCalendarDate("2026-11-26");
    pushToast({
      title: "Dati demo ripristinati",
      description: "I file JSON locali sono stati riportati allo stato iniziale.",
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
        toasts,
        isChatOpen,
        setIsChatOpen,
        selectedEmailId,
        setSelectedEmailId,
        selectedCalendarDate,
        setSelectedCalendarDate,
        isHydrated,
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
        discardCalendarEvent,
        addCalendarEvent,
        deleteCalendarEvent,
        addTask,
        toggleTask,
        deleteTask,
        addSuggestedContact,
        toggleContactTier,
        updateAutonomy,
        updatePrivacy,
        toggleGoogleCalendar,
        syncGoogleCalendar,
        sendSollecito,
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
    throw new Error("useStandByMe must be used inside StandByMeProvider");
  }
  return ctx;
}
