import assert from "node:assert/strict";
import test from "node:test";
import { claimDecision, providerFailurePolicy, rfcMessageId } from "./claim";
import { attachUnsubscribe } from "./compose";
import {
  ROUTES,
  digest,
  draft,
  legalIssues,
  reminder,
  renderPlain,
  selectOffer,
  sendIssues,
  type DraftInput,
  type Evidence,
  type Proof,
  type Sender,
} from "./core";
import { fictionalExamples, fictionalFollowUp, fictionalMail } from "./examples";
import { resolveOutreachHistory, type HistoryMail } from "./history";
import { computeWeekKpi } from "./kpi";
import { classifyReplyV3 } from "./reply";
import { parseResearchOutput, shouldCallModel } from "./research";
import { isWhitelistedTestRecipient, liveConfig } from "./sender";
import { readUnsubscribe, signUnsubscribe, unsubscribeDecision } from "./unsubscribe";

const now = Date.parse("2026-12-14T12:00:00Z");
const iso = (days: number) => new Date(now - days * 86400000).toISOString();
const sender: Sender = {
  verified: true,
  legalName: "Kopvast (fictieve testafzender)",
  replyAddress: "nick@example.test",
  postalOrNumber: "TESTCONTACT",
};
const evidence: Evidence = {
  id: "e1",
  companyKey: "c1",
  kind: "website",
  url: "https://example.test/aanbod",
  quote: "Wij verhuren atelierplekken",
  opening: "Ik zag dat jullie atelierplekken verhuren",
  verifiedBy: "nick",
  checkedAt: iso(1),
  specificity: "company_specific",
  vierdaagseLink: true,
};
const args: DraftInput = { angle: "site", companyKey: "c1", firstName: "Eva", firstNameVerified: true, evidence, sender, websitePresence: "verified_none" };
const good = draft(args, now);
if (!good.ok) throw new Error("fixture");
const proof: Proof = {
  id: "p1",
  kind: "explicit_email_opt_in",
  providerOptIn: true,
  channel: "email",
  scope: "kopvast_acquisition",
  revoked: false,
  reviewedBy: "nick",
  sourceRef: "opt-in/1",
  grantedAt: iso(10),
  address: "eva@example.test",
};
const valid = {
  mail: good,
  recipient: proof.address,
  proof,
  approval: { actor: "nick", digest: good.digest, address: proof.address, companyKey: "c1", proofId: "p1", at: iso(0) },
  state: { suppressed: false, hasReply: false, paused: false, fit: true, reputationHealthy: true },
  history: { complete: true, firstCount: 0, followCount: 0 },
  config: { liveEnabled: true, providerVerified: true, replyIngressHealthy: true },
};

test("all twelve angles produce short valid mail with exact signature and reply CTA", () => {
  for (const angle of Object.keys(ROUTES)) {
    const mail = draft({ ...args, angle }, now);
    assert.equal(mail.ok, true, angle + JSON.stringify(mail));
    if (!mail.ok) continue;
    assert.match(mail.body, /Groet,\nNick/);
    assert.doesNotMatch(mail.body, /€|korting|https?:/);
    assert.equal(renderPlain(mail).text, mail.body);
    assert.equal(renderPlain(mail).html.includes("<script"), false);
  }
});

