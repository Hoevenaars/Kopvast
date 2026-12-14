import type { SupabaseClient } from "@supabase/supabase-js";
import { copyIssues } from "./acquisition/angles";
import { reserveReasonText } from "./acquisition/strategy";
import { site } from "./site";
import { Resend } from "resend";
import { fromAddress } from "./email";
import { refreshClient } from "./refresh";
import { addSuppression } from "./suppression";
import { getTestEmail, resolveEmailSettings } from "./email-mode";
import { prepareTrackedAcquisitionEmail, prepareTrackedShortAcquisitionEmail } from "./acquisition-clicks";
import { rfcMessageId } from "./acquisition/scout-v3/claim";
import { headersFor, unsubscribeLinkIn } from "./acquisition/scout-v3/compose";
import { scoutV3LiveIssues } from "./acquisition/scout-v3/gate";
import { queueScoutV3FollowUpReviews, invalidateScoutReview, storeNeedsEvidenceDraft } from "./acquisition/scout-v3/persist";
import { renderPlain } from "./acquisition/scout-v3/core";
import { isScoutV3Body } from "./acquisition/scout-v3/render";
import { isWhitelistedTestRecipient } from "./acquisition/scout-v3/sender";
import { fallbackAcquisitionMail, type MailFinding } from "./acquisition-mail";
import { DUPLICATE_EMAIL_CONTENT_ERROR, findDuplicatedAcquisitionContent } from "@/emails/acquisition-outreach-copy";
import { logProspectActivity } from "./acquisition-activity";
import { loadProspectDetail, type ProspectDetail, type ProspectMail } from "./acquisition";
import {
  ACTIVITY,
  BLOCKING_CONTACT_STATUSES,
  CONTACT_STATUSES_ALLOWED_TO_SEND,
  MAIL_PROMPT_VERSION,
  SCOUT_MAIL_PROMPT_VERSION,
  SCOUT_MAIL_TEMPLATE_VERSION,
  type ProductFit,
} from "./acquisition-constants";
import { explicitOfferPriceInText } from "./acquisition-start";
import { parseStoredPersonalApproach } from "./acquisition/outreach-policy";
import { isStructuredAcquisitionBody } from "./mail-body";
import { isEmail, normalizeEmail } from "./product";
import {
  findingsFromManualReasons,
  mailHasFindings,
  MANUAL_REASONS_PROMPT_VERSION,
  parseManualReasonCategories,
} from "./acquisition/manual-reasons";
import { cancelPendingAutoFollowUp, followUpChoicePrice, isShortAcquisitionKind } from "./acquisition/follow-up";
import { isUnreachableProspect, isUnreachableSiteMail } from "./acquisition/unreachable-site-mail";

export const TEST_MAIL_IDEMPOTENCY_WINDOW_MS = 15_000;

export function testMailIdempotencyKey(mailId: string, at = Date.now()) {
  return `acquisition-test/${mailId}/${Math.floor(at / TEST_MAIL_IDEMPOTENCY_WINDOW_MS)}`;
}

export function isScoutCaptureMail(
  mail: { prompt_version?: string | null; template_version?: string | null } | null | undefined
) {
  if (!mail) return false;
  return mail.prompt_version === SCOUT_MAIL_PROMPT_VERSION || mail.template_version === SCOUT_MAIL_TEMPLATE_VERSION;
}

export type PreSendIssue = { code: string; message: string };

