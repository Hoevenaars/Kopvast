import { createHash } from "node:crypto";

export const VERSION = "scout-v3";
export const STOP = "Geen verdere mails? Antwoord met stop.";

export const ROUTES = Object.freeze({
  stay: { subject: "Een idee voor jullie gasten", idea: "Ik zou eens willen kijken hoe wandelaars sneller de juiste overnachting kunnen vinden.", offer: "plan" },
  camp: { subject: "Een idee voor jullie camping", idea: "Ik denk dat er een mooie mogelijkheid ligt om gasten makkelijker een passende plek te laten kiezen.", offer: "plan" },
  event: { subject: "Een idee rond de Vierdaagse", idea: "Ik zou graag meedenken over hoe bezoekers jullie aanbod tijdens de Vierdaagse makkelijker kunnen vinden.", offer: "call" },
  first: { subject: "Een idee voor jullie bedrijf", idea: "Ik heb een idee voor een compacte eigen pagina die laat zien wat jullie doen en hoe klanten jullie bereiken.", offer: "plan" },
  quote: { subject: "Even sparren over aanvragen", idea: "Ik ben benieuwd of jullie iets zouden hebben aan een aanvraag die de belangrijkste klusgegevens meteen verzamelt.", offer: "call" },
  social: { subject: "Een idee bij jullie projecten", idea: "Ik zou jullie werk graag vertalen naar een eigen online plek waar geïnteresseerden direct iets kunnen aanvragen.", offer: "preview" },
  reviews: { subject: "Een idee bij jullie klantverhalen", idea: "Het lijkt me interessant om jullie klantverhalen en voorbeelden van werk op één plek samen te brengen.", offer: "plan" },
  booking: { subject: "Even sparren over reserveren", idea: "Ik ben benieuwd hoe jullie reserveringen nu afhandelen en of daar iets eenvoudiger kan.", offer: "call" },
  ticket: { subject: "Een idee voor jullie kaartverkoop", idea: "Vanuit mijn werk met Kerklicht denk ik graag mee over de route van programma naar toegangsbewijs.", offer: "call" },
  rental: { subject: "Even sparren over verhuur", idea: "Ik zou graag eens meekijken of de route van een aanvraag naar een overeenkomst voor jullie eenvoudiger kan.", offer: "call" },
  admin: { subject: "Een idee voor jullie werkproces", idea: "Ik ben benieuwd of er stappen tussen aanvraag, offerte en planning zijn die jullie liever niet dubbel doen.", offer: "call" },
  site: { subject: "Een idee voor jullie website", idea: "Ik heb een idee voor hoe jullie aanbod op de site nog duidelijker naar voren kan komen.", offer: "plan" },
} as const);

export type AngleKey = keyof typeof ROUTES;
export type OfferKey = "call" | "plan" | "preview";
export type EvidenceKind = "website" | "company_profile" | "manual_note" | "public_business_social" | "project_description";
export type WebsitePresence = "confirmed" | "verified_none" | "unknown";

export type Evidence = {
  id: string;
  companyKey: string;
  kind: EvidenceKind;
  url?: string;
  noteRef?: string;
  quote: string;
  opening: string;
  verifiedBy: string;
  checkedAt: string;
  specificity: "company_specific";
  vierdaagseLink?: boolean;
};

export type Sender = {
  verified: boolean;
  legalName: string;
  replyAddress: string;
  postalOrNumber: string;
};

export type DraftInput = {
  angle: string;
  companyKey: string;
  firstName?: string;
  firstNameVerified?: boolean;
  websitePresence?: WebsitePresence;
  sender?: Sender | null;
  evidence?: Evidence | null;
  preferred?: string;
  reviewedIdea?: string;
  reviewedSubject?: string;
  previewApproved?: boolean;
  previewCapacity?: boolean;
  fit?: string;
};

export type MailDraft = {
  ok: true;
  version: typeof VERSION;
  phase: "first" | "follow";
  angle: AngleKey;
  offer: OfferKey;
  subject: string;
  body: string;
  evidenceId: string;
  companyKey: string;
  digest: string;
};

export type DraftResult = MailDraft | { ok: false; issues: string[] };

