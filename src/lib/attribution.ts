/** First/last-touch attributie. Cookieloos: de server koppelt bezoeken, de browser bewaart niets. */

export const ATTRIBUTION_WINDOW_DAYS = 120;
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const WINDOW_MS = ATTRIBUTION_WINDOW_DAYS * 24 * 60 * 60 * 1000;
const CLOCK_SKEW_MS = 5 * 60 * 1000;
const VISITOR = /^[0-9a-f]{64}$/;
const SESSION = /^[A-Za-z0-9_-]{12,80}$/;
const LANDING = /^\/[A-Za-z0-9._~/-]{0,180}$/;

export type TouchChannel = "utm" | "click" | "organic" | "referral" | "direct" | "email";

export type AttributionCapture = "recorded" | "unavailable" | "rejected" | "manual";

export interface Touch {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  term: string | null;
  fbclid: string | null;
  gclid: string | null;
  referrer: string | null;
  landing_page: string | null;
  clicked_at: string;
  channel: TouchChannel;
}

export interface Attribution {
  v: 1;
  visitor_id: string;
  session_id: string | null;
  first: Touch;
  last: Touch;
  last_non_direct: Touch | null;
}

export interface VisitInput {
  search: string;
  referrer: string;
  landing: string;
  origin: string;
  now: Date;
}

export const MARKETING_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
  "t",
] as const;

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

const SOURCE_ALIASES: Record<string, string> = {
  fb: "facebook",
  facebook: "facebook",
  "facebook.com": "facebook",
  ig: "instagram",
  instagram: "instagram",
  "instagram.com": "instagram",
  google: "google",
  "google.com": "google",
  adwords: "google",
  "google-ads": "google",
  google_ads: "google",
  googleads: "google",
  bing: "bing",
  linkedin: "linkedin",
  li: "linkedin",
  newsletter: "nieuwsbrief",
  nieuwsbrief: "nieuwsbrief",
  email: "email",
  mail: "email",
  e_mail: "email",
  kopvast: "kopvast",
  acquisitie: "kopvast",
};

const MEDIUM_ALIASES: Record<string, string> = {
  cpc: "cpc",
  ppc: "cpc",
  paid: "cpc",
  "paid-social": "paid_social",
  paidsocial: "paid_social",
  paid_social: "paid_social",
  social: "social",
  organic: "organic",
  email: "email",
  e_mail: "email",
  mail: "email",
  referral: "referral",
  banner: "display",
  display: "display",
};

export function normalizeSource(value: unknown): string | null {
  const clean = slug(value, 120);
  if (!clean) return null;
  return SOURCE_ALIASES[clean] ?? clean;
}

export function normalizeMedium(value: unknown): string | null {
  const clean = slug(value, 120);
  if (!clean) return null;
  return MEDIUM_ALIASES[clean] ?? clean;
}

export function normalizeCampaign(value: unknown): string | null {
  return slug(value, 120);
}

export function classifyVisit(input: VisitInput): Touch {
  const params = new URLSearchParams(input.search.startsWith("?") ? input.search.slice(1) : input.search);
  const utm = {
    source: normalizeSource(params.get("utm_source")),
    medium: normalizeMedium(params.get("utm_medium")),
    campaign: normalizeCampaign(params.get("utm_campaign")),
    content: clip(params.get("utm_content"), 120),
    term: clip(params.get("utm_term"), 120),
  };
  const fbclid = clip(params.get("fbclid"), 200) ? "1" : null;
  const gclid = clip(params.get("gclid"), 200) ? "1" : null;
  const landing = publicAttributionPath(input.landing);
  const clicked_at = input.now.toISOString();
  const external = externalReferrer(input.referrer, input.origin);
  const clickToken = clip(params.get("t"), 128);
  const hasUtm = UTM_KEYS.some((key) =>
    Boolean(utm[key === "utm_source" ? "source" : key === "utm_medium" ? "medium" : key === "utm_campaign" ? "campaign" : key === "utm_content" ? "content" : "term"])
  );

  if (clickToken && isClickToken(clickToken) && !hasUtm) {
    return {
      source: "kopvast",
      medium: "email",
      campaign: "acquisitie",
      content: null,
      term: null,
      fbclid,
      gclid,
      referrer: external,
      landing_page: landing,
      clicked_at,
      channel: "email",
    };
  }

  if (hasUtm) {
    return {
      ...utm,
      fbclid,
      gclid,
      referrer: external,
      landing_page: landing,
      clicked_at,
      channel: "utm",
    };
  }
  if (fbclid || gclid) {
    return {
      source: null,
      medium: null,
      campaign: null,
      content: null,
      term: null,
      fbclid,
      gclid,
      referrer: external,
      landing_page: landing,
      clicked_at,
      channel: "click",
    };
  }
  if (external) {
    const host = hostname(external);
    const organic = host ? organicName(host) : null;
    if (organic) {
      return {
        source: organic,
        medium: "organic",
        campaign: null,
        content: null,
        term: null,
        fbclid: null,
        gclid: null,
        referrer: external,
        landing_page: landing,
        clicked_at,
        channel: "organic",
      };
    }
    return {
      source: host,
      medium: "referral",
      campaign: null,
      content: null,
      term: null,
      fbclid: null,
      gclid: null,
      referrer: external,
      landing_page: landing,
      clicked_at,
      channel: "referral",
    };
  }
  return {
    source: "direct",
    medium: null,
    campaign: null,
    content: null,
    term: null,
    fbclid: null,
    gclid: null,
    referrer: null,
    landing_page: landing,
    clicked_at,
    channel: "direct",
  };
}