export function evaluatePreSend(input: {
  prospect: ProspectDetail;
  mail: ProspectMail | null;
  live: boolean;
  auto?: boolean;
}): PreSendIssue[] {
  const issues: PreSendIssue[] = [];
  if (!input.prospect) issues.push({ code: "missing_prospect", message: "Prospect ontbreekt." });
  const email = input.prospect.contact?.email;
  if (!email) issues.push({ code: "missing_email", message: "Er is geen e-mailadres gekoppeld." });
  else if (!isEmail(email)) issues.push({ code: "invalid_email", message: "Het e-mailadres is ongeldig." });
  if (input.prospect.do_not_contact || input.prospect.contact?.do_not_contact) {
    issues.push({ code: "do_not_contact", message: "Dit contact staat op niet-benaderen." });
  }
  if (BLOCKING_CONTACT_STATUSES.includes(input.prospect.contact_status)) {
    issues.push({ code: "contact_blocked", message: "De contactstatus blokkeert verzending." });
  }
  if (email && !CONTACT_STATUSES_ALLOWED_TO_SEND.includes(input.prospect.contact_status) && input.live) {
    if (!issues.some((item) => item.code === "contact_blocked")) {
      issues.push({ code: "contact_rule", message: "De contactregel staat LIVE verzending niet toe." });
    }
  }
  if (input.prospect.suppression) {
    issues.push({
      code: "suppressed",
      message: `Verzending geblokkeerd (${input.prospect.suppression.reason}).`,
    });
  }
  if (input.prospect.auto_outreach_blocked && input.live) {
    issues.push({ code: "auto_blocked", message: "Verdere outreach is geblokkeerd na de laatste reactie." });
  }
  if (!input.mail) issues.push({ code: "missing_mail", message: "Er is nog geen acquisitiemail." });
  if (input.mail && !input.mail.subject?.trim()) issues.push({ code: "missing_subject", message: "De mail heeft geen onderwerp." });
  if (input.mail && !input.mail.body_text?.trim()) issues.push({ code: "missing_body", message: "De mail heeft geen inhoud." });
  if (input.mail?.body_text && findDuplicatedAcquisitionContent(input.mail.body_text)) {
    issues.push({ code: "duplicated_content", message: DUPLICATE_EMAIL_CONTENT_ERROR });
  }
  if (input.live && input.mail) {
    for (const message of copyIssues(input.mail.subject ?? "", input.mail.body_text ?? "")) {
      issues.push({ code: "copy", message });
    }
  }
  const used = input.mail?.findings_used;
  const hasFindings = Array.isArray(used) ? used.length > 0 : Boolean(used);
  const scoutCapture = isScoutCaptureMail(input.mail);
  const scoutV3 = input.mail?.template_version === "scout-v3" || input.mail?.prompt_version === "scout-v3";
  const shortFollowUp = isShortAcquisitionKind(input.mail?.kind);
  const websiteUrl = "website_url" in input.prospect ? input.prospect.website_url : undefined;
  const personalNoWebsite =
    input.mail?.prompt_version === MAIL_PROMPT_VERSION && typeof websiteUrl === "string" && websiteUrl.trim() === "";
  const unreachable =
    isUnreachableSiteMail(input.mail?.body_text) ||
    (isUnreachableProspect({
      status: input.prospect.status,
      scanStatus: input.prospect.scan?.status,
      scanError: input.prospect.scan?.error_message,
    }) &&
      !hasFindings &&
      input.mail?.prompt_version !== MANUAL_REASONS_PROMPT_VERSION);
  if (input.mail && !input.mail.scan_id && !unreachable && !hasFindings && !scoutCapture && !shortFollowUp && !personalNoWebsite && !scoutV3) {
    issues.push({ code: "missing_scan", message: "De mail is niet aan een scan gekoppeld." });
  }
  if (input.auto && !unreachable && input.mail && !hasFindings) {
    issues.push({ code: "missing_findings", message: "Er zijn geen gebruikte findings bij deze mail." });
  }
  if (input.live && input.mail && ["queued", "sent", "delivered"].includes(input.mail.status)) {
    issues.push({ code: "duplicate_send", message: "Deze mail is al verzonden of staat in de wachtrij." });
  }
  return issues;
}

function renderFailure(error: unknown) {
  return {
    ok: false as const,
    message: error instanceof Error ? error.message : DUPLICATE_EMAIL_CONTENT_ERROR,
  };
}

export async function storeGeneratedMail(
  supabase: SupabaseClient,
  input: {
    prospectId: string;
    contactId?: string | null;
    scanId: string | null;
    analysisId?: string | null;
    companyName?: string | null;
    domain: string;
    fit: ProductFit;
    findings: MailFinding[];
    place?: string | null;
    actorType?: "system" | "agent" | "human";
    actorId?: string;
  }
) {
  return storeNeedsEvidenceDraft(supabase, {
    prospectId: input.prospectId,
    contactId: input.contactId,
    domain: input.domain,
    actorType: input.actorType,
    actorId: input.actorId,
  });
}

