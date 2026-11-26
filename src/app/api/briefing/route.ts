import { NextResponse } from "next/server";
import { readFullState } from "@/lib/db";

export async function GET() {
  const { contacts, emails, settings, tasks } = await readFullState();
  const today = settings.demoToday;
  const urgent = emails.filter(
    (e) => e.ai.priority === "alta" && e.status === "da_gestire"
  );
  const deadlines = emails
    .flatMap((e) =>
      e.ai.deadlines.map((d) => ({
        emailId: e.id,
        subject: e.subject,
        ...d,
      }))
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const meetingDrafts = emails.filter((e) => e.ai.calendarEvent !== null);
  const newsletters = emails.filter((e) => e.ai.isNewsletter);
  const openTasks = tasks.filter((t) => !t.done);

  return NextResponse.json({
    demoToday: today,
    owner: contacts.find((c) => c.id === settings.mailboxOwnerId),
    kpis: {
      urgentCount: urgent.length,
      dueSoonCount: deadlines.filter((d) => d.date <= "2026-11-28").length,
      meetingDraftsCount: meetingDrafts.length,
      newslettersCount: newsletters.length,
      openTasksCount: openTasks.length,
    },
    urgentEmails: urgent,
    deadlines,
    newsletters,
  });
}