export function isDirectTouch(touch: Touch): boolean {
  return touch.channel === "direct";
}

export function attributionExpired(attribution: Attribution, now: Date): boolean {
  const start = Date.parse(attribution.first.clicked_at);
  if (!Number.isFinite(start)) return true;
  return now.getTime() - start > WINDOW_MS;
}

/** First touch blijft staan. Direct overschrijft last non-direct niet. Een nieuwe bron werkt last bij. */
export function applyVisit(
  existing: Attribution | null,
  visit: Touch,
  now: Date,
  ids: { visitorId: string; sessionId: string }
): Attribution {
  const current = existing && !attributionExpired(existing, now) ? existing : null;
  if (!current) {
    return {
      v: 1,
      visitor_id: ids.visitorId,
      session_id: ids.sessionId,
      first: visit,
      last: visit,
      last_non_direct: isDirectTouch(visit) ? null : visit,
    };
  }
  if (isDirectTouch(visit)) {
    return { ...current, session_id: ids.sessionId };
  }
  return {
    ...current,
    session_id: ids.sessionId,
    last: visit,
    last_non_direct: visit,
  };
}

export function legacyUtm(attribution: Attribution | null): {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
} {
  const empty = { utm_source: null, utm_medium: null, utm_campaign: null };
  const touch = attribution ? utmTouch(attribution.last) ?? utmTouch(attribution.first) : null;
  if (!touch) return empty;
  return { utm_source: touch.source, utm_medium: touch.medium, utm_campaign: touch.campaign };
}

function utmTouch(touch: Touch): Touch | null {
  if (touch.channel !== "utm" && touch.channel !== "email") return null;
  if (!touch.source && !touch.medium && !touch.campaign && !touch.content && !touch.term) return null;
  return touch;
}

export function parseAttribution(raw: unknown, now = new Date()): Attribution | null {
  const parsed = parseStoredAttribution(raw, now);
  if (!parsed || attributionExpired(parsed, now)) return null;
  return parsed;
}

export function parseStoredAttribution(raw: unknown, now = new Date()): Attribution | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  if (record.v !== 1) return null;
  if (typeof record.visitor_id !== "string" || !VISITOR.test(record.visitor_id)) return null;
  const session_id =
    record.session_id == null
      ? null
      : typeof record.session_id === "string" && SESSION.test(record.session_id)
        ? record.session_id
        : null;
  if (record.session_id != null && !session_id) return null;
  const first = parseTouch(record.first, now);
  const last = parseTouch(record.last, now);
  if (!first || !last) return null;
  const lastNonDirect = record.last_non_direct == null ? null : parseTouch(record.last_non_direct, now);
  if (record.last_non_direct != null && !lastNonDirect) return null;
  const attribution = { v: 1 as const, visitor_id: record.visitor_id, session_id, first, last, last_non_direct: lastNonDirect };
  if (JSON.stringify(attribution).length > 3500) return null;
  return attribution;
}

export function parseAttributionCapture(value: unknown): AttributionCapture | null {
  if (value === "recorded" || value === "unavailable" || value === "rejected" || value === "manual") return value;
  return null;
}

