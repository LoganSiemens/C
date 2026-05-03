import { NextRequest, NextResponse } from "next/server";
import { getEntryOrEmpty, listEntriesBetween, listAllEntries, upsertEntry } from "@/lib/repo";
import { todayLocal } from "@/lib/dates";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const all = searchParams.get("all");

  if (all === "1") return NextResponse.json(listAllEntries());
  if (start && end) return NextResponse.json(listEntriesBetween(start, end));
  return NextResponse.json(getEntryOrEmpty(date ?? todayLocal()));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body?.date) return NextResponse.json({ error: "date required" }, { status: 400 });
  const saved = upsertEntry(body);
  return NextResponse.json(saved);
}
