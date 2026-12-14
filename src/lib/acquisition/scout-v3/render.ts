import { STOP, copyIssues, renderPlain } from "./core";
import { escapeMailHtml, isNeedsEvidenceDraft } from "./status";

export function isScoutV3Body(body: string | null | undefined) {
  const value = body ?? "";
  return value.includes(STOP) && value.includes("Groet,\nNick") && value.includes("kopvast.nl");
}

export function isScoutV3Template(templateVersion: string | null | undefined, promptVersion: string | null | undefined) {
  return templateVersion === "scout-v3" || promptVersion === "scout-v3";
}

/** Zelfde tekst als de verzending. Geen keuzelinks, geen tracking, geen oude shell. */
export function renderAcquisitionPlain(subject: string, body: string) {
  if (isScoutV3Body(body)) {
    try {
      const rendered = renderPlain({ subject, body });
      return { html: rendered.html, text: rendered.text, tracked: false as const };
    } catch {
      return { html: escapeMailHtml(body), text: body, tracked: false as const };
    }
  }
  if (isNeedsEvidenceDraft(subject, body) || body.includes(STOP)) {
    return { html: escapeMailHtml(body), text: body, tracked: false as const };
  }
  return null;
}

export function bypassesTracking(subject: string, body: string) {
  return renderAcquisitionPlain(subject, body) !== null && (isScoutV3Body(body) || isNeedsEvidenceDraft(subject, body) || body.includes(STOP));
}

export function v3CopyProblems(subject: string, body: string) {
  if (!isScoutV3Body(body)) return ["Geen Scout V3-tekst"];
  return copyIssues(subject, body);
}
