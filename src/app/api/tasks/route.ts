import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readJsonFile, writeJsonFile } from "@/lib/db";
import type { Task } from "@/types";

const createTaskSchema = z.object({
  id: z.string().optional(),
  emailId: z.string().default(""),
  title: z.string().min(1),
  ownerId: z.string().default("c1"),
  dueDate: z.string().min(1),
  priority: z.enum(["alta", "media", "bassa"]).default("media"),
  done: z.boolean().default(false),
});

const patchTaskSchema = z.object({
  id: z.string(),
  done: z.boolean().optional(),
  title: z.string().min(1).optional(),
  dueDate: z.string().optional(),
  priority: z.enum(["alta", "media", "bassa"]).optional(),
});

export async function GET() {
  const tasks = await readJsonFile<Task[]>("tasks.json");
  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Task non valido", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const tasks = await readJsonFile<Task[]>("tasks.json");
    const newTask: Task = {
      id: parsed.data.id ?? `t-${Date.now()}`,
      emailId: parsed.data.emailId,
      title: parsed.data.title.trim(),
      ownerId: parsed.data.ownerId,
      dueDate: parsed.data.dueDate,
      priority: parsed.data.priority,
      done: parsed.data.done,
    };

    const next = [newTask, ...tasks];
    await writeJsonFile("tasks.json", next);
    return NextResponse.json({ task: newTask }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Errore creazione task" }, { status: 500 });
  }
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

    const tasks = await readJsonFile<Task[]>("tasks.json");
    const target = tasks.find((t) => t.id === parsed.data.id);
    if (!target) {
      return NextResponse.json({ error: "Task non trovato" }, { status: 404 });
    }

    const updatedTask: Task = {
      ...target,
      done: parsed.data.done ?? target.done,
      title: parsed.data.title ?? target.title,
      dueDate: parsed.data.dueDate ?? target.dueDate,
      priority: parsed.data.priority ?? target.priority,
    };

    await writeJsonFile(
      "tasks.json",
      tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    );

    return NextResponse.json({
      task: updatedTask,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Errore interno" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID task mancante" }, { status: 400 });
    }

    const tasks = await readJsonFile<Task[]>("tasks.json");
    const next = tasks.filter((t) => t.id !== id);
    await writeJsonFile("tasks.json", next);
    return NextResponse.json({ deleted: true, id });
  } catch {
    return NextResponse.json({ error: "Errore eliminazione task" }, { status: 500 });
  }
}
