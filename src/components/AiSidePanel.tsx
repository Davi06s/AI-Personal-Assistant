"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckSquare,
  Loader2,
  Mail,
  PanelRightClose,
  PanelRightOpen,
  Send,
  Sparkles,
} from "lucide-react";
import { useStandByMe } from "@/context/StandByMeContext";
import type { ChatMessage } from "@/types";

function getScreenContextMeta(
  pathname: string,
  selectedEmailSubject?: string,
  selectedCalendarDate?: string | null
) {
  if (pathname === "/posta") {
    return {
      screenName: "Posta",
      contextLabel: selectedEmailSubject
        ? `Posta · "${selectedEmailSubject.slice(0, 28)}${selectedEmailSubject.length > 28 ? "…" : ""}"`
        : "Posta",
      prompts: [
        "Riassumi questa email e le azioni richieste",
        "Cosa è urgente nella casella oggi?",
        "Prepara una risposta sintetica",
      ],
    };
  }
  if (pathname === "/calendario") {
    return {
      screenName: "Calendario",
      contextLabel: selectedCalendarDate
        ? `Calendario · ${selectedCalendarDate}`
        : "Calendario",
      prompts: [
        "Quali meeting devo ancora confermare?",
        "Ho slot liberi questa settimana?",
        "Quali scadenze coincidono con oggi?",
      ],
    };
  }
  if (pathname === "/task") {
    return {
      screenName: "Task e Checklist",
      contextLabel: "Task e Checklist",
      prompts: [
        "Quali scadenze sono già passate?",
        "Quali task hanno priorità alta?",
        "Riassumi i task di Marco Bianchi",
      ],
    };
  }
  if (pathname === "/impostazioni") {
    return {
      screenName: "Impostazioni",
      contextLabel: "Impostazioni",
      prompts: [
        "Qual è il livello di autonomia attuale?",
        "Quali contatti sono impostati come VIP?",
      ],
    };
  }
  return {
    screenName: "Daily Briefing",
    contextLabel: "Daily Briefing",
    prompts: [
      "Cosa è urgente oggi?",
      "Riassumi la situazione con Acme Bank",
      "Quali scadenze sono già passate?",
      "Quali meeting devo confermare?",
    ],
  };
}

export function AiSidePanel() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    isChatOpen,
    setIsChatOpen,
    emails,
    tasks,
    contacts,
    settings,
    selectedEmailId,
    setSelectedEmailId,
    selectedCalendarDate,
  } = useStandByMe();

  const selectedEmail = useMemo(
    () => emails.find((e) => e.id === selectedEmailId) ?? null,
    [emails, selectedEmailId]
  );

  const contextMeta = useMemo(
    () =>
      getScreenContextMeta(
        pathname,
        selectedEmail?.subject,
        selectedCalendarDate
      ),
    [pathname, selectedEmail?.subject, selectedCalendarDate]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ciao Marco, sono pronto ad aiutarti. Il pannello segue la schermata attiva per darti risposte rapide su email, scadenze e calendario.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isChatOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isChatOpen]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          emails,
          tasks,
          contacts,
          settings,
          activeContext: {
            route: pathname,
            screenName: contextMeta.screenName,
            selectedEmailId,
            selectedDate: selectedCalendarDate,
          },
        }),
      });
      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          data.reply ??
          "Non sono riuscito a elaborare la richiesta. Riprova tra poco.",
        timestamp: new Date().toISOString(),
        citedEmailIds: data.citedEmailIds ?? [],
        citedTaskIds: data.citedTaskIds ?? [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "Si è verificato un errore temporaneo di connessione.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isChatOpen) {
    return (
      <div className="hidden lg:flex lg:w-12 lg:shrink-0 lg:flex-col lg:items-center lg:border-l lg:border-[#E2E8F0] lg:bg-white lg:py-4">
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          title="Espandi Assistente AI (/)"
          aria-label="Espandi Assistente AI"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#4F46E5] transition hover:bg-indigo-50"
        >
          <PanelRightOpen className="h-4 w-4" />
        </button>
        <div className="mt-4 flex flex-col items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#14B8A6]" />
          <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-medium tracking-wide text-[#64748B]">
            Assistente AI
          </span>
        </div>
      </div>
    );
  }

  const panelBody = (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#14B8A6]">
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-[#0F172A]">
              Assistente AI
            </h2>
            <p className="truncate text-[11px] font-medium text-[#4F46E5]">
              Contesto: {contextMeta.contextLabel}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsChatOpen(false)}
          title="Comprimi pannello (/)"
          aria-label="Comprimi pannello AI"
          className="rounded-lg p-1.5 text-[#64748B] transition hover:bg-slate-100 hover:text-[#0F172A]"
        >
          <PanelRightClose className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                msg.role === "user"
                  ? "bg-[#4F46E5] text-white"
                  : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
              }`}
            >
              {msg.content}
            </div>

            {msg.role === "assistant" &&
              ((msg.citedEmailIds && msg.citedEmailIds.length > 0) ||
                (msg.citedTaskIds && msg.citedTaskIds.length > 0)) && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {msg.citedEmailIds?.map((eid) => {
                    const em = emails.find((e) => e.id === eid);
                    if (!em) return null;
                    return (
                      <button
                        key={eid}
                        type="button"
                        onClick={() => {
                          setSelectedEmailId(eid);
                          router.push("/posta");
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-[#4F46E5] hover:bg-indigo-100"
                      >
                        <Mail className="h-3 w-3" />
                        {em.subject.slice(0, 22)}…
                      </button>
                    );
                  })}
                  {msg.citedTaskIds?.map((tid) => {
                    const tk = tasks.find((t) => t.id === tid);
                    if (!tk) return null;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => router.push("/task")}
                        className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800 hover:bg-teal-100"
                      >
                        <CheckSquare className="h-3 w-3" />
                        {tk.title.slice(0, 22)}…
                      </button>
                    );
                  })}
                </div>
              )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#14B8A6]" />
            Elaborazione risposta...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Contextual Quick Prompts */}
      <div className="border-t border-[#E2E8F0] px-3.5 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          {contextMeta.prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#0F172A] transition hover:border-[#4F46E5] hover:bg-indigo-50 hover:text-[#4F46E5]"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-[#E2E8F0] p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Chiedi su ${contextMeta.screenName}...`}
          className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#4F46E5] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Invia messaggio"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-white transition hover:bg-[#3730A3] disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );

  return (
    <>
      {/* Desktop persistent side panel */}
      <aside
        aria-label="Assistente AI contestuale"
        className="hidden lg:flex lg:h-screen lg:w-88 lg:shrink-0 lg:flex-col lg:border-l lg:border-[#E2E8F0] xl:w-96"
      >
        {panelBody}
      </aside>

      {/* Mobile/tablet slide-over */}
      <div
        className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
        onClick={() => setIsChatOpen(false)}
      >
        <div
          className="h-full w-full max-w-sm border-l border-[#E2E8F0] bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label="Assistente AI contestuale"
        >
          {panelBody}
        </div>
      </div>
    </>
  );
}
