export const NEEDS_EVIDENCE_SUBJECT = "Aanleiding nodig";
export const NEEDS_EVIDENCE_BODY =
  "Aanleiding nodig. Dit concept is niet verzendbaar tot een bron door een mens is bevestigd.";

export function isNeedsEvidenceDraft(subject: string | null | undefined, body: string | null | undefined) {
  return subject === NEEDS_EVIDENCE_SUBJECT || (body ?? "").startsWith("Aanleiding nodig.");
}

export function escapeMailHtml(body: string) {
  const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return (
    '<!doctype html><html lang="nl"><body style="font:15px Arial,sans-serif;color:#111;line-height:1.55"><p>' +
    esc(body) +
    "</p></body></html>"
  );
}
