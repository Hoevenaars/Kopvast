import { validSignature } from "@/lib/acquisition/reply-auth";
import { classifyReplyV3 } from "@/lib/acquisition/scout-v3/reply";
import { refreshClient } from "@/lib/refresh";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 64000) return new Response(null, { status: 413 });
  if (!validSignature(process.env.SCOUT_REPLY_SECRET ?? "", request.headers.get("x-scout-time") ?? "", raw, request.headers.get("x-scout-signature") ?? "")) {
    return new Response(null, { status: 401 });
  }
  const data = await Promise.resolve().then(() => JSON.parse(raw)).catch(() => null);
  const sender = typeof data?.sender === "string" ? data.sender.trim() : "";
  if (!data || ![data.id, sender, data.originalId].every((value) => typeof value === "string" && value.trim() && value.length <= 320) || typeof data.text !== "string" || !/^[^\s@]+@[^\s@]+$/.test(sender)) {
    return new Response(null, { status: 400 });
  }
  const db = refreshClient();
  if (!db) return new Response(null, { status: 503 });
  const classified = classifyReplyV3(data.text);
  const result = await db.rpc("scout_v2_reply", {
    ev: data.id,
    sender,
    message_key: data.originalId,
    outcome: classified.outcome,
  });
  if (classified.intent) {
    await db.from("scout_v3_reply_labels").insert({ event_id: data.id, intent: classified.intent });
  }
  if (result.error) return new Response(null, { status: 503 });
  return Response.json({ action: result.data }, { status: result.data === "unmatched" ? 422 : 200 });
}