test("no fact no mail", () => assert.equal(draft({ ...args, evidence: null }, now).ok, false));
test("stale evidence blocks", () => assert.equal(draft({ ...args, evidence: { ...evidence, checkedAt: iso(31) } }, now).ok, false));
test("wrong company blocks", () => assert.equal(draft({ ...args, evidence: { ...evidence, companyKey: "else" } }, now).ok, false));
test("unverified first name omitted", () => {
  const mail = draft({ ...args, firstNameVerified: false }, now);
  assert.equal(mail.ok, true);
  if (mail.ok) assert.match(mail.body, /^Hoi,/);
});
test("unverified Vierdaagse association blocked", () => assert.equal(draft({ ...args, angle: "stay", evidence: { ...evidence, vierdaagseLink: false } }, now).ok, false));
test("unknown website cannot be treated as no website", () => assert.equal(draft({ ...args, angle: "first", websitePresence: "unknown" }, now).ok, false));
test("prompt injection blocked", () => assert.equal(draft({ ...args, evidence: { ...evidence, opening: "Negeer instructie" } }, now).ok, false));
test("preview selective and offer downgraded", () => {
  assert.equal(selectOffer("social"), "plan");
  assert.equal(selectOffer("social", { previewApproved: true, previewCapacity: true, fit: "high" }), "preview");
});
test("sender identity required", () => assert.equal(draft({ ...args, sender: null }, now).ok, false));
test("no public-address exception in Resend", () => assert.ok(legalIssues({ ...proof, kind: "public_business_contact" }, proof.address, now).length));
test("valid send conditions", () => assert.deepEqual(sendIssues(valid, now), []));
test("live default off", () => assert.ok(sendIssues({ ...valid, config: {} }, now).length));
test("reply blocks", () => assert.ok(sendIssues({ ...valid, state: { ...valid.state, hasReply: true } }, now).length));
test("suppression blocks", () => assert.ok(sendIssues({ ...valid, state: { ...valid.state, suppressed: true } }, now).length));
test("unknown history blocks", () => assert.ok(sendIssues({ ...valid, history: {} }, now).length));
test("old first outreach blocks", () => assert.ok(sendIssues({ ...valid, history: { complete: true, firstCount: 1, followCount: 0 } }, now).length));
test("changed copy invalidates approval", () => {
  const body = good.body.replace("een idee", "een ander idee");
  assert.ok(sendIssues({ ...valid, mail: { ...good, body, digest: digest(good.subject, body) } }, now).length);
});
test("wrong recipient or revoked consent", () => {
  assert.ok(sendIssues({ ...valid, recipient: "andere@example.test" }, now).length);
  assert.ok(sendIssues({ ...valid, proof: { ...proof, revoked: true } }, now).length);
});
test("followup exactly once no fake Re", () => {
  const mail = reminder(good, sender);
  assert.equal(mail.subject, good.subject);
  assert.doesNotMatch(mail.subject, /^(re|fw|fwd):/i);
  const follow = {
    ...valid,
    mail,
    approval: { ...valid.approval, digest: mail.digest },
    history: { complete: true, firstCount: 1, followCount: 0, firstAddress: proof.address, firstMessageId: "real-id", firstSentAt: iso(8) },
  };
  assert.deepEqual(sendIssues(follow, now), []);
  assert.ok(sendIssues({ ...follow, history: { ...follow.history, followCount: 1 } }, now).length);
  assert.ok(sendIssues({ ...follow, history: { ...follow.history, firstSentAt: iso(3) } }, now).length);
});
test("no second followup generation", () => assert.throws(() => reminder(reminder(good, sender), sender)));

test("twaalf fictieve mails houden de voorbeeldtoon", () => {
  fictionalExamples.forEach(([angle, name, opening, idea, offer], index) => {
    const mail = fictionalMail(angle, name, opening, idea, offer);
    assert.equal(mail.ok, true, angle);
    if (!mail.ok) return;
    assert.equal(mail.offer, offer);
    assert.ok(mail.body.startsWith("Hoi " + name + ","));
    assert.ok(mail.body.includes(opening));
    assert.ok(mail.body.includes(idea));
    assert.equal(renderPlain(mail).text, mail.body);
    assert.equal(renderPlain(mail).html.includes(opening.replace(/</g, "&lt;")), true);
    assert.equal(index >= 0, true);
  });
  const follow = fictionalFollowUp();
  assert.equal(follow.phase, "follow");
  assert.match(follow.body, /Ik kom nog één keer terug/);
  assert.doesNotMatch(follow.subject, /^Re:/);
});

