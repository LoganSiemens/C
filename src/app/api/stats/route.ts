import { NextResponse } from "next/server";
import { currentStreak } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ streak: currentStreak() });
}
