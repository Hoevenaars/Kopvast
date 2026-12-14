export type HistoryMail = {
  kind: string | null;
  emailMode: string | null;
  sentAt: string | null;
  status: string | null;
  toEmail: string | null;
  prospectId: string | null;
  domain: string | null;
  companyName: string | null;
  resendId: string | null;
};

export type Identity = { prospectId: string; domain: string | null; companyName: string | null };

const FIRST_KINDS = new Set(["acquisition_outreach"]);
const FOLLOW_KINDS = new Set(["acquisition_follow_up", "acquisition_manual_follow_up"]);
const OUTREACH_KINDS = new Set([...FIRST_KINDS, ...FOLLOW_KINDS]);

export function normalizeMailbox(value: string | null | undefined) {
  const mail = value?.trim().toLowerCase() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return null;
  return mail;
}

export function normalizeDomain(value: string | null | undefined) {
  const host = value?.trim().toLowerCase().replace(/\.$/, "").replace(/^www\./, "") ?? "";
  if (!host || /[\s@/]/.test(host) || !host.includes(".")) return null;
  return host;
}

export function verifiedCompany(value: string | null | undefined) {
  const name = value?.trim().toLowerCase().replace(/\s+/g, " ") ?? "";
  if (name.length < 2) return null;
  return name;
}

export function knownIdentity(input: Identity) {
  return Boolean(normalizeDomain(input.domain) || verifiedCompany(input.companyName));
}

function sameParty(mail: HistoryMail, self: Identity, recipient: string) {
  if (mail.prospectId && mail.prospectId === self.prospectId) return true;
  const to = normalizeMailbox(mail.toEmail);
  if (to && to === recipient) return true;
  const domain = normalizeDomain(self.domain);
  const mailDomain = normalizeDomain(mail.domain);
  if (domain && mailDomain && domain === mailDomain) return true;
  const company = verifiedCompany(self.companyName);
  const mailCompany = verifiedCompany(mail.companyName);
  if (company && mailCompany && company === mailCompany) return true;
  return false;
}

export type ResolvedHistory = {
  complete: true;
  firstCount: number;
  followCount: number;
  pending: number;
  firstAddress?: string;
  firstMessageId?: string;
  firstSentAt?: string;
};

export function resolveOutreachHistory(input: { self: Identity; recipient: string; mails: HistoryMail[] }): ResolvedHistory | { complete: false } {
  if (!knownIdentity(input.self)) return { complete: false };
  const recipient = normalizeMailbox(input.recipient);
  if (!recipient) return { complete: false };
  let firstCount = 0;
  let followCount = 0;
  let pending = 0;
  let firstAddress: string | undefined;
  let firstMessageId: string | undefined;
  let firstSentAt: string | undefined;
  for (const mail of input.mails) {
    if (!sameParty(mail, input.self, recipient)) continue;
    if (!mail.kind || !OUTREACH_KINDS.has(mail.kind)) {
      if (mail.kind && /acquisition/i.test(mail.kind)) return { complete: false };
      continue;
    }
    if (mail.emailMode !== "LIVE" && mail.emailMode !== "TEST") return { complete: false };
    const sent = Boolean(mail.sentAt) && (mail.status === "sent" || mail.status === "delivered");
    const open = !mail.sentAt && (mail.status === "queued" || mail.status === "failed");
    if (!sent && !open && mail.status !== "draft" && mail.status !== "cancelled") return { complete: false };
    if (mail.emailMode !== "LIVE") continue;
    if (open) pending += 1;
    if (!sent) continue;
    if (FIRST_KINDS.has(mail.kind)) {
      firstCount += 1;
      if (!firstSentAt || (mail.sentAt && mail.sentAt < firstSentAt)) {
        firstSentAt = mail.sentAt ?? undefined;
        firstAddress = normalizeMailbox(mail.toEmail) ?? undefined;
        firstMessageId = mail.resendId?.trim() || undefined;
      }
    } else if (FOLLOW_KINDS.has(mail.kind)) {
      followCount += 1;
    } else {
      return { complete: false };
    }
  }
  return { complete: true, firstCount, followCount, pending, firstAddress, firstMessageId, firstSentAt };
}
