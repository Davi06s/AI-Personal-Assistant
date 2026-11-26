"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  CheckSquare,
  History,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useStandByMe } from "@/context/StandByMeContext";

const NAV_ITEMS = [
  { href: "/", label: "Daily Briefing", shortLabel: "Briefing", icon: LayoutDashboard },
  { href: "/posta", label: "Posta", shortLabel: "Posta", icon: Inbox },
  { href: "/task", label: "Task e Checklist", shortLabel: "Task", icon: CheckSquare },
  { href: "/calendario", label: "Calendario", shortLabel: "Calendario", icon: Calendar },
  { href: "/registro", label: "Registro Attività", shortLabel: "Registro", icon: History },
  { href: "/impostazioni", label: "Impostazioni", shortLabel: "Impostazioni", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const {
    emails,
    tasks,
    calendarEvents,
    settings,
    setIsChatOpen,
    resetDemo,
  } = useStandByMe();

  const urgentPending = emails.filter(
    (e) => e.ai.priority === "alta" && e.status === "da_gestire"
  ).length;
  const openTasks = tasks.filter((t) => !t.done).length;
  const draftMeetings = calendarEvents.filter((ev) => ev.status === "draft").length;

  const isExtendedAutonomy =
    settings.autonomy.autoSendReply || settings.autonomy.autoAddCalendar;

  const getBadge = (href: string) => {
    if (href === "/posta" && urgentPending > 0) return urgentPending;
    if (href === "/task" && openTasks > 0) return openTasks;
    if (href === "/calendario" && draftMeetings > 0) return draftMeetings;
    return null;
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#E2E8F0] lg:bg-white">
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
              <Play className="h-4 w-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1 text-xs font-bold tracking-wider text-[#4F46E5]">
                CODE PLAY
              </div>
              <div className="text-sm font-semibold leading-tight text-[#0F172A]">
                Stand By Me
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Navigazione principale">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            const badge = getBadge(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-50 text-[#4F46E5]"
                    : "text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                  {item.label}
                </span>
                {badge !== null && (
                  <span
                    className={`font-mono-tech rounded-full px-2 py-0.5 text-xs font-semibold ${
                      active
                        ? "bg-[#4F46E5] text-white"
                        : "bg-slate-100 text-[#0F172A]"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-[#E2E8F0] p-4">
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="flex w-full items-center justify-between rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2.5 text-sm font-medium text-[#0F172A] transition hover:bg-teal-100/70"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#14B8A6]" strokeWidth={1.75} />
              Assistente AI
            </span>
            <kbd className="font-mono-tech rounded border border-teal-200 bg-white px-1.5 py-0.5 text-[11px] text-[#64748B]">
              /
            </kbd>
          </button>

          <Link
            href="/impostazioni"
            className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs transition hover:bg-slate-100"
          >
            <span className="flex items-center gap-2 font-medium text-[#0F172A]">
              <ShieldCheck
                className={`h-4 w-4 ${
                  isExtendedAutonomy ? "text-amber-500" : "text-[#14B8A6]"
                }`}
                strokeWidth={1.75}
              />
              Autonomia
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-medium ${
                isExtendedAutonomy
                  ? "bg-amber-100 text-amber-800"
                  : "bg-teal-100 text-teal-800"
              }`}
            >
              {isExtendedAutonomy ? "Estesa" : "Conferma"}
            </span>
          </Link>

          <button
            type="button"
            onClick={resetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#64748B] transition hover:bg-slate-50 hover:text-[#0F172A]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Reset Demo
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navigazione mobile"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#E2E8F0] bg-white px-2 py-1.5 lg:hidden"
      >
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-[56px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
                active ? "text-[#4F46E5]" : "text-[#64748B]"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.5} />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          className="flex min-w-[56px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium text-[#14B8A6]"
        >
          <MessageSquare className="h-5 w-5" strokeWidth={1.5} />
          <span>Chat ✦</span>
        </button>
      </nav>
    </>
  );
}
