import { NextResponse } from "next/server";
import { readFullState, resetDatabaseToSeed } from "@/lib/db";

export async function GET() {
  try {
    const state = await readFullState();
    return NextResponse.json(state);
  } catch {
    return NextResponse.json(
      { error: "Errore lettura database JSON" },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const state = await resetDatabaseToSeed();
    return NextResponse.json({ reset: true, ...state });
  } catch {
    return NextResponse.json(
      { error: "Errore reset database JSON" },
      { status: 500 }
    );
  }
}
