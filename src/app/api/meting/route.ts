import { recordClientMeasurement } from "@/lib/measurement";

export const runtime = "nodejs";

function leeg() {
  return new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } });
}

export async function POST(request: Request) {
  try {
    const text = await request.text();
    if (text.length > 4000) return leeg();
    const body = JSON.parse(text) as Record<string, unknown>;
    await recordClientMeasurement({
      event: body.event,
      path: body.path,
      search: body.search,
      referrer: body.referrer,
      origin: body.origin,
      requestHeaders: request.headers,
    });
  } catch {
    return leeg();
  }
  return leeg();
}
