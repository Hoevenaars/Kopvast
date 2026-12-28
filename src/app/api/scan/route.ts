import { after, NextResponse } from "next/server";
import { acquireScan } from "@/lib/acquire";
import { scanWebsite } from "@/lib/scan";

import { guardPublicRequest } from "@/lib/public-rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const gate = await guardPublicRequest("scan", request.headers);
  if (!gate.ok) return NextResponse.json({ status: "unreachable", message: gate.message }, { status: gate.status, headers: { "Retry-After": String(gate.retryAfterSec), "Cache-Control": "no-store" } });
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url : "";
  const result = await scanWebsite(url);

  after(() =>
    acquireScan(result, url).catch((error) => {
      console.error("[kopvast] Acquire na /api/scan mislukt", error);
    })
  );

  const status =
    result.status === "ok" ? 200 : result.status === "invalid" || result.status === "blocked" ? 400 : 422;

  return NextResponse.json(result, { status });
}
