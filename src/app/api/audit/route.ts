import { NextResponse } from "next/server";
import { buildInitialAuditLog, initialEmails } from "@/lib/data";

export async function GET() {
  const entries = buildInitialAuditLog(initialEmails);
  return NextResponse.json({ entries });
}