export function landingKey(sessionId: string): string {
  return `landing:${sessionId}`;
}
export function pageViewKey(sessionId: string, path: string): string {
  return `page:${sessionId}:${path}`.slice(0, 160);
}
export function formStartedKey(sessionId: string): string {
  return `form:${sessionId}`;
}
export function formSubmittedKey(leadId: string): string {
  return `lead:${leadId}`;
}
export function ctaKey(sessionId: string, path: string): string {
  return `cta:${sessionId}:${path}`.slice(0, 160);
}

export function clientMeasurementEvent(event: unknown): "landing" | "page_view" | "form_started" | "cta_click" | null {
  if (event === "landing" || event === "page_view" || event === "form_started" || event === "cta_click") return event;
  return null;
}

export function safePath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const path = value.split("?")[0]?.split("#")[0] ?? "";
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("://")) return null;
  return path.slice(0, 200);
}

export function publicAttributionPath(value: unknown): string | null {
  const path = safePath(value);
  if (!path || !LANDING.test(path)) return null;
  if (privateAttributionPath(path)) return null;
  return path;
}

export function privateAttributionPath(path: string): boolean {
  return (
    path.startsWith("/admin") ||
    path.startsWith("/klant") ||
    path.startsWith("/console") ||
    path.startsWith("/inloggen") ||
    path.startsWith("/scout") ||
    path.startsWith("/api") ||
    path.startsWith("/voorstel") ||
    path.startsWith("/r/") ||
    path === "/r"
  );
}

export function isCtaPath(path: string): boolean {
  return path === "/contact" || path === "/maatwerk" || path === "/websitecheck" || path === "/start" || path === "/aanvraag";
}

export interface HerkomstRegel {
  label: string;
  value: string;
}

export interface HerkomstInput {
  attribution?: unknown;
  attributionCapture?: string | null;
  clickLinked?: boolean;
  legacySource?: string | null;
  legacyMedium?: string | null;
  legacyCampaign?: string | null;
}

export interface HerkomstBlok {
  regels: HerkomstRegel[];
  toelichting: string | null;
  status: string;
}

export function captureLabel(capture: AttributionCapture | null, recorded: boolean): string {
  if (recorded) return "Gemeten";
  if (capture === "manual") return "Handmatig, geen websiteherkomst";
  if (capture === "rejected") return "Technisch mislukt";
  if (capture === "unavailable") return "Niet beschikbaar";
  return "Niet gemeten";
}

export function herkomstBlok(input: HerkomstInput, format: (iso: string) => string = (iso) => iso, now = new Date()): HerkomstBlok {
  const attribution = parseStoredAttribution(input.attribution, now);
  const capture = parseAttributionCapture(input.attributionCapture);
  if (attribution) {
    const regels = touchRegels(attribution, format);
    if (input.clickLinked) regels.push({ label: "Acquisitieklik", value: "Gekoppeld aan een mailklik" });
    return { regels, toelichting: null, status: captureLabel("recorded", true) };
  }
  const source = clip(input.legacySource, 120);
  const medium = clip(input.legacyMedium, 120);
  const campaign = clip(input.legacyCampaign, 120);
  if (source || medium || campaign) {
    const regels: HerkomstRegel[] = [];
    push(regels, "Bron", source);
    push(regels, "Medium", medium);
    push(regels, "Campagne", campaign);
    return {
      regels,
      toelichting: "Dit is de herkomst die bij het formulier is meegegeven. Een apart eerste en laatste bezoek is niet vastgelegd.",
      status: captureLabel(capture, false),
    };
  }
  if (capture === "manual") {
    return { regels: [], toelichting: "Handmatige aanvraag. Er is geen websiteherkomst vastgelegd.", status: captureLabel(capture, false) };
  }
  if (capture === "rejected") {
    return { regels: [], toelichting: "Technisch mislukt: de meegestuurde herkomst kon niet worden vastgelegd.", status: captureLabel(capture, false) };
  }
  if (capture === "unavailable") {
    return { regels: [], toelichting: "Herkomst niet beschikbaar: het formulier leverde geen meetbare herkomst aan.", status: captureLabel(capture, false) };
  }
  return { regels: [], toelichting: null, status: captureLabel(capture, false) };
}