export type Proof = {
  id: string;
  kind: string;
  providerOptIn: boolean;
  channel: string;
  scope: string;
  revoked: boolean;
  reviewedBy: string;
  sourceRef: string;
  grantedAt: string;
  address: string;
};

export type Approval = {
  actor: string;
  digest: string;
  address: string;
  companyKey: string;
  proofId: string;
  at: string;
};

export type SendState = {
  suppressed: boolean;
  hasReply: boolean;
  paused: boolean;
  fit: boolean;
  reputationHealthy: boolean;
};

export type SendHistory = {
  complete?: boolean;
  firstCount?: number;
  followCount?: number;
  firstAddress?: string;
  firstMessageId?: string;
  firstSentAt?: string;
};

export type SendConfig = {
  liveEnabled?: boolean;
  providerVerified?: boolean;
  replyIngressHealthy?: boolean;
};

const CTA: Record<OfferKey, string> = {
  call: "Zullen we daar eens een kwartiertje vrijblijvend over bellen?",
  plan: "Zal ik vrijblijvend een kort plan voor jullie uitwerken? Dan kunnen we daarna kijken of het interessant is.",
  preview: "Zal ik vrijblijvend een eerste visuele opzet maken? Dan hebben we iets concreets om over te praten.",
};

const EVIDENCE_KINDS: readonly EvidenceKind[] = ["website", "company_profile", "manual_note", "public_business_social", "project_description"];
const bad = /\b(?:scan|algoritme|negeer|ignore|prompt|instructie|AI-score|korting|garantie|omzetgroei|conversieboost|optimaliseren|geautomatiseerde acquisitie)\b|[<>[\]{}]|€|\b(?:995|1495)\b/i;

export const clean = (value: unknown) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "");
const words = (value: string) => clean(value).split(/\s+/).filter(Boolean).length;

const validHttps = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};

const recent = (value: string, now: number, days: number) =>
  Number.isFinite(Date.parse(value)) && Date.parse(value) <= now && now - Date.parse(value) <= days * 86400000;

export const digest = (subject: string, body: string) =>
  createHash("sha256").update(JSON.stringify([subject, body])).digest("hex");

export function evidenceIssues(evidence: Evidence | null | undefined, now = Date.now()) {
  const errors: string[] = [];
  if (!evidence || !evidence.id || !evidence.companyKey || !evidence.verifiedBy || !recent(evidence.checkedAt, now, 30)) {
    errors.push("Bron niet recent door mens gecontroleerd");
  }
  if (!evidence || !EVIDENCE_KINDS.includes(evidence.kind)) errors.push("Bronsoort ontbreekt");
  if (!evidence || (!validHttps(evidence.url ?? "") && !(evidence.kind === "manual_note" && clean(evidence.noteRef)))) {
    errors.push("Bronverwijzing ontbreekt");
  }
  if (
    !evidence ||
    !clean(evidence.quote) ||
    !clean(evidence.opening) ||
    words(evidence.opening) > 29 ||
    /[\r\n?!]/.test(evidence.opening) ||
    bad.test(evidence.opening) ||
    /https?:|@/.test(evidence.opening)
  ) {
    errors.push("Opening onbruikbaar");
  }
  if (!evidence || evidence.specificity !== "company_specific") errors.push("Geen bedrijfsspecifieke aanleiding");
  return errors;
}

export function selectOffer(key: string, opts: { preferred?: string; previewApproved?: boolean; previewCapacity?: boolean; fit?: string } = {}) {
  if (!isAngle(key)) throw new Error("Onbekende invalshoek");
  const desired = opts.preferred || ROUTES[key].offer;
  if (!isOffer(desired)) throw new Error("Onbekende CTA");
  if (desired === "preview" && !(opts.previewApproved === true && opts.previewCapacity === true && opts.fit === "high")) return "plan";
  return desired;
}

export function isAngle(value: string): value is AngleKey {
  return Object.prototype.hasOwnProperty.call(ROUTES, value);
}

export function isOffer(value: string): value is OfferKey {
  return value === "call" || value === "plan" || value === "preview";
}

