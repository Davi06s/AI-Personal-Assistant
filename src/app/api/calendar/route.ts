import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readJsonFile, writeJsonFile } from "@/lib/db";
import type { CalendarEvent } from "@/types";

const createEventSchema = z.object({
  id: z.string().optional(),
  emailId: z.string().optional(),
  title: z.string().min(1),
  start: z.string().min(1),
  durationMinutes: z.number().int().min(5).max(480).default(30),
  participants: z.array(z.string()).default(["Marco Bianchi"]),
  status: z.enum(["confirmed", "draft", "discarded"]).default("confirmed"),
  location: z.string().optional(),
});

const patchEventSchema = z.object({
  id: z.string(),
  status: z.enum(["confirmed", "draft", "discarded"]).optional(),
  title: z.string().min(1).optional(),
  start: z.string().optional(),
  durationMinutes: z.number().int().min(5).max(480).optional(),
  location: z.string().optional(),
});

export async function GET() {
  const calendarEvents = await readJsonFile<CalendarEvent[]>("calendar.json");
  return NextResponse.json({ calendarEvents });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Evento non valido", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const events = await readJsonFile<CalendarEvent[]>("calendar.json");
    const newEvent: CalendarEvent = {
      id: parsed.data.id ?? `cal-${Date.now()}`,
      emailId: parsed.data.emailId,
      title: parsed.data.title.trim(),
      start: parsed.data.start,
      durationMinutes: parsed.data.durationMinutes,
      participants: parsed.data.participants,
      status: parsed.data.status,
      location: parsed.data.location?.trim() || "Da definire",
    };

    await writeJsonFile("calendar.json", [...events, newEvent]);
    return NextResponse.json({ event: newEvent }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Errore creazione evento" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload non valido", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const events = await readJsonFile<CalendarEvent[]>("calendar.json");
    const target = events.find((ev) => ev.id === parsed.data.id);
    if (!target) {
      return NextResponse.json({ error: "Evento non trovato" }, { status: 404 });
    }

    const updatedEvent: CalendarEvent = {
      ...target,
      status: parsed.data.status ?? target.status,
      title: parsed.data.title ?? target.title,
      start: parsed.data.start ?? target.start,
      durationMinutes: parsed.data.durationMinutes ?? target.durationMinutes,
      location: parsed.data.location ?? target.location,
    };

    await writeJsonFile(
      "calendar.json",
      events.map((ev) => (ev.id === updatedEvent.id ? updatedEvent : ev))
    );
    return NextResponse.json({ event: updatedEvent });
  } catch {
    return NextResponse.json({ error: "Errore aggiornamento evento" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID evento mancante" }, { status: 400 });
    }

    const events = await readJsonFile<CalendarEvent[]>("calendar.json");
    const next = events.filter((ev) => ev.id !== id);
    await writeJsonFile("calendar.json", next);
    return NextResponse.json({ deleted: true, id });
  } catch {
    return NextResponse.json({ error: "Errore eliminazione evento" }, { status: 500 });
  }
}