export async function storeUnreachableSiteMail(
  supabase: SupabaseClient,
  input: {
    prospectId: string;
    contactId?: string | null;
    scanId?: string | null;
    companyName?: string | null;
    domain: string;
    actorType?: "system" | "agent" | "human";
    actorId?: string;
  }
) {
  return storeNeedsEvidenceDraft(supabase, {
    prospectId: input.prospectId,
    contactId: input.contactId,
    domain: input.domain,
    actorType: input.actorType,
    actorId: input.actorId,
  });
}

export async function ensureUnreachableSiteMail(
  prospectId: string,
  actorEmail: string,
  input?: { replaceDraft?: boolean }
) {
  const supabase = refreshClient();
  if (!supabase) return { ok: false as const, message: "Website Refresh is niet geconfigureerd." };
  const detail = await loadProspectDetail(prospectId);
  if (!detail) return { ok: false as const, message: "Prospect niet gevonden." };
  if (!detail.contact?.email) return { ok: false as const, message: "Voeg eerst een e-mailadres toe." };
  if (
    !isUnreachableProspect({
      status: detail.status,
      scanStatus: detail.scan?.status,
      scanError: detail.scan?.error_message,
    })
  ) {
    return { ok: false as const, message: "Deze mail is bedoeld als de website niet bereikbaar is." };
  }
  if (detail.mail && ["queued", "sent", "delivered"].includes(detail.mail.status)) {
    return { ok: true as const, mailId: detail.mail.id, existing: true };
  }
  if (detail.mail?.status === "draft" && !input?.replaceDraft) {
    return { ok: true as const, mailId: detail.mail.id, existing: true };
  }
  if (detail.mail?.status === "draft") {
    await supabase
      .from("email_messages")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", detail.mail.id)
      .eq("status", "draft");
  }
  const mailId = await storeUnreachableSiteMail(supabase, {
    prospectId,
    contactId: detail.contact.id,
    scanId: detail.scan?.id ?? null,
    companyName: detail.company_name,
    domain: detail.domain,
    actorType: "human",
    actorId: actorEmail,
  });
  if (!mailId) return { ok: false as const, message: "De mail klaarzetten is mislukt." };

  const { upsertDraft } = await import("@/lib/scout/leads");
  const { NEEDS_EVIDENCE_BODY, NEEDS_EVIDENCE_SUBJECT } = await import("./acquisition/scout-v3/status");
  const { data: scoutLead } = await supabase
    .from("scout_leads")
    .select("id")
    .eq("prospect_id", prospectId)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (scoutLead?.id) {
    await upsertDraft(scoutLead.id, { subject: NEEDS_EVIDENCE_SUBJECT, message: NEEDS_EVIDENCE_BODY });
  }

  return { ok: true as const, mailId, existing: false };
}

async function cancelDraftMail(supabase: SupabaseClient, mailId: string) {
  await supabase
    .from("email_messages")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("id", mailId)
    .eq("status", "draft");
}

async function persistManualFindings(
  supabase: SupabaseClient,
  input: { prospectId: string; scanId?: string | null; findings: MailFinding[] }
) {
  const { error } = await supabase.from("findings").insert(
    input.findings.map((finding) => ({
      prospect_id: input.prospectId,
      scan_id: input.scanId ?? null,
      category: finding.category,
      finding_type: finding.finding_type,
      title: finding.title,
      description: finding.description,
      severity: finding.severity,
      confidence: finding.confidence ?? 0.7,
      evidence_type: "manual",
      evidence_reference: "handmatig-bekeken",
      created_by: "system",
    }))
  );
  if (error) console.error("[kopvast] Handmatige findings opslaan mislukt", error.message);
}

export async function storeManualReasonsMail(
  supabase: SupabaseClient,
  input: {
    prospectId: string;
    contactId?: string | null;
    scanId?: string | null;
    companyName?: string | null;
    domain: string;
    fit: ProductFit;
    findings: MailFinding[];
    place?: string | null;
    actorEmail: string;
  }
) {
  return storeNeedsEvidenceDraft(supabase, {
    prospectId: input.prospectId,
    contactId: input.contactId,
    domain: input.domain,
    actorType: "human",
    actorId: input.actorEmail,
  });
}