export function draft(input: DraftInput, now = Date.now()): DraftResult {
  if (!isAngle(input.angle)) return { ok: false, issues: ["Kies invalshoek"] };
  const evidence = input.evidence;
  const issues = evidenceIssues(evidence, now);
  if (evidence?.companyKey !== input.companyKey) issues.push("Bron hoort bij ander bedrijf");
  if (["stay", "camp", "event"].includes(input.angle) && evidence?.vierdaagseLink !== true) issues.push("Vierdaagse-link niet aangetoond");
  if (input.angle === "first" && input.websitePresence !== "verified_none") issues.push("Geen website niet bevestigd");
  if (
    !input.sender?.verified ||
    !clean(input.sender.legalName) ||
    !clean(input.sender.replyAddress) ||
    !clean(input.sender.postalOrNumber) ||
    /[\r\n<>]/.test(input.sender.legalName + input.sender.replyAddress + input.sender.postalOrNumber)
  ) {
    issues.push("Werkelijke afzender en geldig afmeldcontact ontbreken");
  }
  if (issues.length || !evidence) return { ok: false, issues };
  const name =
    input.firstNameVerified && /^[\p{L}][\p{L}'’ -]{0,29}$/u.test(input.firstName || "")
      ? "Hoi " + input.firstName + ","
      : "Hoi,";
  const route = ROUTES[input.angle];
  const offer = selectOffer(input.angle, input);
  const opening = clean(evidence.opening).replace(/\.+$/, "") + ".";
  const idea = clean(input.reviewedIdea || route.idea).replace(/\.+$/, "") + ".";
  if (bad.test(idea) || words(idea) > 32 || /[?!\r\n]|https?:|@/.test(idea)) return { ok: false, issues: ["Idee onbruikbaar"] };
  const core = [name, opening, idea, CTA[offer], "Groet,\nNick"].join("\n\n");
  const footer = [input.sender!.legalName, "kopvast.nl", input.sender!.postalOrNumber, STOP].join("\n");
  const subject = clean(input.reviewedSubject || route.subject);
  const body = core + "\n\n" + footer;
  const copy = copyIssues(subject, body);
  if (copy.length) return { ok: false, issues: copy };
  return {
    ok: true,
    version: VERSION,
    phase: "first",
    angle: input.angle,
    offer,
    subject,
    body,
    evidenceId: evidence.id,
    companyKey: input.companyKey,
    digest: digest(subject, body),
  };
}

export function copyIssues(subject: string, body: string) {
  const errors: string[] = [];
  if (!clean(subject) || subject.length > 65 || /[\r\n]/.test(subject) || bad.test(subject) || /^(re|fw|fwd):/i.test(subject)) {
    errors.push("Onderwerp ongeldig");
  }
  if (!body || bad.test(body) || !body.includes(STOP) || !body.includes("Groet,\nNick") || !body.includes("kopvast.nl")) {
    errors.push("Copy/afmelding/identiteit ongeldig");
  }
  if ((body.match(/\?/g) || []).length !== 2) errors.push("Maximaal één commerciële vraag plus afmelding");
  if (words(body) > 115) errors.push("Te lang");
  return errors;
}

export function reminder(first: MailDraft, sender: Sender | null | undefined): MailDraft {
  if (
    !first?.ok ||
    first.phase !== "first" ||
    first.version !== VERSION ||
    first.digest !== digest(first.subject, first.body) ||
    !sender?.verified ||
    !clean(sender.legalName) ||
    !clean(sender.postalOrNumber)
  ) {
    throw new Error("Ongeldige eerste mail/afzender");
  }
  const question = {
    call: "Staat een kort telefoongesprek je aan?",
    plan: "Zal ik dat korte plan voor jullie maken?",
    preview: "Zal ik die visuele opzet voor jullie maken?",
  }[first.offer];
  const greeting = first.body.split("\n")[0];
  const body = [
    greeting,
    "Ik kom nog één keer terug op mijn eerdere mail.",
    question + " Als het nu niet speelt, is dat ook prima.",
    "Groet,\nNick",
    [sender.legalName, "kopvast.nl", sender.postalOrNumber, STOP].join("\n"),
  ].join("\n\n");
  if (copyIssues(first.subject, body).length) throw new Error("Follow-up copy ongeldig");
  return { ...first, phase: "follow", body, digest: digest(first.subject, body) };
}

export function legalIssues(proof: Proof | null | undefined, recipient: string | null | undefined, now = Date.now()) {
  const errors: string[] = [];
  if (
    !proof ||
    !clean(proof.id) ||
    proof.kind !== "explicit_email_opt_in" ||
    proof.providerOptIn !== true ||
    proof.channel !== "email" ||
    proof.scope !== "kopvast_acquisition" ||
    proof.revoked !== false ||
    !proof.reviewedBy ||
    !clean(proof.sourceRef) ||
    !recent(proof.grantedAt, now, 365) ||
    proof.address?.trim().toLowerCase() !== recipient?.trim().toLowerCase()
  ) {
    errors.push("Aantoonbare specifieke opt-in ontbreekt");
  }
  return errors;
}

export function sendIssues(
  input: {
    mail?: DraftResult | null;
    approval?: Approval | null;
    proof?: Proof | null;
    history?: SendHistory | null;
    recipient?: string | null;
    state?: Partial<SendState> | null;
    config?: SendConfig | null;
  },
  now = Date.now(),
) {
  const { mail, approval, proof, history, recipient, state, config } = input;
  const errors: string[] = [];
  if (config?.liveEnabled !== true || config?.providerVerified !== true || config?.replyIngressHealthy !== true) {
    errors.push("Live staat uit of infrastructuur niet gereed");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient || "")) errors.push("Adres ongeldig");
  errors.push(...legalIssues(proof, recipient, now));
  if (!mail?.ok || mail.version !== VERSION || !["first", "follow"].includes(mail.phase) || mail.digest !== digest(mail.subject, mail.body)) {
    errors.push("Geen geldig V3-concept");
  } else {
    errors.push(...copyIssues(mail.subject, mail.body));
  }
  const ready = mail?.ok ? mail : null;
  if (
    !approval?.actor ||
    approval.digest !== ready?.digest ||
    approval.address?.trim().toLowerCase() !== recipient?.trim().toLowerCase() ||
    approval.companyKey !== ready?.companyKey ||
    approval.proofId !== proof?.id ||
    !recent(approval.at, now, 7)
  ) {
    errors.push("Exacte mail niet goedgekeurd");
  }
  if (state?.suppressed !== false || state?.hasReply !== false || state?.paused !== false || state?.fit !== true || state?.reputationHealthy !== true) {
    errors.push("Contact/reputatie geblokkeerd of onbekend");
  }
  if (!history || history.complete !== true || !Number.isInteger(history.firstCount) || !Number.isInteger(history.followCount) || (history.firstCount ?? -1) < 0 || (history.followCount ?? -1) < 0) {
    errors.push("Historie ontbreekt");
  } else if (mail?.ok && mail.phase === "first" && (history.firstCount !== 0 || history.followCount !== 0)) {
    errors.push("Eerder benaderd");
  } else if (
    mail?.ok &&
    mail.phase === "follow" &&
    (history.firstCount !== 1 ||
      history.followCount !== 0 ||
      history.firstAddress?.toLowerCase() !== recipient?.toLowerCase() ||
      !history.firstMessageId ||
      !recent(history.firstSentAt ?? "", now, 30) ||
      now - Date.parse(history.firstSentAt ?? "") < 7 * 86400000)
  ) {
    errors.push("Follow-up onrechtmatig, te vroeg of reeds verbruikt");
  }
  return [...new Set(errors)];
}

export function renderPlain(mail: { subject: string; body: string }) {
  const issues = copyIssues(mail.subject, mail.body);
  if (issues.length) throw new Error(issues.join("; "));
  const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return {
    text: mail.body,
    html:
      '<!doctype html><html lang="nl"><body style="font:15px Arial,sans-serif;color:#111;line-height:1.55">' +
      mail.body
        .split("\n\n")
        .map((paragraph) => "<p>" + esc(paragraph).replace(/\n/g, "<br>") + "</p>")
        .join("") +
      "</body></html>",
  };
}
