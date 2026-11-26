import { NextResponse } from "next/server";
import { initialEmails } from "@/lib/data";

export async function GET() {
  return NextResponse.json({
    emails: initialEmails,
    total: initialEmails.length,
  });
}