export async function generateManualReasonsMail(input: {
  prospectId: string;
  reasons: string[];
  actorEmail: string;
}) {
  const supabase = refreshClient();
  if (!supabase) return { ok: false as const, message: "Website Refresh is niet geconfigureerd." };
  const parsed = parseManualReasonCategories(input.reasons);
  if (!parsed.ok) return parsed;
  const detail = await loadProspectDetail(input.prospectId);
  if (!detail) return { ok: false as const, message: "Prospect niet gevonden." };
  if (!detail.contact?.email) return { ok: false as const, message: "Voeg eerst een e-mailadres toe." };
  if (detail.mail && ["queued", "sent", "delivered"].includes(detail.mail.status)) {
    return { ok: false as const, message: "Deze mail is al verzonden of staat in de wachtrij." };
  }
  if (detail.mail?.status === "draft") await cancelDraftMail(supabase, detail.mail.id);

  const findings = findingsFromManualReasons(parsed.categories);
  await persistManualFindings(supabase, {
    prospectId: detail.id,
    scanId: detail.scan?.id ?? null,
    findings,
  });

  const mailId = await storeManualReasonsMail(supabase, {
    prospectId: detail.id,
    contactId: detail.contact.id,
    scanId: detail.scan?.id ?? null,
    companyName: detail.company_name,
    domain: detail.domain,
    fit: detail.product_fit ?? "REVIEW_REQUIRED",
    findings,
    actorEmail: input.actorEmail,
  });
  if (!mailId) return { ok: false as const, message: "De mail klaarzetten is mislukt." };
  return { ok: true as const, mailId };
}

export async function generateAndSendManualReasonsMail(input: {
  prospectId: string;
  reasons: string[];
  actorEmail: string;
}) {
  const generated = await generateManualReasonsMail(input);
  if (!generated.ok) return generated;
  return {
    ok: false as const,
    message: "Automatisch verzenden staat uit. Bevestig een aanleiding in Scout V3.",
    mailId: generated.mailId,
  };
}

