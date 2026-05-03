import { NextRequest, NextResponse } from "next/server";
import { getSettings, updateSettings } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getSettings());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json(updateSettings(body));
}
