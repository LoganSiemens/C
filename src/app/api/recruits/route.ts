import { NextRequest, NextResponse } from "next/server";
import { createRecruit, listRecruits } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(listRecruits());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body?.name || !body?.date_recruited) {
    return NextResponse.json({ error: "name and date_recruited required" }, { status: 400 });
  }
  const r = createRecruit(body);
  return NextResponse.json(r);
}