export async function regenerateProspectMail(prospectId: string, actorEmail: string) {
  const supabase = refreshClient();
  if (!supabase) return { ok: false as const, message: "Website Refresh is niet geconfigureerd." };
  const detail = await loadProspectDetail(prospectId);
  const failedScan = isUnreachableProspect({
    status: detail?.status,
    scanStatus: detail?.scan?.status,
    scanError: detail?.scan?.error_message,
  });
  if (failedScan && detail && (detail.findings.length || mailHasFindings(detail.mail))) {
    if (detail.mail?.status === "draft") await cancelDraftMail(supabase, detail.mail.id);
    const id = await storeManualReasonsMail(supabase, {
      prospectId,
      contactId: detail.contact?.id,
      scanId: detail.scan?.id ?? null,
      companyName: detail.company_name,
      domain: detail.domain,
      fit: detail.product_fit ?? "REVIEW_REQUIRED",
      findings: detail.findings.length ? detail.findings : (detail.mail?.findings_used as MailFinding[]) ?? [],
      actorEmail,
    });
    if (!id) return { ok: false as const, message: "Opnieuw genereren is mislukt." };
    return { ok: true as const };
  }
  if (failedScan) {
    return ensureUnreachableSiteMail(prospectId, actorEmail, { replaceDraft: true });
  }
  if (detail && !detail.website_url?.trim()) {
    if (detail.mail?.status === "draft") {
      await supabase
        .from("email_messages")
        .update({ status: "cancelled", cancelled_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("id", detail.mail.id)
        .eq("status", "draft");
    }
    const id = await storeGeneratedMail(supabase, {
      prospectId,
      contactId: detail.contact?.id,
      scanId: null,
      analysisId: null,
      companyName: detail.company_name,
      domain: detail.domain,
      fit: detail.product_fit ?? "REVIEW_REQUIRED",
      findings: [],
      place: detail.city,
      actorType: "human",
      actorId: actorEmail,
    });
    if (!id) return { ok: false as const, message: "Opnieuw genereren is mislukt." };
    return { ok: true as const };
  }
  if (!detail?.scan) return { ok: false as const, message: "Er is nog geen scan om een mail op te baseren." };
  if (detail.mail?.status === "draft") {
    await supabase
      .from("email_messages")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", detail.mail.id)
      .eq("status", "draft");
  }
  const id = await storeGeneratedMail(supabase, {
    prospectId,
    contactId: detail.contact?.id,
    scanId: detail.scan.id,
    analysisId: detail.mail?.analysis_id,
    companyName: detail.company_name,
    domain: detail.domain,
    fit: detail.product_fit ?? "REVIEW_REQUIRED",
    findings: detail.findings,
    place: detail.city,
    actorType: "human",
    actorId: actorEmail,
  });
  if (!id) return { ok: false as const, message: "Opnieuw genereren is mislukt." };
  return { ok: true as const };
}

export async function saveProspectMailDraft(input: {
  prospectId: string;
  mailId: string;
  subject: string;
  body: string;
  actorEmail: string;
  approach?: unknown;
  reviewed?: boolean;
}) {
  const supabase = refreshClient();
  if (!supabase) return { ok: false as const, message: "Website Refresh is niet geconfigureerd." };
  const subject = input.subject.trim();
  const body = input.body.trim();
  if (!subject || !body) return { ok: false as const, message: "Onderwerp en tekst zijn verplicht." };

  const detail = await loadProspectDetail(input.prospectId);
  if (!detail) return { ok: false as const, message: "Prospect niet gevonden." };
  const existing = detail.mails.find((item) => item.id === input.mailId);
  const shortFollowUp = isShortAcquisitionKind(existing?.kind);
  let html: string;
  let text = body;
  try {
    const prepared = shortFollowUp
      ? await prepareTrackedShortAcquisitionEmail({
          prospectId: input.prospectId,
          mailId: input.mailId,
          domain: detail.domain,
          companyName: detail.company_name,
          subject,
          body,
          offerPrice: explicitOfferPriceInText(body) ?? followUpChoicePrice({ fit: detail.product_fit, place: detail.city }),
        })
      : await prepareTrackedAcquisitionEmail({
          prospectId: input.prospectId,
          mailId: input.mailId,
          domain: detail.domain,
          companyName: detail.company_name,
          subject,
          body,
        });
    html = prepared.html;
    text = isStructuredAcquisitionBody(body) ? prepared.text : body;
  } catch (error) {
    return renderFailure(error);
  }
  const { error } = await supabase
    .from("email_messages")
    .update({
      subject,
      body_text: text,
      body_html: html,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.mailId)
    .eq("prospect_id", input.prospectId)
    .eq("status", "draft");
  if (error) return { ok: false as const, message: error.message };
  await invalidateScoutReview(supabase, input.mailId);
  const approach = parseStoredPersonalApproach({ approach: input.approach });
  await logProspectActivity(supabase, {
    prospectId: input.prospectId,
    eventType: ACTIVITY.MAIL_EDITED,
    actorType: "human",
    actorId: input.actorEmail,
    metadata: {
      mailId: input.mailId,
      ...(approach ? { approach } : {}),
      ...(input.reviewed ? { reviewed: true } : {}),
    },
  });
  return { ok: true as const };
}

async function sendViaResend(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey: string;
  replyTo?: string;
  headers?: Record<string, string>;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false as const, message: "RESEND_API_KEY ontbreekt." };
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send(
    {
      from: fromAddress(),
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo || site.email,
      headers: input.headers,
    },
    { idempotencyKey: input.idempotencyKey }
  );
  if (error) return { ok: false as const, message: error.message };
  return { ok: true as const, id: data?.id };
}

export async function sendProspectTestMail(input: { prospectId: string; mailId: string; actorEmail: string }) {
  const supabase = refreshClient();
  if (!supabase) return { ok: false as const, message: "Website Refresh is niet geconfigureerd." };
  const detail = await loadProspectDetail(input.prospectId);
  if (!detail) return { ok: false as const, message: "Prospect niet gevonden." };
  const mail = detail.mails.find((item) => item.id === input.mailId);
  if (!mail) return { ok: false as const, message: "Concept niet gevonden." };
  if (mail.template_version !== "scout-v3" || !isScoutV3Body(mail.body_text)) {
    return { ok: false as const, message: "Alleen een Scout V3-concept kan naar het testadres." };
  }
  const issues = evaluatePreSend({ prospect: detail, mail, live: false }).filter(
    (item) => !["duplicate_send", "auto_blocked", "contact_rule"].includes(item.code)
  );
  if (issues.length) return { ok: false as const, message: issues[0].message };
  const to = await getTestEmail();
  if (!to || !isWhitelistedTestRecipient(to)) return { ok: false as const, message: "Test alleen naar een vast testadres." };
  const intended = detail.contact?.email ? normalizeEmail(detail.contact.email) : "";
  if (intended && normalizeEmail(to) === intended) return { ok: false as const, message: "Het testadres mag niet het prospectadres zijn." };
  const subject = mail.subject ?? "";
  const body = mail.body_text ?? "";
  let html = "";
  let text = body;
  try {
    const rendered = renderPlain({ subject, body });
    html = rendered.html;
    text = rendered.text;
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Concept ongeldig." };
  }
  if (text !== body) return { ok: false as const, message: "De testpreview wijkt af van het concept." };
  const key = testMailIdempotencyKey(mail.id);
  const useResend = process.env.SCOUT_V3_TEST_TRANSPORT === "resend";
  const sent = useResend
    ? await sendViaResend({ to, subject: `[TEST] ${subject}`, html, text, idempotencyKey: key, headers: headersFor("first", unsubscribeLinkIn(body), null) })
    : { ok: true as const, id: null as string | null };
  if (!sent.ok) return sent;
  await supabase.from("email_messages").insert({
    prospect_id: detail.id,
    contact_id: detail.contact?.id ?? null,
    scan_id: mail.scan_id,
    analysis_id: mail.analysis_id,
    kind: "acquisition_test",
    to_email: to,
    intended_to_email: intended || null,
    subject: `[TEST] ${subject}`,
    body_text: text,
    body_html: html,
    status: "sent",
    email_mode: "TEST",
    resend_id: sent.id,
    idempotency_key: key,
    template_version: "scout-v3",
    prompt_version: "scout-v3",
    findings_used: mail.findings_used ?? [],
    provider: useResend ? "resend" : "mock",
    sent_at: new Date().toISOString(),
    attempt_count: 1,
  });
  await logProspectActivity(supabase, {
    prospectId: detail.id,
    eventType: ACTIVITY.TEST_MAIL_SENT,
    actorType: "human",
    actorId: input.actorEmail,
    metadata: { to, transport: useResend ? "resend" : "mock" },
  });
  return { ok: true as const, transport: useResend ? "resend" as const : "mock" as const };
}

export async function sendProspectLiveMail(input: {
  prospectId: string;
  mailId: string;
  actorEmail: string;
  humanReviewed?: boolean;
}) {
  const supabase = refreshClient();
  if (!supabase) return { ok: false as const, message: "Website Refresh is niet geconfigureerd." };
  const detail = await loadProspectDetail(input.prospectId);
  if (!detail) return { ok: false as const, message: "Prospect niet gevonden." };
  const mail = detail.mails.find((item) => item.id === input.mailId);
  if (!mail) return { ok: false as const, message: "Concept niet gevonden." };
  if (process.env.SCOUT_V3_LIVE !== "1") {
    return { ok: false as const, message: "Live-verzending staat uit. Er gaat niets naar dit prospect." };
  }
  if (mail.template_version !== "scout-v3" || !isScoutV3Body(mail.body_text)) {
    return { ok: false as const, message: "Dit is geen Scout V3-concept. Zonder bevestigde aanleiding wordt er niets verstuurd." };
  }
  const issues = evaluatePreSend({ prospect: detail, mail, live: true });
  if (issues.length) return { ok: false as const, message: issues[0].message };
  const settings = await resolveEmailSettings();
  if (settings.mode !== "LIVE") {
    return { ok: false as const, message: "Live-verzending staat uit. Gebruik Test naar mij voor een whitelistadres." };
  }
  const intended = normalizeEmail(detail.contact?.email ?? "");
  const phase = isShortAcquisitionKind(mail.kind) ? "follow" as const : "first" as const;
  const subject = mail.subject ?? "";
  const body = mail.body_text ?? "";
  const gateInput = {
    prospectId: detail.id,
    domain: detail.domain,
    companyName: detail.company_name,
    email: intended,
    mailId: mail.id,
    subject,
    body,
    phase,
    productFit: detail.product_fit,
    outreachPaused: detail.outreach_paused,
  };
  const blocked = await scoutV3LiveIssues(supabase, gateInput);
  if (blocked.length) return { ok: false as const, message: blocked[0] };
  let html = "";
  let text = body;
  try {
    const rendered = renderPlain({ subject, body });
    html = rendered.html;
    text = rendered.text;
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Concept ongeldig." };
  }
  if (text !== body) return { ok: false as const, message: "De preview wijkt af van het goedgekeurde concept." };
  const claim = await supabase.rpc("scout_v3_claim", {
    pid: detail.id,
    mid: mail.id,
    recipient: intended,
    phase_in: phase,
    subject_in: subject,
    body_in: body,
  });
  if (claim.error) return { ok: false as const, message: "De reservering in de database is mislukt. Er is niets verzonden." };
  if (claim.data !== "ok") return { ok: false as const, message: reserveReasonText(String(claim.data)) };
  const again = await scoutV3LiveIssues(supabase, gateInput);
  if (again.length) return { ok: false as const, message: again[0] };
  const idempotencyKey = phase === "follow" ? `acquisition-manual/${mail.id}` : `acquisition-outreach/${mail.id}`;
  const { data: locked, error: lockError } = await supabase
    .from("email_messages")
    .update({
      status: "queued",
      queued_at: new Date().toISOString(),
      send_locked_at: new Date().toISOString(),
      idempotency_key: idempotencyKey,
      email_mode: "LIVE",
      intended_to_email: intended,
      to_email: intended,
      updated_at: new Date().toISOString(),
    })
    .eq("id", mail.id)
    .eq("status", "draft")
    .eq("subject", subject)
    .eq("body_text", body)
    .is("send_locked_at", null)
    .select("id")
    .maybeSingle();
  if (lockError) return { ok: false as const, message: lockError.message };
  if (!locked) return { ok: true as const, skippedDuplicate: true };
  const fresh = await scoutV3LiveIssues(supabase, gateInput);
  if (fresh.length) {
    await supabase.from("email_messages").update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      last_error: fresh[0],
      updated_at: new Date().toISOString(),
    }).eq("id", mail.id).eq("status", "queued");
    return { ok: false as const, message: fresh[0] };
  }
  const sender = (await import("./acquisition/scout-v3/sender")).senderFromEnv();
  const sent = await sendViaResend({
    to: intended,
    subject,
    html,
    text,
    idempotencyKey,
    replyTo: sender?.replyAddress,
    headers: headersFor(phase, unsubscribeLinkIn(body), rfcMessageId(null)),
  });
  if (!sent.ok) {
    const policy = (await import("./acquisition/scout-v3/claim")).providerFailurePolicy(sent.message);
    await supabase.from("email_messages").update({
      status: "failed",
      failed_at: new Date().toISOString(),
      last_error: sent.message,
      updated_at: new Date().toISOString(),
    }).eq("id", mail.id);
    await logProspectActivity(supabase, {
      prospectId: detail.id,
      eventType: ACTIVITY.MAIL_FAILED,
      actorType: "system",
      metadata: { error: sent.message, reconcile: policy.reconcile, clearClaim: policy.clearClaim },
    });
    return { ok: false as const, message: `${sent.message} De claim blijft staan voor handmatige controle.` };
  }
  const sentAt = new Date().toISOString();
  await supabase.from("email_messages").update({
    status: "sent",
    sent_at: sentAt,
    resend_id: sent.id ?? null,
    last_error: null,
    attempt_count: 1,
    body_text: text,
    body_html: html,
    updated_at: sentAt,
  }).eq("id", mail.id);
  await supabase.from("prospects").update({
    mail_status: phase === "first" ? "sent" : detail.mail_status,
    last_contacted_at: sentAt,
    updated_at: sentAt,
  }).eq("id", detail.id);
  await logProspectActivity(supabase, {
    prospectId: detail.id,
    eventType: phase === "follow" ? ACTIVITY.MANUAL_FOLLOW_UP_SENT : ACTIVITY.MAIL_SENT,
    actorType: "human",
    actorId: input.actorEmail,
    metadata: { mailId: mail.id, subject, resendId: sent.id, mode: "LIVE", to: intended },
  });
  return { ok: true as const, mode: "LIVE" as const, to: intended };
}

