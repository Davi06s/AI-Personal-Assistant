import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readJsonFile, writeJsonFile } from "@/lib/db";
import type { Email } from "@/types";

const patchEmailSchema = z.object({
  id: z.string(),
  status: z.enum(["da_gestire", "gestita", "archiviata", "posticipata"]).optional(),
  folder: z.string().min(1).optional(),
  isSpam: z.boolean().optional(),
  suggestedReply: z.string().nullable().optional(),
});

const renameFolderSchema = z.object({
  action: z.literal("rename_folder"),
  oldFolder: z.string().min(1),
  newFolder: z.string().min(1),
});

export async function GET() {
  const emails = await readJsonFile<Email[]>("emails.json");
  return NextResponse.json({ emails, total: emails.length });
}

export async function POST(req: NextRequest) {
  try {
    const email = (await req.json()) as Email;
    if (!email?.id || !email?.subject) {
      return NextResponse.json({ error: "Email non valida" }, { status: 400 });
    }
    const emails = await readJsonFile<Email[]>("emails.json");
    const updated = [email, ...emails.filter((e) => e.id !== email.id)];
    await writeJsonFile("emails.json", updated);
    return NextResponse.json({ email, total: updated.length }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Errore salvataggio email" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const raw = await req.json();

    const renameParsed = renameFolderSchema.safeParse(raw);
    if (renameParsed.success) {
      const emails = await readJsonFile<Email[]>("emails.json");
      const updated = emails.map((e) =>
        e.ai.folder === renameParsed.data.oldFolder
          ? { ...e, ai: { ...e.ai, folder: renameParsed.data.newFolder } }
          : e
      );
      await writeJsonFile("emails.json", updated);
      return NextResponse.json({ updated: true });
    }

    const parsed = patchEmailSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload non valido", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const emails = await readJsonFile<Email[]>("emails.json");
    const target = emails.find((e) => e.id === parsed.data.id);
    if (!target) {
      return NextResponse.json({ error: "Email non trovata" }, { status: 404 });
    }

    const updatedEmail: Email = {
      ...target,
      status: parsed.data.status ?? target.status,
      ai: {
        ...target.ai,
        folder: parsed.data.folder ?? target.ai.folder,
        isSpam: parsed.data.isSpam ?? target.ai.isSpam,
        suggestedReply:
          parsed.data.suggestedReply !== undefined
            ? parsed.data.suggestedReply
            : target.ai.suggestedReply,
      },
    };

    const next = emails.map((e) => (e.id === updatedEmail.id ? updatedEmail : e));
    await writeJsonFile("emails.json", next);
    return NextResponse.json({ email: updatedEmail });
  } catch {
    return NextResponse.json({ error: "Errore aggiornamento email" }, { status: 500 });
  }
}
