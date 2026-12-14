import { copyIssues, digest, draft, type DraftInput, type MailDraft } from "./core";
import { oneClickHeaders, unsubscribeUrl } from "./unsubscribe";

const STOP_LINE = "\nGeen verdere mails? Antwoord met stop.";

export function attachUnsubscribe(mail: MailDraft, url: string): MailDraft | { ok: false; issues: string[] } {
  if (!url.startsWith("https://") || url.includes("?") || /[\s<>]/.test(url)) {
    return { ok: false, issues: ["Afmeldroute ontbreekt of is ongeldig"] };
  }
  if (!mail.body.endsWith(STOP_LINE.slice(1)) || !mail.body.includes(STOP_LINE)) {
    return { ok: false, issues: ["Afmeldroute ontbreekt of is ongeldig"] };
  }
  const body = mail.body.replace(STOP_LINE, `\nAfmelden: ${url}${STOP_LINE}`);
  const issues = copyIssues(mail.subject, body);
  if (issues.length) return { ok: false, issues };
  return { ...mail, body, digest: digest(mail.subject, body) };
}

export function composeDraft(input: DraftInput, now = Date.now(), unsubscribe?: string | null) {
  const result = draft(input, now);
  if (!result.ok || !unsubscribe) return result;
  return attachUnsubscribe(result, unsubscribe);
}

export function headersFor(phase: MailDraft["phase"], url: string | null, rfcId: string | null) {
  const headers: Record<string, string> = {};
  if (url) Object.assign(headers, oneClickHeaders(url));
  if (phase === "follow" && rfcId) {
    headers["In-Reply-To"] = rfcId;
    headers.References = rfcId;
  }
  return headers;
}

export function unsubscribeLinkIn(body: string) {
  const match = body.match(/Afmelden: (https:\/\/\S+)/);
  const url = match?.[1];
  if (!url || url.includes("?")) return null;
  return url;
}

export { unsubscribeUrl };
