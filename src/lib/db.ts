import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  CalendarEvent,
  Contact,
  Email,
  Settings,
  Task,
} from "@/types";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const SEED_DIR = path.join(DATA_DIR, "seed");

export type DbFileName =
  | "emails.json"
  | "tasks.json"
  | "settings.json"
  | "contacts.json"
  | "calendar.json";

const writeQueues = new Map<string, Promise<void>>();

function enqueueWrite(filePath: string, task: () => Promise<void>): Promise<void> {
  const prev = writeQueues.get(filePath) ?? Promise.resolve();
  const next = prev.then(task, task);
  writeQueues.set(filePath, next);
  return next;
}

export async function readJsonFile<T>(fileName: DbFileName): Promise<T> {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    const seedPath = path.join(SEED_DIR, fileName);
    const seedRaw = await fs.readFile(seedPath, "utf8");
    await writeJsonFile(fileName, JSON.parse(seedRaw) as T);
    return JSON.parse(seedRaw) as T;
  }
}

export async function writeJsonFile<T>(fileName: DbFileName, data: T): Promise<void> {
  const filePath = path.join(DATA_DIR, fileName);
  const tmpPath = `${filePath}.tmp`;
  const payload = `${JSON.stringify(data, null, 2)}\n`;

  await enqueueWrite(filePath, async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(tmpPath, payload, "utf8");
    await fs.rename(tmpPath, filePath);
  });
}

export interface FullDbState {
  emails: Email[];
  contacts: Contact[];
  tasks: Task[];
  settings: Settings;
  calendarEvents: CalendarEvent[];
}

export async function readFullState(): Promise<FullDbState> {
  const [emails, contacts, tasks, settings, calendarEvents] = await Promise.all([
    readJsonFile<Email[]>("emails.json"),
    readJsonFile<Contact[]>("contacts.json"),
    readJsonFile<Task[]>("tasks.json"),
    readJsonFile<Settings>("settings.json"),
    readJsonFile<CalendarEvent[]>("calendar.json"),
  ]);
  return { emails, contacts, tasks, settings, calendarEvents };
}

export async function resetDatabaseToSeed(): Promise<FullDbState> {
  const files: DbFileName[] = [
    "emails.json",
    "contacts.json",
    "tasks.json",
    "settings.json",
    "calendar.json",
  ];
  for (const fileName of files) {
    const seedRaw = await fs.readFile(path.join(SEED_DIR, fileName), "utf8");
    await writeJsonFile(fileName, JSON.parse(seedRaw));
  }
  return readFullState();
}
