import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateLocalChatResponse } from "@/lib/ai-fallback";
import {
  initialContacts,
  initialEmails,
  initialSettings,
  initialTasks,
} from "@/lib/data";
import { generateStructuredJson } from "@/lib/llm";

const chatRequestSchema = z.object({
  message: z.string().min(1),
  emails: z.array(z.any()).optional(),
  tasks: z.array(z.any()).optional(),
  contacts: z.array(z.any()).optional(),
  settings: z.any().optional(),
});

const llmChatOutputSchema = z.object({
  reply: z.string(),
  citedEmailIds: z.array(z.string()).default([]),
  citedTaskIds: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = chatRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Messaggio non valido" },
        { status: 400 }
      );
    }

    const emails = parsed.data.emails ?? initialEmails;
    const tasks = parsed.data.tasks ?? initialTasks;
    const contacts = parsed.data.contacts ?? initialContacts;
    const settings = parsed.data.settings ?? initialSettings;

    const contextSummary = emails.map((e: (typeof initialEmails)[number]) => ({
      id: e.id,
      from: e.from,
      subject: e.subject,
      status: e.status,
      priority: e.ai?.priority,
      summary: e.ai?.summary,
      deadlines: e.ai?.deadlines,
    }));

    const llmResult = await generateStructuredJson(
      `Sei Stand By Me, l'assistente AI personale di Marco Bianchi (CODE PLAY). Rispondi in italiano chiaro e conciso usando SOLO i dati forniti. Restituisci JSON {"reply": string, "citedEmailIds": string[], "citedTaskIds": string[]}.\nOggi: ${settings.demoToday}\nEmail: ${JSON.stringify(contextSummary)}\nTask: ${JSON.stringify(tasks)}\nDomanda utente: ${parsed.data.message}`,
      llmChatOutputSchema
    );

    if (llmResult) {
      return NextResponse.json({
        source: "llm",
        provider: llmResult.provider,
        ...llmResult.data,
      });
    }

    const local = generateLocalChatResponse(
      parsed.data.message,
      emails,
      tasks,
      contacts,
      settings
    );

    return NextResponse.json({
      source: "local_fallback",
      ...local,
    });
  } catch {
    return NextResponse.json(
      { error: "Errore elaborazione chat" },
      { status: 500 }
    );
  }
}
