import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { initialEmails } from "@/lib/data";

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

    const email = initialEmails.find((e) => e.id === id);
    if (!email) {
      return NextResponse.json({ error: "Email non trovata" }, { status: 404 });
    }

    return NextResponse.json({
      approved: true,
      emailId: id,
      type: parsed.data.type,
      finalText: parsed.data.editedText ?? email.ai.suggestedReply,
      status: "gestita",
      auditRecordedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Errore interno" }, { status: 500 });
  }
}