export async function applyAcquisitionWebhook(input: {
  providerEventId: string;
  emailId?: string;
  type: string;
  payload: unknown;
}) {
  const supabase = refreshClient();
  if (!supabase || !input.emailId) return false;

  const { data: existingEvent } = await supabase
    .from("email_events")
    .select("id")
    .eq("provider_event_id", input.providerEventId)
    .maybeSingle();
  if (existingEvent) return true;

  const { data: message } = await supabase
    .from("email_messages")
    .select("id, prospect_id, contact_id, kind, to_email, intended_to_email")
    .eq("resend_id", input.emailId)
    .maybeSingle();

  await supabase.from("email_events").insert({
    email_message_id: message?.id ?? null,
    resend_id: input.emailId,
    provider_event_id: input.providerEventId,
    event_type: input.type,
    payload: input.payload ?? {},
  });

  if (!message?.prospect_id) return Boolean(message);

  const now = new Date().toISOString();
  if (input.type === "email.delivered") {
    await supabase
      .from("email_messages")
      .update({ status: "delivered", delivered_at: now, updated_at: now })
      .eq("id", message.id);
    await supabase.from("prospects").update({ mail_status: "delivered", updated_at: now }).eq("id", message.prospect_id);
    await logProspectActivity(supabase, {
      prospectId: message.prospect_id,
      eventType: ACTIVITY.MAIL_DELIVERED,
      actorType: "webhook",
      metadata: { emailId: input.emailId },
    });
  }
  if (input.type === "email.bounced") {
    await supabase
      .from("email_messages")
      .update({ status: "bounced", failed_at: now, updated_at: now, last_error: "bounced" })
      .eq("id", message.id);
    await supabase.from("prospects").update({ mail_status: "bounced", updated_at: now }).eq("id", message.prospect_id);
    if (message.contact_id) {
      await supabase
        .from("prospect_contacts")
        .update({ email_verification_status: "BOUNCED", updated_at: now })
        .eq("id", message.contact_id);
    }
    await addSuppression(supabase, {
      email: message.intended_to_email || message.to_email,
      reason: "BOUNCED",
      source: "webhook",
    });
    await logProspectActivity(supabase, {
      prospectId: message.prospect_id,
      eventType: ACTIVITY.MAIL_BOUNCED,
      actorType: "webhook",
      metadata: { emailId: input.emailId },
    });
    await cancelPendingAutoFollowUp(message.prospect_id, "bounced");
  }
  if (input.type === "email.failed") {
    await supabase
      .from("email_messages")
      .update({ status: "failed", failed_at: now, updated_at: now, last_error: "failed" })
      .eq("id", message.id);
    await supabase.from("prospects").update({ mail_status: "failed", updated_at: now }).eq("id", message.prospect_id);
    await logProspectActivity(supabase, {
      prospectId: message.prospect_id,
      eventType: ACTIVITY.MAIL_FAILED,
      actorType: "webhook",
      metadata: { emailId: input.emailId },
    });
  }
  if (input.type === "email.complained") {
    await addSuppression(supabase, {
      email: message.intended_to_email || message.to_email,
      reason: "COMPLAINT",
      source: "webhook",
    });
    await supabase
      .from("prospects")
      .update({ do_not_contact: true, contact_status: "BLOCKED", auto_outreach_blocked: true, updated_at: now })
      .eq("id", message.prospect_id);
    if (message.contact_id) {
      await supabase
        .from("prospect_contacts")
        .update({ do_not_contact: true, contact_status: "BLOCKED", updated_at: now })
        .eq("id", message.contact_id);
    }
    await logProspectActivity(supabase, {
      prospectId: message.prospect_id,
      eventType: ACTIVITY.PROSPECT_BLOCKED,
      actorType: "webhook",
      metadata: { reason: "COMPLAINT", emailId: input.emailId },
    });
    await cancelPendingAutoFollowUp(message.prospect_id, "complaint");
  }
  return true;
}

export function fallbackMailForTests(input: Parameters<typeof fallbackAcquisitionMail>[0]) {
  return fallbackAcquisitionMail(input);
}

export async function processDueAutoFollowUps(limit = 4) {
  const queued = await queueScoutV3FollowUpReviews(limit);
  return queued.map((prospectId) => ({ ok: true as const, prospectId, skipped: "v3_review_only" as const }));
}

export async function sendAutomaticFollowUp(prospectId: string) {
  return { ok: true as const, prospectId, skipped: "v3_manual_only" as const };
}

