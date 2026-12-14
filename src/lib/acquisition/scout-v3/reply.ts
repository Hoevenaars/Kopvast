import { classifyReply } from "@/lib/acquisition/strategy";

export type ReplyIntent = "call" | "plan" | "preview" | null;
export type ReplyOutcome = ReturnType<typeof classifyReply>;

/** Intern label. De RPC-uitkomst blijft een bestaande V2-waarde en stopt de opvolging. */
export function classifyReplyV3(currentText: string): { outcome: ReplyOutcome; intent: ReplyIntent } {
  const outcome = classifyReply(currentText);
  const text = currentText.split(/(?:^|\n)(?:>|On .+ wrote:|Op .+ schreef|Van:|From:|-----Original)/im)[0].trim().toLowerCase();
  let intent: ReplyIntent = null;
  if (/\b(bellen|bel me|telefoon|kwartier)\b/.test(text)) intent = "call";
  else if (/\b(visuele opzet|preview|voorbeeldpagina)\b/.test(text)) intent = "preview";
  else if (/\b(kort plan|plan)\b/.test(text)) intent = "plan";
  return { outcome, intent };
}
