import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { initialTasks } from "@/lib/data";

const patchTaskSchema = z.object({
  id: z.string(),
  done: z.boolean(),
});

export async function GET() {
  return NextResponse.json({ tasks: initialTasks });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload non valido", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const task = initialTasks.find((t) => t.id === parsed.data.id);
    if (!task) {
      return NextResponse.json(
        { error: "Task non trovato" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      task: { ...task, done: parsed.data.done },
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Errore interno" }, { status: 500 });
  }
}
