import { createHash, randomUUID } from "node:crypto";
import {
  evidenceIssues,
  type Evidence,
  type EvidenceKind,
  type WebsitePresence,
} from "./core";

const KINDS: readonly EvidenceKind[] = ["website", "company_profile", "manual_note", "public_business_social", "project_description"];
const PRESENCE: readonly WebsitePresence[] = ["confirmed", "verified_none", "unknown"];

export type EvidenceForm = {
  prospectId: string;
  kind: string;
  quote: string;
  opening: string;
  url: string;
  noteRef: string;
  vierdaagse: boolean;
  websitePresence: string;
  companySpecific: boolean;
  actor: string;
};

export function evidenceFromReview(input: EvidenceForm, now = Date.now()): { ok: true; evidence: Evidence } | { ok: false; issues: string[] } {
  if (!input.actor.trim()) return { ok: false, issues: ["Reviewer ontbreekt"] };
  if (!input.companySpecific) return { ok: false, issues: ["Geen bedrijfsspecifieke aanleiding"] };
  const kind = KINDS.find((item) => item === input.kind);
  const presence = PRESENCE.find((item) => item === input.websitePresence);
  if (!kind || !presence) return { ok: false, issues: ["Bronsoort ontbreekt"] };
  const evidence: Evidence = {
    id: randomUUID(),
    companyKey: input.prospectId.trim(),
    kind,
    url: input.url.trim() || undefined,
    noteRef: input.noteRef.trim() || undefined,
    quote: input.quote.trim(),
    opening: input.opening.trim(),
    verifiedBy: input.actor.trim(),
    checkedAt: new Date(now).toISOString(),
    specificity: "company_specific",
    vierdaagseLink: input.vierdaagse,
  };
  const issues = evidenceIssues(evidence, now);
  if (issues.length) return { ok: false, issues };
  return { ok: true, evidence };
}

export function evidenceSourceHash(evidence: Evidence) {
  return createHash("sha256")
    .update(JSON.stringify([evidence.kind, evidence.quote, evidence.opening, evidence.url ?? "", evidence.noteRef ?? ""]))
    .digest("hex");
}

export function readEvidenceForm(formData: FormData, actor: string): EvidenceForm {
  return {
    prospectId: String(formData.get("prospectId") ?? ""),
    kind: String(formData.get("kind") ?? ""),
    quote: String(formData.get("quote") ?? ""),
    opening: String(formData.get("opening") ?? ""),
    url: String(formData.get("url") ?? ""),
    noteRef: String(formData.get("noteRef") ?? ""),
    vierdaagse: formData.get("vierdaagse") === "ja",
    websitePresence: String(formData.get("websitePresence") ?? ""),
    companySpecific: formData.get("companySpecific") === "ja",
    actor,
  };
}
