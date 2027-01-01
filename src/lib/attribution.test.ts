import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  applyVisit,
  attributionExpired,
  classifyVisit,
  herkomstBlok,
  herkomstKort,
  legacyUtm,
  measurementReport,
  normalizeMedium,
  normalizeSource,
  parseAttribution,
  parseStoredAttribution,
  type Attribution,
  type ReportEvent,
  type ReportLead,
  type Touch,
  type VisitInput,
} from "./attribution";

const VISITOR = "a".repeat(64);
const SESSION = "abc123def4567890";
const DAY1 = new Date("2026-10-31T17:42:00.000Z");
const DAY2 = new Date("2026-11-01T19:14:00.000Z");
const ORIGIN = "https://www.kopvast.nl";

function visit(search: string, extra: Partial<VisitInput> = {}, now = DAY1): Touch {
  return classifyVisit({ search, referrer: "", landing: "/", origin: ORIGIN, now, ...extra });
}

function ids(sessionId = SESSION) {
  return { visitorId: VISITOR, sessionId };
}

function facebook(now = DAY1): Attribution {
  return applyVisit(
    null,
    visit("?utm_source=Facebook&utm_medium=paid_social&utm_campaign=test_campaign&utm_content=video_a", {}, now),
    now,
    ids()
  );
}

test("normaliseert UTM-bron en medium centraal", () => {
  assert.equal(normalizeSource("FB"), "facebook");
  assert.equal(normalizeSource("Google Ads"), "google");
  assert.equal(normalizeMedium("PPC"), "cpc");
  assert.equal(normalizeMedium("paid-social"), "paid_social");
});

test("campagne wordt first en last touch", () => {
  const stored = facebook();
  assert.equal(stored.first.source, "facebook");
  assert.equal(stored.first.medium, "paid_social");
  assert.equal(stored.first.campaign, "test_campaign");
  assert.equal(stored.last.campaign, stored.first.campaign);
  const blok = herkomstBlok({ attribution: stored, attributionCapture: "recorded" }, (iso) => iso, DAY2);
  assert.equal(blok.status, "Gemeten");
  assert.equal(blok.regels.find((regel) => regel.label === "Bron")?.value, "facebook");
  assert.equal(blok.regels.find((regel) => regel.label === "Campagne")?.value, "test_campaign");
});

test("direct bezoek laat de campagne staan", () => {
  const later = applyVisit(facebook(), visit("", { landing: "/contact" }, DAY2), DAY2, ids("nieuwe-sessie-xx"));
  assert.equal(later.first.campaign, "test_campaign");
  assert.equal(later.last.campaign, "test_campaign");
  assert.equal(later.last_non_direct?.campaign, "test_campaign");
});

test("een nieuwe campagne wordt alleen last touch", () => {
  const later = applyVisit(
    facebook(),
    visit("?utm_source=instagram&utm_medium=paid_social&utm_campaign=campagne_b", {}, DAY2),
    DAY2,
    ids("instagram-sessie")
  );
  assert.equal(later.first.source, "facebook");
  assert.equal(later.last.source, "instagram");
  assert.equal(legacyUtm(later).utm_campaign, "campagne_b");
  assert.equal(herkomstKort({ attribution: later }, DAY2), "facebook · test_campaign · laatste instagram");
});

test("organisch, referral, klik-id en eigen domein worden geclassificeerd", () => {
  const google = visit("", { referrer: "https://www.google.nl/search?q=kopvast" });
  assert.equal(google.channel, "organic");
  assert.equal(google.source, "google");

  const site = visit("", { referrer: "https://example.com/artikel" });
  assert.equal(site.channel, "referral");
  assert.equal(site.source, "example.com");

  const facebookClick = visit("?fbclid=IwAR123");
  assert.equal(facebookClick.channel, "click");
  assert.equal(facebookClick.fbclid, "1");
  assert.equal(facebookClick.source, null);

  const googleClick = visit("?gclid=Cj0KCQ");
  assert.equal(googleClick.gclid, "1");

  const own = visit("", { referrer: "https://www.kopvast.nl/websites" });
  assert.equal(own.channel, "direct");
});

test("acquisitiemail met kliktoken is een e-mailbron", () => {
  const mail = visit("?t=abcdefghijklmnopqrstuv");
  assert.equal(mail.channel, "email");
  assert.equal(mail.source, "kopvast");
  assert.equal(mail.medium, "email");
  assert.equal(mail.campaign, "acquisitie");
});

test("een verlopen first touch begint opnieuw, een opgeslagen lead blijft leesbaar", () => {
  const old = facebook(new Date("2026-01-01T10:00:00.000Z"));
  const now = new Date("2026-06-01T10:00:00.000Z");
  assert.equal(attributionExpired(old, now), true);
  assert.equal(parseAttribution(old, now), null);
  assert.ok(parseStoredAttribution(old, now));
});

test("attributiestatus onderscheidt handmatig, mislukt en niet beschikbaar", () => {
  assert.equal(herkomstBlok({ attributionCapture: "manual" }).status, "Handmatig, geen websiteherkomst");
  assert.match(herkomstBlok({ attributionCapture: "rejected" }).toelichting ?? "", /Technisch mislukt/);
  assert.match(herkomstBlok({ attributionCapture: "unavailable" }).toelichting ?? "", /niet beschikbaar/);
});

test("funnel telt landingen, formulierstarts en aanvragen", () => {
  const stored = facebook();
  const events: ReportEvent[] = [
    landing("sessie-aaaaaaa", stored, DAY1),
    landing("sessie-aaaaaaa", stored, DAY1),
    { createdAt: DAY1.toISOString(), event: "form_started", sessionId: "sessie-aaaaaaa", visitorId: VISITOR, path: "/contact", attribution: stored },
    landing("sessie-bbbbbbb", applyVisit(null, visit(""), DAY2, { visitorId: "b".repeat(64), sessionId: "sessie-bbbbbbb" }), DAY2),
  ];
  const leads: ReportLead[] = [
    { id: "lead-1", createdAt: DAY1.toISOString(), attribution: stored, attributionCapture: "recorded" },
    { id: "lead-2", createdAt: DAY2.toISOString(), attribution: null, attributionCapture: "manual", manual: true },
  ];
  const report = measurementReport({ events, leads, from: null, to: null, now: DAY2 });
  assert.equal(report.sessions, 2);
  assert.equal(report.funnel.formStarted, 1);
  assert.equal(report.funnel.submitted, 1);
  assert.equal(report.funnel.conversion, "50,0%");
  assert.equal(report.coverage.recorded, 1);
  assert.equal(report.coverage.manual, 1);
  assert.equal(report.firstTouch.find((row) => row.campaign === "test_campaign")?.leads, 1);
});

test("de migratie is additief en bewaart geen IP-adres", () => {
  const sql = readFileSync(new URL("../../supabase/migrations/20270101043000_kopvast_measurement.sql", import.meta.url), "utf8");
  assert.match(sql, /ADD COLUMN IF NOT EXISTS attribution jsonb/);
  assert.match(sql, /kopvast_measurement_events/);
  assert.match(sql, /FORCE ROW LEVEL SECURITY/);
  assert.doesNotMatch(sql, /ip_address|inet/i);
  assert.doesNotMatch(sql, /delete from inbound_leads/i);
});

function landing(sessionId: string, attribution: Attribution, now: Date): ReportEvent {
  return {
    createdAt: now.toISOString(),
    event: "landing",
    sessionId,
    visitorId: attribution.visitor_id,
    path: "/",
    attribution,
  };
}
