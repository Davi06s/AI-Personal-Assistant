import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readJsonFile, writeJsonFile } from "@/lib/db";
import type { Contact } from "@/types";

const createContactSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  email: z.string().email(),
  type: z.enum(["interno", "cliente", "fornitore"]),
  role: z.string().optional(),
  company: z.string().optional(),
  tier: z.enum(["vip", "standard"]).optional(),
});

const patchContactSchema = z.object({
  id: z.string(),
  tier: z.enum(["vip", "standard"]),
});

export async function GET() {
  const contacts = await readJsonFile<Contact[]>("contacts.json");
  return NextResponse.json({ contacts });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Contatto non valido" }, { status: 400 });
    }
    const contacts = await readJsonFile<Contact[]>("contacts.json");
    const newContact: Contact = {
      id: parsed.data.id ?? `c-${Date.now()}`,
      name: parsed.data.name,
      email: parsed.data.email,
      type: parsed.data.type,
      role: parsed.data.role,
      company: parsed.data.company,
      tier: parsed.data.tier ?? "standard",
    };
    await writeJsonFile("contacts.json", [...contacts, newContact]);
    return NextResponse.json({ contact: newContact }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Errore creazione contatto" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload non valido" }, { status: 400 });
    }
    const contacts = await readJsonFile<Contact[]>("contacts.json");
    const next = contacts.map((c) =>
      c.id === parsed.data.id ? { ...c, tier: parsed.data.tier } : c
    );
    await writeJsonFile("contacts.json", next);
    return NextResponse.json({ updated: true });
  } catch {
    return NextResponse.json({ error: "Errore aggiornamento contatto" }, { status: 500 });
  }
}
