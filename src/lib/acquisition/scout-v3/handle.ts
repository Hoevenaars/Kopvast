import { refreshClient } from "@/lib/refresh";
import { signUnsubscribe, unsubscribeUrl } from "./unsubscribe";
import { evidenceFromReview, readEvidenceForm } from "./record";
import { approveScoutMail, generateScoutConcept, saveScoutEvidence, saveScoutOptIn } from "./persist";
import type { WebsitePresence } from "./core";

function client() {
  const db = refreshClient();
  if (!db) return { ok: false as const, message: "Database is niet geconfigureerd." };
  return { ok: true as const, db };
}

function presence(value: string): WebsitePresence {
  if (value === "confirmed" || value === "verified_none" || value === "unknown") return value;
  return "unknown";
}

export async function confirmEvidenceAction(formData: FormData, actor: string) {
  const ready = client();
  if (!ready.ok) return ready;
  const built = evidenceFromReview(readEvidenceForm(formData, actor));
  if (!built.ok) return { ok: false as const, message: built.issues[0] || "Aanleiding onbruikbaar" };
  return saveScoutEvidence(ready.db, built.evidence, built.evidence.companyKey, presence(String(formData.get("websitePresence") ?? "")));
}

export async function generateConceptAction(formData: FormData, actor: string) {
  const ready = client();
  if (!ready.ok) return ready;
  const prospectId = String(formData.get("prospectId") ?? "");
  const { data: contact } = await ready.db
    .from("prospect_contacts")
    .select("email")
    .eq("prospect_id", prospectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const email = String(contact?.email ?? "");
  const secret = process.env.SCOUT_V3_UNSUBSCRIBE_SECRET ?? "";
  const origin = process.env.SCOUT_V3_UNSUBSCRIBE_ORIGIN ?? "";
  const link = secret.length >= 32 && email ? unsubscribeUrl(origin, signUnsubscribe(email, secret)) : null;
  return generateScoutConcept(ready.db, {
    prospectId,
    mailId: String(formData.get("mailId") ?? "") || null,
    actor,
    angle: String(formData.get("angle") ?? ""),
    preferred: String(formData.get("preferred") ?? ""),
    reviewedIdea: String(formData.get("reviewedIdea") ?? ""),
    reviewedSubject: String(formData.get("reviewedSubject") ?? ""),
    firstName: String(formData.get("firstName") ?? ""),
    firstNameVerified: formData.get("firstNameVerified") === "ja",
    previewApproved: formData.get("previewApproved") === "ja",
    previewCapacity: formData.get("previewCapacity") === "ja",
    fitHigh: formData.get("fitHigh") === "ja",
    unsubscribeUrl: link,
  });
}

export async function approveConceptAction(formData: FormData, actor: string) {
  const ready = client();
  if (!ready.ok) return ready;
  return approveScoutMail(ready.db, {
    prospectId: String(formData.get("prospectId") ?? ""),
    mailId: String(formData.get("mailId") ?? ""),
    actor,
    shownDigest: String(formData.get("digest") ?? ""),
  });
}

export async function saveOptInAction(formData: FormData, actor: string) {
  const ready = client();
  if (!ready.ok) return ready;
  return saveScoutOptIn(ready.db, {
    prospectId: String(formData.get("prospectId") ?? ""),
    address: String(formData.get("address") ?? ""),
    sourceRef: String(formData.get("sourceRef") ?? ""),
    actor,
    confirmed: formData.get("confirmed") === "ja",
  });
}
