import type { SupabaseClient } from "@supabase/supabase-js";
import { digest, sendIssues, type MailDraft, type Proof, type SendHistory } from "./core";
import { resolveOutreachHistory, type HistoryMail } from "./history";
import { unsubscribeLinkIn } from "./compose";
import { liveConfig } from "./sender";
import { isScoutV3Body } from "./render";

const KINDS = ["acquisition_outreach", "acquisition_manual_follow_up", "acquisition_follow_up"];

export async function scoutV3LiveIssues(
  db: SupabaseClient,
  input: {
    prospectId: string;
    domain: string | null;
    companyName: string | null;
    email: string;
    mailId: string;
    subject: string;
    body: string;
    phase: "first" | "follow";
    productFit: string | null;
    outreachPaused: boolean | null;
  },
): Promise<string[]> {
  if (!isScoutV3Body(input.body)) return ["Geen geldig V3-concept"];
  const config = liveConfig();
  const recipient = input.email.trim().toLowerCase();
  const [reviewResult, historyResult, suppressionResult, replyResult, recentResult] = await Promise.all([
    db.from("scout_v3_reviews").select("proof_id, address, actor, subject_snapshot, body_snapshot, reviewed_at, prospect_key").eq("mail_key", input.mailId).maybeSingle(),
    loadHistory(db, input),
    db.from("suppression_entries").select("email, domain").ilike("email", recipient).limit(1),
    db.from("scout_v2_replies").select("event_id").eq("prospect_key", input.prospectId).limit(1),
    db.from("email_messages").select("status, resend_id").eq("email_mode", "LIVE").gte("sent_at", new Date(Date.now() - 7 * 86400000).toISOString()).in("kind", KINDS),
  ]);
  if (reviewResult.error || historyResult === null || suppressionResult.error || replyResult.error || recentResult.error) {
    return ["Historie ontbreekt"];
  }
  const review = reviewResult.data;
  let proof: Proof | null = null;
  if (review?.proof_id) {
    const optin = await db.from("scout_v3_optins").select("id, address, source_ref, granted_at, reviewed_by, scope, channel, provider_opt_in, revoked_at").eq("id", review.proof_id).maybeSingle();
    if (optin.error) return ["Historie ontbreekt"];
    if (optin.data) {
      proof = {
        id: String(optin.data.id),
        kind: "explicit_email_opt_in",
        providerOptIn: optin.data.provider_opt_in === true,
        channel: String(optin.data.channel),
        scope: String(optin.data.scope),
        revoked: Boolean(optin.data.revoked_at),
        reviewedBy: String(optin.data.reviewed_by ?? ""),
        sourceRef: String(optin.data.source_ref ?? ""),
        grantedAt: String(optin.data.granted_at ?? ""),
        address: String(optin.data.address ?? ""),
      };
    }
  }
  const currentDigest = digest(input.subject, input.body);
  const mail: MailDraft = {
    ok: true,
    version: "scout-v3",
    phase: input.phase,
    angle: "site",
    offer: "call",
    subject: input.subject,
    body: input.body,
    evidenceId: "stored",
    companyKey: input.prospectId,
    digest: currentDigest,
  };
  const history: SendHistory = historyResult;
  const complaints = await complaintCount(db, recentResult.data ?? []);
  const sent = (recentResult.data ?? []).length;
  const bounced = (recentResult.data ?? []).filter((row) => row.status === "bounced").length;
  const reputationKnown = complaints !== null;
  const reputationHealthy = reputationKnown && complaints === 0 && !(bounced >= 2 && sent > 0 && bounced * 100 >= sent * 2);
  const issues = sendIssues({
    mail,
    proof,
    recipient,
    approval: review
      ? {
          actor: String(review.actor ?? ""),
          digest: digest(String(review.subject_snapshot ?? ""), String(review.body_snapshot ?? "")),
          address: String(review.address ?? ""),
          companyKey: String(review.prospect_key ?? ""),
          proofId: String(review.proof_id ?? ""),
          at: String(review.reviewed_at ?? ""),
        }
      : null,
    history,
    state: {
      suppressed: (suppressionResult.data ?? []).length > 0,
      hasReply: (replyResult.data ?? []).length > 0,
      paused: input.outreachPaused === true,
      fit: Boolean(input.productFit) && input.productFit !== "NOT_FIT",
      reputationHealthy,
    },
    config,
  });
  if (!unsubscribeLinkIn(input.body)) issues.push("Afmeldroute ontbreekt of is ongeldig");
  return issues;
}

async function loadHistory(
  db: SupabaseClient,
  input: { prospectId: string; domain: string | null; companyName: string | null; email: string },
): Promise<SendHistory | null> {
  const domain = input.domain?.trim();
  const company = input.companyName?.trim();
  const ids = new Set<string>([input.prospectId]);
  if (domain) {
    const sameDomain = await db.from("prospects").select("id").ilike("domain", domain).limit(51);
    if (sameDomain.error) return null;
    if ((sameDomain.data ?? []).length > 50) return { complete: false };
    for (const row of sameDomain.data ?? []) ids.add(String(row.id));
  }
  if (company) {
    const sameName = await db.from("prospects").select("id, company_name").ilike("company_name", company).limit(51);
    if (sameName.error) return null;
    if ((sameName.data ?? []).length > 50) return { complete: false };
    for (const row of sameName.data ?? []) {
      if (String(row.company_name ?? "").trim().toLowerCase() === company.toLowerCase()) ids.add(String(row.id));
    }
  }
  const mails = await db
    .from("email_messages")
    .select("kind, email_mode, sent_at, status, to_email, prospect_id, resend_id")
    .in("prospect_id", [...ids])
    .in("kind", KINDS)
    .limit(500);
  if (mails.error) return null;
  if ((mails.data ?? []).length >= 500) return { complete: false };
  const addressMails = await db
    .from("email_messages")
    .select("kind, email_mode, sent_at, status, to_email, prospect_id, resend_id")
    .ilike("to_email", input.email.trim())
    .in("kind", KINDS)
    .limit(100);
  if (addressMails.error) return null;
  const rows = new Map<string, HistoryMail>();
  for (const row of [...(mails.data ?? []), ...(addressMails.data ?? [])]) {
    const key = `${row.prospect_id}:${row.kind}:${row.sent_at}:${row.to_email}`;
    rows.set(key, {
      kind: row.kind,
      emailMode: row.email_mode,
      sentAt: row.sent_at,
      status: row.status,
      toEmail: row.to_email,
      prospectId: row.prospect_id,
      domain: input.domain,
      companyName: input.companyName,
      resendId: row.resend_id,
    });
  }
  const resolved = resolveOutreachHistory({
    self: { prospectId: input.prospectId, domain: input.domain, companyName: input.companyName },
    recipient: input.email,
    mails: [...rows.values()],
  });
  if (!resolved.complete) return { complete: false };
  if (resolved.pending > 0) return { complete: false };
  return resolved;
}

async function complaintCount(db: SupabaseClient, rows: Array<{ resend_id?: string | null }>) {
  const ids = rows.map((row) => row.resend_id).filter((id): id is string => Boolean(id));
  if (!ids.length) return 0;
  const events = await db.from("email_events").select("id").in("resend_id", ids).eq("event_type", "email.complained").limit(1);
  if (events.error) return null;
  return (events.data ?? []).length;
}
