import type { SupabaseClient } from "@supabase/supabase-js";
import { logProspectActivity } from "@/lib/acquisition-activity";
import { ACTIVITY } from "@/lib/acquisition-constants";
import { getEmailMode } from "@/lib/email-mode";
import { refreshClient } from "@/lib/refresh";
import { composeDraft } from "./compose";
import { digest, isOffer, legalIssues, type Evidence, type OfferKey, type Proof, type WebsitePresence } from "./core";
import { evidenceSourceHash } from "./record";
import { senderFromEnv } from "./sender";
import { escapeMailHtml, NEEDS_EVIDENCE_BODY, NEEDS_EVIDENCE_SUBJECT } from "./status";

export async function storeNeedsEvidenceDraft(
  supabase: SupabaseClient,
  input: {
    prospectId: string;
    contactId?: string | null;
    domain?: string | null;
    actorType?: "system" | "agent" | "human";
    actorId?: string;
  },
) {
  const { data: contact } = input.contactId
    ? await supabase.from("prospect_contacts").select("id, email").eq("id", input.contactId).maybeSingle()
    : await supabase
        .from("prospect_contacts")
        .select("id, email")
        .eq("prospect_id", input.prospectId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
  const email = typeof contact?.email === "string" ? contact.email : "";
  const to = email || "draft@kopvast.invalid";
  const { data: created, error } = await supabase
    .from("email_messages")
    .insert({
      prospect_id: input.prospectId,
      contact_id: contact?.id ?? input.contactId ?? null,
      kind: "acquisition_outreach",
      to_email: to,
      intended_to_email: email || null,
      subject: NEEDS_EVIDENCE_SUBJECT,
      body_text: NEEDS_EVIDENCE_BODY,
      body_html: escapeMailHtml(NEEDS_EVIDENCE_BODY),
      status: "draft",
      email_mode: await getEmailMode(),
      template_version: "scout-v3",
      prompt_version: "scout-v3",
      findings_used: [],
      provider: "resend",
    })
    .select("id")
    .single();
  if (error || !created) {
    console.error("[kopvast] V3-concept opslaan mislukt", error?.message);
    return null;
  }
  await supabase.from("prospects").update({ mail_status: "draft", updated_at: new Date().toISOString() }).eq("id", input.prospectId);
  await logProspectActivity(supabase, {
    prospectId: input.prospectId,
    eventType: ACTIVITY.MAIL_GENERATED,
    actorType: input.actorType ?? "human",
    actorId: input.actorId,
    metadata: { mailId: created.id, template: "scout-v3", status: "Aanleiding nodig" },
  });
  return String(created.id);
}

export async function invalidateScoutReview(supabase: SupabaseClient, mailId: string) {
  const { error } = await supabase.from("scout_v3_reviews").delete().eq("mail_key", mailId);
  if (error && !/does not exist|schema cache/i.test(error.message)) {
    console.error("[kopvast] V3-review intrekken mislukt", error.message);
  }
}

type EvidenceRow = {
  id: string;
  prospect_key: string;
  company_key: string;
  kind: Evidence["kind"];
  quote: string;
  opening: string;
  url: string | null;
  note_ref: string | null;
  checked_at: string;
  verified_by: string;
  specificity: "company_specific";
  vierdaagse_link: boolean;
  website_presence: WebsitePresence;
};

function asEvidence(row: EvidenceRow): Evidence {
  return {
    id: row.id,
    companyKey: row.company_key,
    kind: row.kind,
    url: row.url ?? undefined,
    noteRef: row.note_ref ?? undefined,
    quote: row.quote,
    opening: row.opening,
    verifiedBy: row.verified_by,
    checkedAt: row.checked_at,
    specificity: "company_specific",
    vierdaagseLink: row.vierdaagse_link,
  };
}

export async function saveScoutEvidence(supabase: SupabaseClient, evidence: Evidence, prospectId: string, websitePresence: WebsitePresence) {
  const { error } = await supabase.from("scout_v3_evidence").insert({
    id: evidence.id,
    prospect_key: prospectId,
    company_key: evidence.companyKey,
    kind: evidence.kind,
    quote: evidence.quote,
    opening: evidence.opening,
    url: evidence.url ?? null,
    note_ref: evidence.noteRef ?? null,
    checked_at: evidence.checkedAt,
    verified_by: evidence.verifiedBy,
    specificity: evidence.specificity,
    vierdaagse_link: evidence.vierdaagseLink === true,
    website_presence: websitePresence,
    source_hash: evidenceSourceHash(evidence),
  });
  if (error) return { ok: false as const, message: "De aanleiding is niet opgeslagen. De V3-tabellen staan nog niet op deze database." };
  return { ok: true as const, evidenceId: evidence.id };
}

export async function generateScoutConcept(
  supabase: SupabaseClient,
  input: {
    prospectId: string;
    mailId: string | null;
    actor: string;
    angle: string;
    preferred: string;
    reviewedIdea: string;
    reviewedSubject: string;
    firstName: string;
    firstNameVerified: boolean;
    previewApproved: boolean;
    previewCapacity: boolean;
    fitHigh: boolean;
    unsubscribeUrl: string | null;
  },
) {
  const { data: row, error } = await supabase
    .from("scout_v3_evidence")
    .select("*")
    .eq("prospect_key", input.prospectId)
    .order("checked_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !row) return { ok: false as const, message: "Bevestig eerst een aanleiding." };
  const evidenceRow = row as EvidenceRow;
  if (evidenceRow.company_key !== input.prospectId) return { ok: false as const, message: "Bron hoort bij ander bedrijf" };
  const offer = isOffer(input.preferred) ? input.preferred : undefined;
  const composed = composeDraft(
    {
      angle: input.angle,
      companyKey: input.prospectId,
      evidence: asEvidence(evidenceRow),
      sender: senderFromEnv(),
      websitePresence: evidenceRow.website_presence,
      firstName: input.firstName,
      firstNameVerified: input.firstNameVerified,
      preferred: offer,
      reviewedIdea: input.reviewedIdea,
      reviewedSubject: input.reviewedSubject || undefined,
      previewApproved: input.previewApproved,
      previewCapacity: input.previewCapacity,
      fit: input.fitHigh ? "high" : "unknown",
    },
    Date.now(),
    input.unsubscribeUrl,
  );
  if (!composed.ok) return { ok: false as const, message: composed.issues[0] || "Concept niet bruikbaar" };
  const html = escapeMailHtml(composed.body);
  const patch = {
    subject: composed.subject,
    body_text: composed.body,
    body_html: html,
    template_version: "scout-v3",
    prompt_version: "scout-v3",
    status: "draft",
    updated_at: new Date().toISOString(),
  };
  const mailId = input.mailId;
  if (mailId) {
    const { error: updateError } = await supabase.from("email_messages").update(patch).eq("id", mailId).eq("prospect_id", input.prospectId).eq("status", "draft");
    if (updateError) return { ok: false as const, message: updateError.message };
    await invalidateScoutReview(supabase, mailId);
  } else {
    const id = await storeNeedsEvidenceDraft(supabase, { prospectId: input.prospectId, actorId: input.actor, actorType: "human" });
    if (!id) return { ok: false as const, message: "Concept opslaan is mislukt." };
    const { error: updateError } = await supabase.from("email_messages").update(patch).eq("id", id).eq("status", "draft");
    if (updateError) return { ok: false as const, message: updateError.message };
  }
  await logProspectActivity(supabase, {
    prospectId: input.prospectId,
    eventType: ACTIVITY.MAIL_GENERATED,
    actorType: "human",
    actorId: input.actor,
    metadata: { template: "scout-v3", evidenceId: evidenceRow.id, offer: composed.offer, digest: composed.digest },
  });
  return { ok: true as const, digest: composed.digest };
}

export async function approveScoutMail(supabase: SupabaseClient, input: { prospectId: string; mailId: string; actor: string; shownDigest: string }) {
  if (!input.actor.trim()) return { ok: false as const, message: "Reviewer ontbreekt" };
  const { data: mail } = await supabase
    .from("email_messages")
    .select("id, subject, body_text, status, template_version, kind")
    .eq("id", input.mailId)
    .eq("prospect_id", input.prospectId)
    .maybeSingle();
  if (!mail || mail.status !== "draft" || mail.template_version !== "scout-v3") {
    return { ok: false as const, message: "Er is geen V3-concept om goed te keuren." };
  }
  const subject = String(mail.subject ?? "");
  const body = String(mail.body_text ?? "");
  const current = digest(subject, body);
  if (current !== input.shownDigest) return { ok: false as const, message: "De tekst is gewijzigd. Vernieuw de pagina." };
  const phase = mail.kind === "acquisition_manual_follow_up" ? "follow" : "first";
  const { data: contact } = await supabase
    .from("prospect_contacts")
    .select("email")
    .eq("prospect_id", input.prospectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const address = String(contact?.email ?? "").trim().toLowerCase();
  const { data: optin } = await supabase
    .from("scout_v3_optins")
    .select("id, address, source_ref, granted_at, reviewed_by, scope, channel, provider_opt_in, revoked_at, prospect_key")
    .eq("prospect_key", input.prospectId)
    .eq("address", address)
    .is("revoked_at", null)
    .order("granted_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const proof: Proof | null = optin
    ? {
        id: String(optin.id),
        kind: "explicit_email_opt_in",
        providerOptIn: optin.provider_opt_in === true,
        channel: String(optin.channel),
        scope: String(optin.scope),
        revoked: false,
        reviewedBy: String(optin.reviewed_by),
        sourceRef: String(optin.source_ref),
        grantedAt: String(optin.granted_at),
        address: String(optin.address),
      }
    : null;
  const legal = legalIssues(proof, address);
  if (legal.length || !proof) return { ok: false as const, message: legal[0] || "Aantoonbare specifieke opt-in ontbreekt" };
  const { data: evidence } = await supabase
    .from("scout_v3_evidence")
    .select("id")
    .eq("prospect_key", input.prospectId)
    .order("checked_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!evidence?.id) return { ok: false as const, message: "Bevestig eerst een aanleiding." };
  const { error } = await supabase.from("scout_v3_reviews").upsert({
    mail_key: input.mailId,
    prospect_key: input.prospectId,
    address,
    proof_id: proof.id,
    evidence_ref: String(evidence.id),
    subject_snapshot: subject,
    body_snapshot: body,
    phase,
    actor: input.actor,
    reviewed_at: new Date().toISOString(),
  });
  if (error) return { ok: false as const, message: "Goedkeuring is niet opgeslagen." };
  await logProspectActivity(supabase, {
    prospectId: input.prospectId,
    eventType: ACTIVITY.MAIL_EDITED,
    actorType: "human",
    actorId: input.actor,
    metadata: { mailId: input.mailId, approved: true, digest: current },
  });
  return { ok: true as const };
}

export async function saveScoutOptIn(
  supabase: SupabaseClient,
  input: { prospectId: string; address: string; sourceRef: string; actor: string; confirmed: boolean },
) {
  if (!input.confirmed || !input.actor.trim() || !input.sourceRef.trim()) {
    return { ok: false as const, message: "Opt-in vraagt een bron, een reviewer en een expliciete bevestiging." };
  }
  const address = input.address.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return { ok: false as const, message: "Adres ongeldig" };
  const { error } = await supabase.from("scout_v3_optins").insert({
    id: crypto.randomUUID(),
    prospect_key: input.prospectId,
    address,
    source_ref: input.sourceRef.trim(),
    granted_at: new Date().toISOString(),
    reviewed_by: input.actor.trim(),
    scope: "kopvast_acquisition",
    channel: "email",
    provider_opt_in: true,
  });
  if (error) return { ok: false as const, message: "Opt-in is niet opgeslagen. Controleer of de migratie op deze database staat." };
  return { ok: true as const };
}

export async function queueScoutV3FollowUpReviews(limit = 20) {
  const supabase = refreshClient();
  if (!supabase) return [];
  const earliest = new Date(Date.now() - 30 * 86400000).toISOString();
  const latest = new Date(Date.now() - 7 * 86400000).toISOString();
  const { data, error } = await supabase
    .from("email_messages")
    .select("prospect_id, sent_at")
    .eq("kind", "acquisition_outreach")
    .eq("template_version", "scout-v3")
    .eq("email_mode", "LIVE")
    .in("status", ["sent", "delivered"])
    .gte("sent_at", earliest)
    .lte("sent_at", latest)
    .limit(limit);
  if (error || !data) return [];
  const queued: string[] = [];
  for (const row of data) {
    const prospectId = String(row.prospect_id ?? "");
    if (!prospectId) continue;
    await logProspectActivity(supabase, {
      prospectId,
      eventType: ACTIVITY.NEXT_ACTION_SET,
      actorType: "system",
      metadata: { scoutV3: "followup_review", sentAt: row.sent_at },
    });
    await supabase
      .from("prospects")
      .update({ next_action: "Scout V3: beoordeel één opvolgmail", next_action_at: new Date().toISOString() })
      .eq("id", prospectId);
    queued.push(prospectId);
  }
  return queued;
}

export function preferredOffer(value: string): OfferKey | undefined {
  return isOffer(value) ? value : undefined;
}
