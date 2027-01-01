import { createHmac, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import {
  applyVisit,
  classifyVisit,
  clientMeasurementEvent,
  ctaKey,
  formStartedKey,
  formSubmittedKey,
  landingKey,
  pageViewKey,
  parseAttribution,
  parseStoredAttribution,
  publicAttributionPath,
  SESSION_TIMEOUT_MS,
  type Attribution,
  type AttributionCapture,
} from "@/lib/attribution";
import { isValidClickToken, loadTrackedLanding } from "@/lib/acquisition-clicks";
import { publicRequestIp } from "@/lib/public-rate-limit-core";
import { refreshClient } from "@/lib/refresh";

const BOT_UA =
  /bot|crawl|spider|slurp|facebookexternalhit|preview|wget|curl|python-requests|httpclient|scrapy|headless|lighthouse|pingdom|monitor/i;

export type MeasurementEventName = "landing" | "page_view" | "form_started" | "cta_click" | "form_submitted";

export type StoredMeasurementEvent = {
  createdAt: string;
  event: string;
  sessionId: string;
  visitorId: string;
  path: string | null;
  attribution: unknown;
  leadId: string | null;
  idempotencyKey: string;
};

const memoryEvents: StoredMeasurementEvent[] = [];
const memoryLeads = new Map<string, { attribution: Attribution | null; capture: AttributionCapture; clickId: string | null }>();

export function resetMeasurementStoreForTests() {
  memoryEvents.length = 0;
  memoryLeads.clear();
}

export function measurementSecret() {
  return (
    process.env.KOPVAST_MEASUREMENT_SECRET?.trim() ||
    process.env.KOPVAST_SESSION_SECRET?.trim() ||
    process.env.WEBSITE_REFRESH_SERVICE_ROLE_KEY?.trim() ||
    (process.env.NODE_ENV === "production" ? "" : "kopvast-dev-measurement")
  );
}

export function isMeasurementBot(userAgent: string | null | undefined) {
  return BOT_UA.test(userAgent ?? "");
}

export function visitorKey(ip: string, userAgent: string, secret: string) {
  return createHmac("sha256", secret).update(`kopvast-measure:v1\0${ip}\0${userAgent}`).digest("hex");
}

export function newSessionId() {
  return randomBytes(16).toString("hex");
}

function memoryMode() {
  return process.env.KOPVAST_MEASUREMENT_STORE === "memory" || process.env.KOPVAST_LEAD_STORE === "memory";
}

export async function requestVisitor(): Promise<{ visitorId: string } | null> {
  const secret = measurementSecret();
  if (!secret) return null;
  let headerList: Headers;
  try {
    headerList = await headers();
  } catch {
    return null;
  }
  const userAgent = headerList.get("user-agent") ?? "";
  if (isMeasurementBot(userAgent)) return null;
  const ip = publicRequestIp(headerList) ?? "0.0.0.0";
  return { visitorId: visitorKey(ip, userAgent, secret) };
}

export async function recordClientMeasurement(input: {
  event: unknown;
  path: unknown;
  search?: unknown;
  referrer?: unknown;
  origin?: unknown;
  requestHeaders: Headers;
}): Promise<boolean> {
  const event = clientMeasurementEvent(input.event);
  const path = publicAttributionPath(input.path);
  if (!event || !path) return false;
  const secret = measurementSecret();
  if (!secret) return false;
  const userAgent = input.requestHeaders.get("user-agent") ?? "";
  if (isMeasurementBot(userAgent)) return false;
  const ip = publicRequestIp(input.requestHeaders) ?? "0.0.0.0";
  const visitorId = visitorKey(ip, userAgent, secret);
  const now = new Date();
  const origin = typeof input.origin === "string" && input.origin ? input.origin : "https://www.kopvast.nl";
  const search = typeof input.search === "string" ? input.search : "";
  const referrer = typeof input.referrer === "string" ? input.referrer : "";
  const visit = classifyVisit({ search, referrer, landing: path, origin, now });
  const previous = await latestVisitorState(visitorId, now);
  const sessionId =
    previous && now.getTime() - Date.parse(previous.createdAt) <= SESSION_TIMEOUT_MS && previous.sessionId
      ? previous.sessionId
      : newSessionId();
  const attribution = applyVisit(previous?.attribution ?? null, visit, now, { visitorId, sessionId });
  const idempotencyKey =
    event === "landing"
      ? landingKey(sessionId)
      : event === "form_started"
        ? formStartedKey(sessionId)
        : event === "cta_click"
          ? ctaKey(sessionId, path)
          : pageViewKey(sessionId, path);
  return recordEvent({
    event,
    visitorId,
    sessionId,
    path,
    leadId: null,
    attribution,
    idempotencyKey,
  });
}

export async function resolveLeadAttribution(input: {
  details?: Record<string, string>;
}): Promise<{
  attribution: Attribution | null;
  capture: AttributionCapture;
  prospectId: string | null;
  clickId: string | null;
}> {
  const details = input.details ?? {};
  const clickToken = clickTokenFrom(details);
  let prospectId: string | null = typeof details.prospect_id === "string" ? details.prospect_id : null;
  let clickId: string | null = null;
  if (clickToken) {
    const landing = await loadTrackedLanding(clickToken).catch(() => null);
    if (landing) {
      prospectId = landing.prospectId;
      clickId = landing.linkId;
    }
  }

  const visitor = await requestVisitor();
  const now = new Date();
  let attribution: Attribution | null = null;
  if (visitor) {
    const previous = await latestVisitorState(visitor.visitorId, now);
    if (previous?.attribution) attribution = previous.attribution;
  }

  const rawClient = details.attribution;
  if (!attribution && rawClient) {
    try {
      attribution = parseAttribution(typeof rawClient === "string" ? JSON.parse(rawClient) : rawClient, now);
    } catch {
      return { attribution: null, capture: "rejected", prospectId, clickId };
    }
    if (!attribution) return { attribution: null, capture: "rejected", prospectId, clickId };
  }

  if (!attribution) {
    const visit = classifyVisit({
      search: searchFromDetails(details, clickToken),
      referrer: details.referrer || "",
      landing: details.Landing || details.landing || "/contact",
      origin: "https://www.kopvast.nl",
      now,
    });
    const visitorId = visitor?.visitorId ?? "0".repeat(64);
    attribution = applyVisit(null, visit, now, { visitorId, sessionId: newSessionId() });
  }

  if (clickToken && attribution) {
    const emailTouch = classifyVisit({
      search: `?t=${encodeURIComponent(clickToken)}&utm_source=kopvast&utm_medium=email&utm_campaign=acquisitie`,
      referrer: "",
      landing: attribution.last.landing_page || "/start",
      origin: "https://www.kopvast.nl",
      now,
    });
    attribution = applyVisit(attribution, emailTouch, now, {
      visitorId: attribution.visitor_id,
      sessionId: attribution.session_id || newSessionId(),
    });
  }

  if (attribution) return { attribution, capture: "recorded", prospectId, clickId };
  return { attribution: null, capture: "unavailable", prospectId, clickId };
}

export async function attachLeadMeasurement(input: {
  leadId: string;
  details?: Record<string, string>;
  manual?: boolean;
}) {
  try {
    if (input.manual) {
      await saveLeadAttribution(input.leadId, null, "manual", null);
      return { prospectId: null as string | null };
    }
    const resolved = await resolveLeadAttribution({ details: input.details });
    await saveLeadAttribution(input.leadId, resolved.attribution, resolved.capture, resolved.clickId);
    if (resolved.attribution) {
      await recordEvent({
        event: "form_submitted",
        visitorId: resolved.attribution.visitor_id,
        sessionId: resolved.attribution.session_id,
        path: resolved.attribution.last.landing_page,
        leadId: input.leadId,
        attribution: resolved.attribution,
        idempotencyKey: formSubmittedKey(input.leadId),
      });
    }
    return { prospectId: resolved.prospectId };
  } catch (error) {
    console.error("[kopvast] Attributie bij aanvraag mislukt", error instanceof Error ? error.name : "attribution");
    return { prospectId: null as string | null };
  }
}

export async function loadMeasurementEvents(): Promise<StoredMeasurementEvent[] | null> {
  if (memoryMode()) return [...memoryEvents];
  const supabase = refreshClient();
  if (!supabase) return null;
  const rows: StoredMeasurementEvent[] = [];
  for (let from = 0; from < 20000; from += 1000) {
    const { data, error } = await supabase
      .from("kopvast_measurement_events")
      .select("created_at, event, session_id, visitor_id, path, attribution, lead_id, idempotency_key")
      .order("created_at", { ascending: true })
      .range(from, from + 999);
    if (error) {
      if (schemaMissing(error)) return null;
      throw error;
    }
    const batch = data ?? [];
    for (const row of batch) {
      rows.push({
        createdAt: String(row.created_at),
        event: String(row.event),
        sessionId: String(row.session_id ?? ""),
        visitorId: String(row.visitor_id ?? ""),
        path: (row.path as string | null) ?? null,
        attribution: row.attribution ?? null,
        leadId: (row.lead_id as string | null) ?? null,
        idempotencyKey: String(row.idempotency_key ?? ""),
      });
    }
    if (batch.length < 1000) break;
  }
  return rows;
}

export function memoryLeadAttribution(leadId: string) {
  return memoryLeads.get(leadId) ?? null;
}

async function latestVisitorState(visitorId: string, now: Date) {
  const since = new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000).toISOString();
  if (memoryMode() || !refreshClient()) {
    const rows = memoryEvents.filter((event) => event.visitorId === visitorId && event.createdAt >= since);
    const last = rows.at(-1);
    if (!last) return null;
    return {
      createdAt: last.createdAt,
      sessionId: last.sessionId,
      attribution: parseStoredAttribution(last.attribution, now),
    };
  }
  const supabase = refreshClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("kopvast_measurement_events")
    .select("created_at, session_id, attribution")
    .eq("visitor_id", visitorId)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    if (!schemaMissing(error)) console.error("[kopvast] Meetstaat laden mislukt", error.message);
    return null;
  }
  if (!data) return null;
  return {
    createdAt: String(data.created_at),
    sessionId: String(data.session_id ?? ""),
    attribution: parseStoredAttribution(data.attribution, now),
  };
}

