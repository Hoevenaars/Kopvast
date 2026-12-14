export type KpiKind =
  | "researched"
  | "evidence"
  | "optin"
  | "review_ready"
  | "approved"
  | "first_sent"
  | "reminder_sent"
  | "reply"
  | "positive_reply"
  | "negative"
  | "call"
  | "plan"
  | "preview"
  | "won";

export type KpiEvent = {
  kind: KpiKind;
  at: string;
  prospectKey: string;
  amountCents?: number;
  reviewHours?: number;
};

export type WeekKpi = {
  researched: number;
  evidenceReady: number;
  optIn: number;
  readyForReview: number;
  approved: number;
  firstSent: number;
  reminderSent: number;
  positiveReplies: number;
  negativeFeedback: number;
  callsPlanned: number;
  plansRequested: number;
  previewsRequested: number;
  wonRevenueCents: number;
  replyRate: number | null;
  averageReviewHours: number | null;
};

export function computeWeekKpi(events: KpiEvent[], weekStartMs: number, weekEndMs: number): WeekKpi {
  const inWeek = events.filter((event) => {
    const at = Date.parse(event.at);
    return Number.isFinite(at) && at >= weekStartMs && at < weekEndMs;
  });
  const count = (kind: KpiKind) => new Set(inWeek.filter((event) => event.kind === kind).map((event) => event.prospectKey)).size;
  const cohort = new Set(inWeek.filter((event) => event.kind === "first_sent").map((event) => event.prospectKey));
  const replied = new Set(
    inWeek.filter((event) => (event.kind === "reply" || event.kind === "positive_reply") && cohort.has(event.prospectKey)).map((event) => event.prospectKey),
  );
  const hours = inWeek.map((event) => event.reviewHours).filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return {
    researched: count("researched"),
    evidenceReady: count("evidence"),
    optIn: count("optin"),
    readyForReview: count("review_ready"),
    approved: count("approved"),
    firstSent: cohort.size,
    reminderSent: count("reminder_sent"),
    positiveReplies: count("positive_reply"),
    negativeFeedback: count("negative"),
    callsPlanned: count("call"),
    plansRequested: count("plan"),
    previewsRequested: count("preview"),
    wonRevenueCents: inWeek.filter((event) => event.kind === "won").reduce((sum, event) => sum + (event.amountCents ?? 0), 0),
    replyRate: cohort.size ? replied.size / cohort.size : null,
    averageReviewHours: hours.length ? hours.reduce((sum, value) => sum + value, 0) / hours.length : null,
  };
}
