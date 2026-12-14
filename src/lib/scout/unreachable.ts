import { NEEDS_EVIDENCE_BODY, NEEDS_EVIDENCE_SUBJECT } from "@/lib/acquisition/scout-v3/status";
import { appendEvent, getDraft, upsertDraft } from "./leads";
import type { ScoutLead } from "./types";

export async function ensureScoutUnreachableDraft(lead: ScoutLead) {
  const existing = await getDraft(lead.id);
  const draft = await upsertDraft(lead.id, { subject: NEEDS_EVIDENCE_SUBJECT, message: NEEDS_EVIDENCE_BODY });
  if (!existing) {
    await appendEvent({
      lead_id: lead.id,
      event_type: "draft_generated",
      actor_type: "human",
      metadata: { reason: "unreachable_site" },
    });
  }
  if (lead.prospect_id) {
    const { ensureUnreachableSiteMail } = await import("@/lib/acquisition-send");
    await ensureUnreachableSiteMail(lead.prospect_id, "kopvast-scout");
  }
  return draft;
}
