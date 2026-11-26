"use client";

import React from "react";
import {
  Crown,
  Database,
  Lock,
  ShieldCheck,
  Sliders,
  Sparkles,
  Users,
} from "lucide-react";
import { useStandByMe } from "@/context/StandByMeContext";
import type { AutonomySettings } from "@/types";

const AUTONOMY_ROWS: {
  key: keyof Omit<AutonomySettings, "minConfidenceForAutoAction">;
  label: string;
  description: string;
}[] = [
  {
    key: "autoArchiveNewsletter",
    label: "Archiviazione automatica Newsletter",
    description:
      "Sposta le newsletter nel Digest serale senza interrompere il Briefing.",
  },
  {
    key: "autoMoveSpam",
    label: "Spostamento automatico Spam e Phishing",
    description:
      "Isola i domini bloccati e i tentativi di phishing nella cartella Spam.",
  },
  {
    key: "autoCreateTasks",
    label: "Estrazione automatica Task",
    description:
      "Converte le richieste operative nei thread in checklist con owner e scadenza.",
  },
  {
    key: "autoSendReply",
    label: "Invio diretto risposte AI",
    description:
      "Se disattivato (consigliato), prepara sempre la bozza e chiede conferma.",
  },
  {
    key: "autoAddCalendar",
    label: "Conferma automatica inviti calendario",
    description:
      "Se disattivato, gli inviti restano in stato bozza tratteggiata fino a tua approvazione.",
  },
  {
    key: "autoAddContact",
    label: "Aggiunta automatica nuovi contatti",
    description:
      "Se disattivato, mostra un banner di conferma per i mittenti sconosciuti.",
  },
];

export default function ImpostazioniPage() {
  const {
    settings,
    contacts,
    updateAutonomy,
    updatePrivacy,
    toggleContactTier,
  } = useStandByMe();

  const { autonomy, privacy } = settings;
  const thresholdPct = Math.round(autonomy.minConfidenceForAutoAction * 100);

  const toggleAutonomyKey = (
    key: keyof Omit<AutonomySettings, "minConfidenceForAutoAction">
  ) => {
    updateAutonomy({
      ...autonomy,
      [key]: !autonomy[key],
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[28px] font-semibold leading-[36px] text-[#0F172A]">
          Impostazioni, Autonomia e Privacy
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Controlla cosa l&apos;agente può fare in autonomia, gestisci i contatti
          VIP e verifica la protezione dei dati
        </p>
      </div>

      {/* 1. Limiti di Autonomia */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
        <div className="flex items-center gap-2.5">
          <Sliders className="h-5 w-5 text-[#4F46E5]" />
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Limiti di Autonomia dell&apos;Agente
          </h2>
        </div>

        <div className="mt-5 divide-y divide-[#E2E8F0]">
          {AUTONOMY_ROWS.map((row) => {
            const enabled = autonomy[row.key];
            return (
              <div
                key={row.key}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">
                    {row.label}
                  </p>
                  <p className="text-xs text-[#64748B]">{row.description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => toggleAutonomyKey(row.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    enabled ? "bg-[#4F46E5]" : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                      enabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Confidence Threshold Slider */}
        <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="confidence-slider"
              className="text-sm font-semibold text-[#0F172A]"
            >
              Soglia minima di confidenza per azioni autonome
            </label>
            <span className="font-mono-tech rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-[#4F46E5]">
              {thresholdPct}%
            </span>
          </div>
          <input
            id="confidence-slider"
            type="range"
            min={50}
            max={99}
            value={thresholdPct}
            onChange={(e) =>
              updateAutonomy({
                ...autonomy,
                minConfidenceForAutoAction: Number(e.target.value) / 100,
              })
            }
            className="mt-3 w-full accent-[#4F46E5]"
          />
          <div className="mt-3 rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs text-[#0F172A]">
            <span className="font-semibold text-[#14B8A6]">
              ✦ Anteprima comportamento:{" "}
            </span>
            {autonomy.autoSendReply
              ? `Con confidenza ≥ ${thresholdPct}%, l'agente invia direttamente le risposte approvate e registra l'azione nel Registro Attività.`
              : `In caso di dubbio o sotto il ${thresholdPct}% (e per tutte le risposte esterne), l'agente prepara la bozza e chiede sempre la tua conferma.`}
          </div>
        </div>
      </section>

      {/* 2. Gestione Contatti & VIP */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 text-[#4F46E5]" />
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Rubrica Contatti e Lista VIP
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#64748B]">
          I contatti contrassegnati come VIP ricevono automaticamente priorità
          alta nel Daily Briefing.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-2.5 pr-4">Nome</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Tipo / Azienda</th>
                <th className="py-2.5 text-right">Tier VIP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {contacts.map((c) => {
                const isVip = c.tier === "vip";
                return (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-medium text-[#0F172A]">
                      {c.name}
                    </td>
                    <td className="font-mono-tech py-3 pr-4 text-xs text-[#64748B]">
                      {c.email}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#64748B]">
                      <span className="capitalize">{c.type}</span>
                      {c.company ? ` · ${c.company}` : ""}
                      {c.role ? ` · ${c.role}` : ""}
                    </td>
                    <td className="py-3 text-right">
                      {c.type === "interno" ? (
                        <span className="text-xs text-[#64748B]">Team</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleContactTier(c.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                            isVip
                              ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                              : "bg-slate-100 text-[#64748B] hover:bg-slate-200"
                          }`}
                        >
                          <Crown className="h-3 w-3" />
                          {isVip ? "VIP" : "Standard"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Trasparenza e Privacy */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-[#14B8A6]" />
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Trasparenza, Sicurezza e Privacy (GDPR)
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5]">
            <Sparkles className="h-3.5 w-3.5" /> Modalità Demo · Dati Simulati
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
              <Database className="h-4 w-4 text-[#4F46E5]" /> Data Residency
            </div>
            <p className="font-mono-tech mt-1 text-base font-bold text-[#0F172A]">
              {privacy.dataRegion} (Milano, UE)
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
              <ShieldCheck className="h-4 w-4 text-[#16A34A]" /> Retention log
            </div>
            <p className="font-mono-tech mt-1 text-base font-bold text-[#0F172A]">
              {privacy.retentionDays} giorni
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-[#E2E8F0]">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-[#0F172A]">
                Mascheramento dati personali (PII)
              </p>
              <p className="text-xs text-[#64748B]">
                Anonimizza IBAN, codici fiscali e recapiti prima dell&apos;invio
                al modello AI.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={privacy.maskPersonalData}
              onClick={() =>
                updatePrivacy({
                  ...privacy,
                  maskPersonalData: !privacy.maskPersonalData,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                privacy.maskPersonalData ? "bg-[#14B8A6]" : "bg-slate-200"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  privacy.maskPersonalData ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-[#0F172A]">
                Analisi AI sugli allegati
              </p>
              <p className="text-xs text-[#64748B]">
                Consente all&apos;assistente di estrarre il riassunto dei PDF e
                documenti allegati.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={privacy.sendAttachmentsToAI}
              onClick={() =>
                updatePrivacy({
                  ...privacy,
                  sendAttachmentsToAI: !privacy.sendAttachmentsToAI,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                privacy.sendAttachmentsToAI ? "bg-[#14B8A6]" : "bg-slate-200"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  privacy.sendAttachmentsToAI
                    ? "translate-x-5"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