export function herkomstKort(input: HerkomstInput, now = new Date()): string {
  const blok = herkomstBlok(input, (iso) => iso, now);
  const pick = (label: string) => blok.regels.find((regel) => regel.label === label)?.value ?? null;
  const bron = pick("Bron");
  const campagne = pick("Campagne");
  const medium = pick("Medium");
  const laatsteBron = pick("Laatste bron");
  if (!bron && !medium && !campagne) return blok.status === "Gemeten" ? "Direct" : "Herkomst niet geregistreerd";
  const parts = [bron, campagne && campagne !== bron ? campagne : null].filter((part): part is string => Boolean(part));
  if (parts.length === 0 && medium) parts.push(medium);
  if (laatsteBron && laatsteBron !== bron) parts.push(`laatste ${laatsteBron}`);
  if (input.clickLinked) parts.push("mailklik");
  return parts.join(" · ") || "Herkomst niet geregistreerd";
}

export function sourceLabel(touch: Touch | null): string | null {
  if (!touch) return null;
  if (touch.source === "direct") return "Direct";
  if (touch.channel === "email") return "Acquisitiemail";
  if (touch.source) return touch.source;
  if (touch.fbclid || touch.gclid) return "Advertentieklik";
  if (touch.channel === "direct") return "Direct";
  return null;
}

export interface ReportEvent {
  createdAt: string;
  event: string;
  sessionId: string;
  visitorId: string;
  path: string | null;
  attribution: unknown;
}

export interface ReportLead {
  id: string;
  createdAt: string;
  attribution: unknown;
  attributionCapture?: string | null;
  clickLinked?: boolean;
  legacySource?: string | null;
  legacyMedium?: string | null;
  legacyCampaign?: string | null;
  manual?: boolean;
}

export interface FunnelCounts {
  landings: number;
  formStarted: number;
  submitted: number;
  conversion: string;
}

export interface SourceRow {
  source: string;
  medium: string;
  campaign: string;
  sessions: number;
  leads: number;
  conversion: string;
}

export interface MeasurementReport {
  visitorsApprox: number;
  pageViews: number;
  sessions: number;
  funnel: FunnelCounts;
  firstTouch: SourceRow[];
  lastTouch: SourceRow[];
  coverage: {
    leads: number;
    recorded: number;
    unavailable: number;
    rejected: number;
    manual: number;
    unknown: number;
    coveragePct: string;
  };
  eventsAvailable: boolean;
}

export function measurementReport(input: {
  events: readonly ReportEvent[] | null;
  leads: readonly ReportLead[];
  from: Date | null;
  to: Date | null;
  now?: Date;
}): MeasurementReport {
  const now = input.now ?? new Date();
  const eventsAvailable = input.events !== null;
  const events = (input.events ?? []).filter((event) => inRange(event.createdAt, input.from, input.to));
  const leads = input.leads.filter((lead) => inRange(lead.createdAt, input.from, input.to));

  const visitors = new Set<string>();
  const sessions = new Set<string>();
  const formSessions = new Set<string>();
  let pageViews = 0;
  for (const event of events) {
    if (event.visitorId) visitors.add(event.visitorId);
    if (event.event === "page_view" || event.event === "landing") pageViews += 1;
    if (event.event === "landing" && event.sessionId) sessions.add(event.sessionId);
    if (event.event === "form_started" && event.sessionId) formSessions.add(event.sessionId);
  }

  const submitted = leads.filter((lead) => !lead.manual).length;
  const sessionCount = sessions.size;
  const funnel: FunnelCounts = {
    landings: sessionCount,
    formStarted: formSessions.size,
    submitted,
    conversion: sessionCount > 0 ? percent(submitted, sessionCount) : submitted === 0 ? "0,0%" : "—",
  };

  return {
    visitorsApprox: visitors.size,
    pageViews,
    sessions: sessionCount,
    funnel,
    firstTouch: sourceRows(events, leads, "first", now),
    lastTouch: sourceRows(events, leads, "last", now),
    coverage: attributionCoverage(leads, now),
    eventsAvailable,
  };
}

