import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readJsonFile, writeJsonFile } from "@/lib/db";
import type { Email } from "@/types";

const approveSchema = z.object({
  type: z.enum(["reply", "calendar"]),
  editedText: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = approveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Richiesta non valida", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const emails = await readJsonFile<Email[]>("emails.json");
    const email = emails.find((e) => e.id === id);
    if (!email) {
      return NextResponse.json({ error: "Email non trovata" }, { status: 404 });
    }

    const finalText = parsed.data.editedText ?? email.ai.suggestedReply;
    if (parsed.data.type === "reply") {
      const nextEmails = emails.map((e) =>
        e.id === id
          ? {
              ...e,
              status: "gestita" as const,
              ai: { ...e.ai, suggestedReply: finalText },
            }
          : e
      );
      await writeJsonFile("emails.json", nextEmails);
    }

    return NextResponse.json({
      approved: true,
      emailId: id,
      type: parsed.data.type,
      finalText,
      status: "gestita",
    });
  } catch {
    return NextResponse.json({ error: "Errore interno" }, { status: 500 });
  }
}
