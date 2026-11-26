"use client";

import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Newspaper,
  ShieldAlert,
} from "lucide-react";
import type { EmailAI, EmailStatus } from "@/types";

interface PriorityBadgeProps {
  priority: EmailAI["priority"];
  isNewsletter?: boolean;
  isSpam?: boolean;
  category?: EmailAI["category"];
  status?: EmailStatus;
}

export function PriorityBadge({
  priority,
  isNewsletter,
  isSpam,
  category,
  status,
}: PriorityBadgeProps) {
  if (status === "gestita") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-[#16A34A] ring-1 ring-inset ring-green-600/20">
        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        Gestita
      </span>
    );
  }

  if (status === "posticipata") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#64748B] ring-1 ring-inset ring-slate-300">
        <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
        Posticipata
      </span>
    );
  }

  if (isSpam || category === "phishing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#64748B] ring-1 ring-inset ring-slate-300">
        <ShieldAlert className="h-3.5 w-3.5 text-[#94A3B8]" strokeWidth={1.75} />
        {category === "phishing" ? "Phishing" : "Spam"}
      </span>
    );
  }

  if (isNewsletter) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-[#7C3AED] ring-1 ring-inset ring-violet-600/20">
        <Newspaper className="h-3.5 w-3.5" strokeWidth={1.75} />
        Newsletter
      </span>
    );
  }

  if (priority === "alta") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-[#DC2626] ring-1 ring-inset ring-red-600/20">
        <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
        Alta priorità
      </span>
    );
  }

  if (priority === "media") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-[#2563EB] ring-1 ring-inset ring-blue-600/20">
        <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
        Media
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#64748B] ring-1 ring-inset ring-slate-300">
      <Info className="h-3.5 w-3.5" strokeWidth={1.75} />
      Bassa
    </span>
  );
}
