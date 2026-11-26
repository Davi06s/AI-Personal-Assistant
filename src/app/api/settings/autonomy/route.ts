import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { initialSettings } from "@/lib/data";

const autonomySchema = z.object({
  autoArchiveNewsletter: z.boolean(),
  autoMoveSpam: z.boolean(),
  autoCreateTasks: z.boolean(),
  autoSendReply: z.boolean(),
  autoAddCalendar: z.boolean(),
  autoAddContact: z.boolean(),
  minConfidenceForAutoAction: z.number().min(0.5).max(1),
});

export async function GET() {
  return NextResponse.json({ settings: initialSettings });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = autonomySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parametri di autonomia non validi", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json({
      autonomy: parsed.data,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Errore interno" }, { status: 500 });
  }
}
