import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { initialEmails } from "@/lib/data";

const analyzeRequestSchema = z.object({
  emailId: z.string().optional(),
  subject: z.string().optional(),
  body: z.string().optional(),
  from: z.string().optional(),
});

const aiAnalysisOutputSchema = z.object({
  category: z.enum([
    "cliente",
    "fornitore",
    "interno",
    "newsletter",
    "spam",
    "phishing",
  ]),
  folder: z.string(),
  isSpam: z.boolean(),
  isNewsletter: z.boolean(),
  priority: z.enum(["alta", "media", "bassa"]),
  priorityReason: z.string(),
  flagReason: z.string().nullable(),
  summary: z.string(),
  deadlines: z.array(
    z.object({ date: z.string(), description: z.string() })
  ),
  taskIds: z.array(z.string()),
  suggestedReply: z.string().nullable(),
  calendarEvent: z
    .object({
      title: z.string(),
      start: z.string(),
      durationMinutes: z.number(),
    })
    .nullable(),
  attachmentSummary: z.string().nullable(),
  suggestedContact: z
    .object({
      name: z.string(),
      email: z.string(),
      company: z.string(),
      type: z.enum(["cliente", "fornitore", "interno"]),
    })
    .nullable(),
  confidence: z.number().min(0).max(1),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = analyzeRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Input non valido", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { emailId, subject, body, from } = parsed.data;
    const precomputed = emailId
      ? initialEmails.find((e) => e.id === emailId)
      : undefined;

    const apiKey = process.env.LLM_API_KEY;
    if (apiKey && (subject || precomputed?.subject)) {
      try {
        const promptSubject = subject ?? precomputed?.subject ?? "";
        const promptBody = body ?? precomputed?.body ?? "";
        const promptFrom = from ?? precomputed?.from ?? "";

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Analizza questa email aziendale per il manager Marco Bianchi (CODE PLAY) e rispondi SOLO con JSON valido conforme allo schema AI.\nDa: ${promptFrom}\nOggetto: ${promptSubject}\nTesto: ${promptBody}`,
                    },
                  ],
                },
              ],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            const validated = aiAnalysisOutputSchema.safeParse(JSON.parse(text));
            if (validated.success) {
              return NextResponse.json({
                source: "llm",
                ai: validated.data,
              });
            }
          }
        }
      } catch {
        // Fallback silenzioso sul dataset pre-calcolato
      }
    }

    if (precomputed) {
      return NextResponse.json({
        source: "precomputed_fallback",
        ai: precomputed.ai,
      });
    }

    return NextResponse.json({
      source: "heuristic_fallback",
      ai: {
        category: "cliente",
        folder: "Clienti",
        isSpam: false,
        isNewsletter: false,
        priority: "media",
        priorityReason: "Analisi locale di fallback",
        flagReason: null,
        summary: subject ?? "Email ricevuta",
        deadlines: [],
        taskIds: [],
        suggestedReply:
          "Buongiorno, grazie per il messaggio. Le risponderò appena possibile. Cordiali saluti, Marco Bianchi",
        calendarEvent: null,
        attachmentSummary: null,
        suggestedContact: null,
        confidence: 0.85,
      },
    });
  } catch {
    return NextResponse.json({ error: "Errore analisi" }, { status: 500 });
  }
}
