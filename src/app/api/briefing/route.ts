import { NextResponse } from "next/server";
import {
  initialContacts,
  initialEmails,
  initialSettings,
  initialTasks,
} from "@/lib/data";

export async function GET() {
  const today = initialSettings.demoToday;
  const urgent = initialEmails.filter(
    (e) => e.ai.priority === "alta" && e.status === "da_gestire"
  );
  const deadlines = initialEmails
    .flatMap((e) =>
      e.ai.deadlines.map((d) => ({
        emailId: e.id,
        subject: e.subject,
        ...d,
      }))
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const meetingDrafts = initialEmails.filter(
    (e) => e.ai.calendarEvent !== null
  );
  const newsletters = initialEmails.filter((e) => e.ai.isNewsletter);
  const openTasks = initialTasks.filter((t) => !t.done);

  return NextResponse.json({
    demoToday: today,
    owner: initialContacts.find((c) => c.id === initialSettings.mailboxOwnerId),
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
