import { NextRequest, NextResponse } from "next/server";
import { getReview, listReviews, upsertReview } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as "weekly" | "monthly" | null;
  const period_start = searchParams.get("period_start");
  if (type && period_start) {
    return NextResponse.json(getReview(type, period_start));
  }
  return NextResponse.json(listReviews(type ?? undefined));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body?.type || !body?.period_start || !body?.period_end) {
    return NextResponse.json({ error: "type/period_start/period_end required" }, { status: 400 });
  }
  const r = upsertReview({
    type: body.type,
    period_start: body.period_start,
    period_end: body.period_end,
    wins: body.wins ?? "",
    misses: body.misses ?? "",
    fixes: body.fixes ?? "",
    recommit: body.recommit ?? "",
  });
  return NextResponse.json(r);
}