async function recordEvent(input: {
  event: MeasurementEventName;
  visitorId: string;
  sessionId: string | null;
  path: string | null;
  leadId: string | null;
  attribution: Attribution | null;
  idempotencyKey: string;
}) {
  const row: StoredMeasurementEvent = {
    createdAt: new Date().toISOString(),
    event: input.event,
    sessionId: input.sessionId ?? "",
    visitorId: input.visitorId,
    path: input.path,
    attribution: input.attribution,
    leadId: input.leadId,
    idempotencyKey: input.idempotencyKey,
  };
  if (memoryMode() || !refreshClient()) {
    if (memoryEvents.some((event) => event.idempotencyKey === input.idempotencyKey)) return false;
    memoryEvents.push(row);
    return true;
  }
  const supabase = refreshClient();
  if (!supabase) return false;
  const { error } = await supabase.rpc("kopvast_record_measurement_event", {
    p_event: input.event,
    p_visitor_id: input.visitorId,
    p_session_id: input.sessionId,
    p_path: input.path,
    p_lead_id: input.leadId,
    p_attribution: input.attribution,
    p_idempotency_key: input.idempotencyKey,
  });
  if (error) {
    if (!schemaMissing(error) && error.code !== "23505") {
      console.error("[kopvast] Meetevent opslaan mislukt", error.message);
    }
    return false;
  }
  return true;
}

