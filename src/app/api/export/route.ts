import { NextResponse } from "next/server";
import { listAllEntries, listRecruits, listReviews, getSettings } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET() {
  const payload = {
    exported_at: new Date().toISOString(),
    settings: getSettings(),
    entries: listAllEntries(),
    recruits: listRecruits(),
    reviews: listReviews(),
  };
  const ts = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="rvp90-${ts}.json"`,
    },
  });
}
