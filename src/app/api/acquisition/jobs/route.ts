import { NextResponse, type NextRequest } from "next/server";
import { processQueuedAcquisitionScans } from "@/lib/acquire";
import { queueScoutV3FollowUpReviews } from "@/lib/acquisition/scout-v3/persist";
import { scoutCronSecret } from "@/lib/scout/config";
import { jsonError } from "@/lib/scout/http";

function authorized(request: NextRequest) {
  const secret = scoutCronSecret();
  const header = request.headers.get("authorization") ?? "";
  if (secret && header === `Bearer ${secret}`) return true;
  if (process.env.NODE_ENV !== "production" && !secret) return true;
  return false;
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return jsonError("Forbidden", 403);
  const [results, reviews] = await Promise.all([
    processQueuedAcquisitionScans(4),
    queueScoutV3FollowUpReviews(20),
  ]);
  return NextResponse.json({
    ok: true,
    processed: results.length,
    results,
    scheduledFollowUps: 0,
    followUps: [],
    reviews,
    nurtureDue: 0,
  });
}

export async function POST(request: NextRequest) {
  return GET(request);
}