function sourceRows(
  events: readonly ReportEvent[],
  leads: readonly ReportLead[],
  model: "first" | "last",
  now: Date
): SourceRow[] {
  const groups = new Map<string, { source: string; medium: string; campaign: string; sessions: Set<string>; leads: number }>();
  const seen = new Set<string>();
  for (const event of events) {
    if (event.event !== "landing" || !event.sessionId || seen.has(event.sessionId)) continue;
    seen.add(event.sessionId);
    const attribution = parseStoredAttribution(event.attribution, now);
    const touch = attribution ? (model === "first" ? attribution.first : attribution.last) : null;
    addSession(groups, touch, event.sessionId);
  }
  for (const lead of leads) {
    if (lead.manual) continue;
    const touch = leadTouch(lead, model, now);
    addLead(groups, touch);
  }
  return [...groups.values()]
    .map((group) => ({
      source: group.source,
      medium: group.medium,
      campaign: group.campaign,
      sessions: group.sessions.size,
      leads: group.leads,
      conversion: group.sessions.size > 0 ? percent(group.leads, group.sessions.size) : group.leads === 0 ? "0,0%" : "—",
    }))
    .sort((a, b) => b.leads - a.leads || b.sessions - a.sessions || a.source.localeCompare(b.source, "nl"));
}

function addSession(
  groups: Map<string, { source: string; medium: string; campaign: string; sessions: Set<string>; leads: number }>,
  touch: Touch | null,
  sessionId: string
) {
  const key = groupKey(touch);
  const group = groups.get(key) ?? {
    source: sourceLabel(touch) ?? "Onbekend",
    medium: touch?.medium ?? "—",
    campaign: touch?.campaign ?? "—",
    sessions: new Set<string>(),
    leads: 0,
  };
  group.sessions.add(sessionId);
  groups.set(key, group);
}

function addLead(
  groups: Map<string, { source: string; medium: string; campaign: string; sessions: Set<string>; leads: number }>,
  touch: Touch | null
) {
  const key = groupKey(touch);
  const group = groups.get(key) ?? {
    source: sourceLabel(touch) ?? "Onbekend",
    medium: touch?.medium ?? "—",
    campaign: touch?.campaign ?? "—",
    sessions: new Set<string>(),
    leads: 0,
  };
  group.leads += 1;
  groups.set(key, group);
}

function leadTouch(lead: ReportLead, model: "first" | "last", now: Date): Touch | null {
  const attribution = parseStoredAttribution(lead.attribution, now);
  if (attribution) return model === "first" ? attribution.first : attribution.last;
  if (!lead.legacySource && !lead.legacyMedium && !lead.legacyCampaign) return null;
  return {
    source: clip(lead.legacySource, 120),
    medium: clip(lead.legacyMedium, 120),
    campaign: clip(lead.legacyCampaign, 120),
    content: null,
    term: null,
    fbclid: null,
    gclid: null,
    referrer: null,
    landing_page: null,
    clicked_at: lead.createdAt,
    channel: "utm",
  };
}

export function attributionCoverage(leads: readonly ReportLead[], now = new Date()) {
  let recorded = 0;
  let unavailable = 0;
  let rejected = 0;
  let manual = 0;
  let unknown = 0;
  for (const lead of leads) {
    if (lead.manual || parseAttributionCapture(lead.attributionCapture) === "manual") {
      manual += 1;
      continue;
    }
    if (parseStoredAttribution(lead.attribution, now) || lead.legacySource || lead.legacyMedium || lead.legacyCampaign) {
      recorded += 1;
      continue;
    }
    const capture = parseAttributionCapture(lead.attributionCapture);
    if (capture === "unavailable") unavailable += 1;
    else if (capture === "rejected") rejected += 1;
    else unknown += 1;
  }
  const measurable = leads.length - manual;
  return {
    leads: leads.length,
    recorded,
    unavailable,
    rejected,
    manual,
    unknown,
    coveragePct: measurable > 0 ? percent(recorded, measurable) : "—",
  };
}

export function amsterdamDayStart(day: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const offset = amsterdamOffsetMs(new Date(`${day}T12:00:00Z`));
  const start = new Date(Date.parse(`${day}T00:00:00Z`) - offset);
  return Number.isFinite(start.getTime()) ? start : null;
}