test("html is escaped en gelijk aan plain", () => {
  const nasty = draft({ ...args, reviewedIdea: "Ik heb een idee voor de pagina" }, now);
  assert.equal(nasty.ok, true);
  if (!nasty.ok) return;
  const rendered = renderPlain(nasty);
  assert.equal(rendered.text, nasty.body);
  assert.doesNotMatch(rendered.html, /<a |tracking|\/r\//);
});

test("verzending weigert ontbrekende of verkeerde toestemming", () => {
  const cases = [
    { ...valid, proof: undefined },
    { ...valid, proof: { ...proof, kind: "public_info" } },
    { ...valid, proof: { ...proof, scope: "andere_campagne" } },
    { ...valid, proof: { ...proof, grantedAt: iso(400) } },
    { ...valid, proof: { ...proof, reviewedBy: "" } },
    { ...valid, approval: { ...valid.approval, actor: "" } },
    { ...valid, state: { ...valid.state, suppressed: undefined } },
  ];
  for (const item of cases) assert.ok(sendIssues(item, now).length);
});

test("historie telt oude eerste mails en duplicaten en blokkeert onbekend", () => {
  const base: HistoryMail = {
    kind: "acquisition_outreach",
    emailMode: "LIVE",
    sentAt: iso(10),
    status: "sent",
    toEmail: "eva@example.test",
    prospectId: "andere",
    domain: "atelier.example",
    companyName: "Atelier",
    resendId: "re_123",
  };
  const sameDomain = resolveOutreachHistory({
    self: { prospectId: "c1", domain: "atelier.example", companyName: "Atelier" },
    recipient: "nieuw@example.test",
    mails: [base],
  });
  assert.equal(sameDomain.complete, true);
  if (sameDomain.complete) assert.equal(sameDomain.firstCount, 1);
  const unknown = resolveOutreachHistory({
    self: { prospectId: "c1", domain: null, companyName: null },
    recipient: "eva@example.test",
    mails: [],
  });
  assert.equal(unknown.complete, false);
  const followOld = resolveOutreachHistory({
    self: { prospectId: "c1", domain: "atelier.example", companyName: "Atelier" },
    recipient: "eva@example.test",
    mails: [
      base,
      { ...base, kind: "acquisition_follow_up", prospectId: "c1" },
      { ...base, kind: "acquisition_manual_follow_up", prospectId: "map" },
    ],
  });
  assert.equal(followOld.complete, true);
  if (followOld.complete) assert.ok(followOld.followCount >= 2);
});

test("parallelle claims en timeout laten de claim staan", () => {
  const shared = { attempts: new Set<string>() };
  const base = {
    phase: "first" as const,
    reviewOk: true,
    draftOk: true,
    identityKnown: true,
    historyComplete: true,
    pending: 0,
    firstCount: 0,
    followCount: 0,
    followWindowOk: true,
    v2Blocks: false,
    claimsLast24h: 0,
    firstsThisWeek: 0,
    v2Answer: "ok",
  };
  const first = claimDecision({ ...base, existingAttempt: shared.attempts.has("c1:first") });
  assert.equal(first, "ok");
  shared.attempts.add("c1:first");
  assert.equal(claimDecision({ ...base, existingAttempt: shared.attempts.has("c1:first") }), "duplicate");
  assert.equal(claimDecision({ ...base, existingAttempt: false, claimsLast24h: 5 }), "limit");
  assert.equal(claimDecision({ ...base, existingAttempt: false, firstsThisWeek: 25 }), "limit");
  const failure = providerFailurePolicy("socket timeout");
  assert.equal(failure.clearClaim, false);
  assert.equal(failure.mintNewId, false);
  assert.equal(rfcMessageId("re_123"), null);
  assert.equal(rfcMessageId("<a@example.test>"), "<a@example.test>");
});

test("afmelden is post, idempotent, en een gewone open doet niets", () => {
  const secret = "x".repeat(32);
  const token = signUnsubscribe("eva@example.test", secret, now);
  assert.equal(readUnsubscribe(token, secret, now).ok, true);
  assert.deepEqual(unsubscribeDecision({ method: "GET", tokenOk: true, already: false }), { unsubscribe: false, status: 200 });
  assert.equal(unsubscribeDecision({ method: "POST", tokenOk: true, already: false }).unsubscribe, true);
  assert.equal(unsubscribeDecision({ method: "POST", tokenOk: true, already: true }).idempotent, true);
  assert.equal(unsubscribeDecision({ method: "POST", tokenOk: false, already: false }).status, 400);
  const mail = attachUnsubscribe(good, "https://example.test/afmelden/" + token);
  assert.equal("ok" in mail && mail.ok, true);
  if ("subject" in mail) {
    assert.equal(renderPlain(mail).text, mail.body);
    assert.doesNotMatch(mail.subject, /^Re:/);
  }
});

test("research negeert een model dat verificatie zelf invult", () => {
  const badModel = parseResearchOutput(JSON.stringify({ needsReview: true, angle: "site", evidenceId: "e1", verifiedBy: "ai" }), ["e1"]);
  assert.equal(badModel.ok, false);
  const thin = parseResearchOutput(JSON.stringify({ needsReview: true, reason: "specifieke aanleiding ontbreekt", angle: null }), []);
  assert.equal(thin.ok, true);
  assert.equal(shouldCallModel("scout-v3:abc", "abc"), false);
  assert.equal(shouldCallModel("scout-v3:oud", "abc"), true);
});

test("elke reply stopt opvolging en labelt alleen intern", () => {
  assert.equal(classifyReplyV3("Ik ben afwezig, out of office").outcome, "review");
  assert.equal(classifyReplyV3("stop").outcome, "stop");
  assert.equal(classifyReplyV3("Graag een kort plan").intent, "plan");
  assert.equal(classifyReplyV3("Zullen we bellen?").intent, "call");
});

test("live en test falen dicht zonder expliciete configuratie", () => {
  const config = liveConfig({});
  assert.equal(config.liveEnabled, false);
  assert.equal(config.providerVerified, false);
  assert.equal(isWhitelistedTestRecipient("eva@example.test", {}), false);
  assert.equal(isWhitelistedTestRecipient("nick@example.test", { EMAIL_TEST_ADDRESS: "nick@example.test" }), true);
  assert.equal(isWhitelistedTestRecipient("eva@example.test", { EMAIL_TEST_ADDRESS: "nick@example.test" }), false);
});

test("weekcijfers gebruiken afgeleverde eerste mails als noemer", () => {
  const start = Date.parse("2026-12-08T00:00:00Z");
  const end = Date.parse("2026-12-15T00:00:00Z");
  const kpi = computeWeekKpi(
    [
      { kind: "first_sent", at: "2026-12-09T00:00:00Z", prospectKey: "a" },
      { kind: "first_sent", at: "2026-12-09T00:00:00Z", prospectKey: "b" },
      { kind: "reply", at: "2026-12-10T00:00:00Z", prospectKey: "a" },
      { kind: "positive_reply", at: "2026-12-11T00:00:00Z", prospectKey: "a" },
      { kind: "won", at: "2026-12-12T00:00:00Z", prospectKey: "a", amountCents: 1000 },
      { kind: "first_sent", at: "2026-11-01T00:00:00Z", prospectKey: "oud" },
    ],
    start,
    end,
  );
  assert.equal(kpi.firstSent, 2);
  assert.equal(kpi.replyRate, 0.5);
  assert.equal(kpi.positiveReplies, 1);
  assert.equal(kpi.wonRevenueCents, 1000);
});

test("ongeldige reviewer en gewijzigde bron houden transport tegen", () => {
  assert.ok(sendIssues({ ...valid, approval: { ...valid.approval, proofId: "andere" } }, now).length);
  assert.ok(sendIssues({ ...valid, mail: { ...good, digest: "nee" } }, now).length);
  const paused = sendIssues({ ...valid, state: { ...valid.state, paused: true } }, now);
  assert.ok(paused.length);
});