async function saveLeadAttribution(
  leadId: string,
  attribution: Attribution | null,
  capture: AttributionCapture,
  clickId: string | null
) {
  if (memoryMode() || !refreshClient()) {
    memoryLeads.set(leadId, { attribution, capture, clickId });
    return;
  }
  const supabase = refreshClient();
  if (!supabase) return;
  const patch: Record<string, unknown> = {
    attribution,
    attribution_capture: capture,
  };
  if (clickId) patch.acquisition_click_id = clickId;
  const { error } = await supabase.from("inbound_leads").update(patch).eq("id", leadId).is("attribution_capture", null);
  if (error && !schemaMissing(error)) {
    console.error("[kopvast] Leadattributie opslaan mislukt", error.message);
  }
}

function clickTokenFrom(details: Record<string, string>) {
  const direct = (details.t || details.click_token || "").trim();
  if (isValidClickToken(direct)) return direct;
  return null;
}

function searchFromDetails(details: Record<string, string>, clickToken: string | null) {
  const params = new URLSearchParams();
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const) {
    if (details[key]) params.set(key, details[key]);
  }
  if (clickToken) params.set("t", clickToken);
  const text = params.toString();
  return text ? `?${text}` : "";
}

function schemaMissing(error: { message?: string } | null | undefined) {
  return /relation|column|schema cache|does not exist|Could not find|function/i.test(error?.message ?? "");
}