function touchRegels(attribution: Attribution, format: (iso: string) => string): HerkomstRegel[] {
  const first = attribution.first;
  const last = attribution.last;
  const regels: HerkomstRegel[] = [];
  push(regels, "Bron", sourceLabel(first));
  push(regels, "Medium", first.medium);
  push(regels, "Campagne", first.campaign);
  push(regels, "Advertentie/content", first.content);
  push(regels, "Eerste landing", first.landing_page);
  push(regels, "First touch", format(first.clicked_at));
  push(regels, "Last touch", format(last.clicked_at));
  if (attribution.last_non_direct && isDirectTouch(last)) {
    push(regels, "Laatste niet-direct", sourceLabel(attribution.last_non_direct));
  }
  if (sourceLabel(last) && sourceLabel(last) !== sourceLabel(first)) push(regels, "Laatste bron", sourceLabel(last));
  if (last.medium && last.medium !== first.medium) push(regels, "Laatste medium", last.medium);
  if (last.campaign && last.campaign !== first.campaign) push(regels, "Laatste campagne", last.campaign);
  if (last.content && last.content !== first.content) push(regels, "Laatste advertentie", last.content);
  if (last.landing_page && last.landing_page !== first.landing_page) push(regels, "Laatste landing", last.landing_page);
  return regels;
}

function push(regels: HerkomstRegel[], label: string, value: string | null) {
  if (!value) return;
  regels.push({ label, value });
}

function parseTouch(raw: unknown, now: Date): Touch | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const channel = record.channel;
  if (channel !== "utm" && channel !== "click" && channel !== "organic" && channel !== "referral" && channel !== "direct" && channel !== "email") {
    return null;
  }
  if (typeof record.clicked_at !== "string") return null;
  const clicked = Date.parse(record.clicked_at);
  if (!Number.isFinite(clicked)) return null;
  if (clicked > now.getTime() + CLOCK_SKEW_MS) return null;
  return {
    source: clip(record.source, 120),
    medium: clip(record.medium, 120),
    campaign: clip(record.campaign, 120),
    content: clip(record.content, 120),
    term: clip(record.term, 120),
    fbclid: clip(record.fbclid, 200) ? "1" : null,
    gclid: clip(record.gclid, 200) ? "1" : null,
    referrer: httpUrl(record.referrer),
    landing_page: publicAttributionPath(record.landing_page),
    clicked_at: new Date(clicked).toISOString(),
    channel,
  };
}

function externalReferrer(referrer: string, origin: string): string | null {
  const url = httpUrl(referrer);
  if (!url) return null;
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (!host || isOwnHost(host, origin)) return null;
  return url.slice(0, 500);
}

function isOwnHost(host: string, origin: string): boolean {
  if (host === "kopvast.nl" || host.endsWith(".kopvast.nl")) return true;
  try {
    return new URL(origin).hostname.toLowerCase() === host;
  } catch {
    return false;
  }
}

function organicName(host: string): string | null {
  const bare = host.replace(/^www\./, "");
  if (/^google\.[a-z.]+$/.test(bare)) return "google";
  if (bare === "bing.com") return "bing";
  if (bare === "duckduckgo.com") return "duckduckgo";
  if (bare === "ecosia.org") return "ecosia";
  if (bare === "search.yahoo.com" || bare === "yahoo.com") return "yahoo";
  if (bare === "search.brave.com") return "brave";
  return null;
}

function hostname(value: string): string | null {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function httpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const clean = clip(value, 500);
  if (!clean) return null;
  try {
    const url = new URL(clean);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    return (url.origin + "/").slice(0, 500);
  } catch {
    return null;
  }
}

function clip(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const clean = value.replace(/[\u0000-\u001F\u007F<>]/g, "").trim();
  if (!clean) return null;
  return clean.slice(0, max);
}

function slug(value: unknown, max: number): string | null {
  const clean = clip(value, max);
  if (!clean) return null;
  return clean.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9._-]/g, "").slice(0, max) || null;
}

function isClickToken(value: string): boolean {
  return /^[A-Za-z0-9_-]{16,128}$/.test(value);
}

function groupKey(touch: Touch | null): string {
  return [sourceLabel(touch) ?? "Onbekend", touch?.medium ?? "", touch?.campaign ?? ""].join("\u0000");
}

function inRange(iso: string, from: Date | null, to: Date | null): boolean {
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return false;
  if (from && time < from.getTime()) return false;
  if (to && time > to.getTime()) return false;
  return true;
}

function percent(part: number, total: number): string {
  const value = Math.round((part / total) * 1000) / 10;
  return `${value.toFixed(1).replace(".", ",")}%`;
}

function amsterdamOffsetMs(instant: Date): number {
  const name =
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Amsterdam",
      timeZoneName: "shortOffset",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(instant)
      .find((part) => part.type === "timeZoneName")?.value ?? "GMT+1";
  const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
  if (!match) return 60 * 60 * 1000;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3] ?? 0)) * 60 * 1000;
}
