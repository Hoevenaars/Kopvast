export type ClaimDecisionInput = {
  phase: "first" | "follow";
  reviewOk: boolean;
  draftOk: boolean;
  identityKnown: boolean;
  historyComplete: boolean;
  pending: number;
  firstCount: number;
  followCount: number;
  followWindowOk: boolean;
  existingAttempt: boolean;
  v2Blocks: boolean;
  claimsLast24h: number;
  firstsThisWeek: number;
  v2Answer: string;
};

/** Zelfde volgorde als scout_v3_claim. Een tweede parallelle poging ziet de eerste claim. */
export function claimDecision(input: ClaimDecisionInput) {
  if (input.phase !== "first" && input.phase !== "follow") return "invalid";
  if (!input.identityKnown) return "contact";
  if (!input.reviewOk) return "review_or_optin";
  if (!input.draftOk) return "draft_changed";
  if (!input.historyComplete) return "contact";
  if (input.pending > 0) return "reconcile";
  if (input.phase === "first" && (input.firstCount > 0 || input.followCount > 0)) return "duplicate";
  if (input.phase === "follow" && !input.followWindowOk) return "follow_limit";
  if (input.existingAttempt || input.v2Blocks) return "duplicate";
  if (input.claimsLast24h >= 5) return "limit";
  if (input.phase === "first" && input.firstsThisWeek >= 25) return "limit";
  if (input.v2Answer !== "ok") return input.v2Answer;
  return "ok";
}

export function providerFailurePolicy(message: string) {
  const ambiguous = /timeout|timed out|network|fetch failed|aborted|econn|socket|502|503|504|500/i.test(message);
  return {
    ambiguous,
    clearClaim: false,
    mintNewId: false,
    reconcile: true,
  };
}

export function rfcMessageId(value: string | null | undefined) {
  const id = value?.trim() ?? "";
  if (!/^<?[^<>\s]+@[^<>\s]+>?$/.test(id)) return null;
  return id.startsWith("<") ? id : `<${id}>`;
}
