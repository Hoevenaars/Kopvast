import { angles, mailClosing, matchingAngle, stopLine, type Angle } from "./angles";

export function classifyReply(currentText: string) {
  const text = currentText.split(/(?:^|\n)(?:>|On .+ wrote:|Op .+ schreef|Van:|From:|-----Original)/im)[0].trim().toLowerCase();
  if (/\b(stop|afmelden|uitschrijven|unsubscribe|verwijder mij|geen (?:verdere |commerciële )?(?:e-?)?mails?|niet meer (?:benaderen|mailen))\b/.test(text)) return "stop";
  if (/\b(geen interesse|niet geïnteresseerd|geen belangstelling|nee bedankt|geen behoefte)\b/.test(text)) return "decline";
  if (/\b(geen|niet|nee|afwezig|vakantie|out of office|automatisch|later)\b/.test(text)) return "review";
  if (/\b(voorbeeld|referentie|eerder werk|twijfel)\b/.test(text)) return "example";
  if (/\b(interesse|voorstel|offerte|akkoord|graag|prijs)\b/.test(text)) return "proposal";
  return "review";
}

export const references: Partial<Record<Angle,string>> = {
  camp:"Buitengast", stay:"Vierdaagse Logeren", ticket:"Kerklicht", rental:"Kerkje van Persingen",
};
export function nextDraft(action: string, key: Angle | undefined) {
  if (!key || !["proposal","example"].includes(action)) return null;
  const item = angles[key];
  const body = action === "example"
    ? references[key]
      ? "Dank voor je reactie. " + item.idea + " Welk onderdeel wil je in detail zien?"
      : "Dank voor je reactie. " + item.follow + " Sluit dat aan bij je vraag?"
    : "Dank voor je reactie. " + item.idea + "\n\nIk werk eerst de indeling en de stappen uit. Daarna leg ik de werkzaamheden, planning en vaste prijs aan je voor. Wat moet er bij de eerste oplevering zeker werken?";
  return `${body}\n\n${mailClosing}\n\n${stopLine}`;
}

export type Candidate = {id:string; company:string; domain:string; email:string; score:number|null; angle?:Angle; blocked:boolean; basis:boolean; fit:string|null; strong:boolean; contacted:boolean};
export function rank(rows: Candidate[]) {
  const seen = new Set<string>();
  const picks:Candidate[]=[];
  for(const row of [...rows].sort((a,b)=>(b.score??50)-(a.score??50)||a.id.localeCompare(b.id))) {
    if(row.blocked || row.contacted || row.strong || row.fit==="NOT_FIT" || !row.angle || !row.basis || !row.email || !row.company.trim()) continue;
    const keys=[row.email,row.domain,row.company].map(x=>x.trim().toLowerCase()).filter(Boolean);
    if(keys.some(k=>seen.has(k))) continue;
    keys.forEach(k=>seen.add(k));
    picks.push(row);
    if(picks.length===10) break;
  }
  return picks;
}

export type ResultRow = {angle:string; opening:string; reference:string; positive:boolean; meeting:boolean; stage:string; amount:number; chance:number};
export function report(rows:ResultRow[], dimension:"angle"|"opening"|"reference") {
  const groups = new Map<string,{sent:number;positive:number;meetings:number;won:number;pipeline:number;revenue:number}>();
  for (const row of rows) {
    const key=row[dimension];
    const g=groups.get(key)??{sent:0,positive:0,meetings:0,won:0,pipeline:0,revenue:0};
    g.sent++; g.positive+=Number(row.positive); g.meetings+=Number(row.meeting);
    if(row.stage==="won"){g.won++;g.revenue+=row.amount;}
    if(row.stage==="open")g.pipeline+=Math.round(row.amount*row.chance/100);
    groups.set(key,g);
  }
  return [...groups].sort((a,b)=>b[1].won-a[1].won||b[1].positive-a[1].positive);
}

const reserveText: Record<string, string> = {
  live_paused: "Live-verzending staat uit. Er gaat niets naar dit prospect tot je de vrijgave apart aanzet.",
  database: "De reservering in de database is mislukt. Er is niets verzonden.",
  contact: "Dit contact mag nu niet worden benaderd.",
  invalid: "De verzendgegevens kloppen niet. Er is niets verzonden.",
  basis: "Er is geen geldige grondslag om dit adres te mailen.",
  reply: "Er is al een reactie. Opvolging stopt.",
  duplicate: "Dit adres, bedrijf of dossier is in de afgelopen 90 dagen al benaderd.",
  limit: "Het maximum van tien acquisitiemails per 24 uur is bereikt.",
  reputation: "Verzending is gestopt na een klacht of te veel bounces.",
  suppressed: "Dit adres of domein staat op de blokkadelijst.",
};

export function reserveReasonText(code: string) {
  return reserveText[code] ?? "Verzending is tegengehouden. Er is niets verzonden.";
}

export function acquisitionMailMeta(body: string) {
  const angle = matchingAngle(body);
  const reference = angle ? references[angle] ?? "Geen" : "Geen";
  const opening = !angle ? "onbekend" : body.includes(angles[angle].opening) ? "standaard" : "eigen";
  return { version: "scout-v2", angle: angle ?? null, reference, opening };
}

export type SendContact = {
  email?: string | null;
  contact_status?: string | null;
  do_not_contact?: boolean | null;
  legal_note?: string | null;
  consent_source?: string | null;
  email_verification_status?: string | null;
};

const sendBasis = ["CONSENTED", "EXISTING_CUSTOMER", "OTHER_VALID_BASIS"];

export function pickSendableContact(contacts: SendContact[]) {
  return contacts.find((item) => {
    const email = item.email?.trim();
    if (!email) return false;
    if (item.do_not_contact || item.email_verification_status === "BOUNCED") return false;
    if (["BLOCKED", "DO_NOT_CONTACT"].includes(item.contact_status ?? "")) return false;
    return sendBasis.includes(item.contact_status ?? "") && Boolean(item.legal_note?.trim() || item.consent_source?.trim());
  }) ?? null;
}

function hostName(value: string) {
  return value.trim().toLowerCase().replace(/^www\./, "");
}

export function isSuppressedAddress(
  email: string,
  domain: string,
  entries: { email?: string | null; domain?: string | null }[]
) {
  const mail = email.trim().toLowerCase();
  const hosts = new Set([hostName(domain), hostName(mail.split("@")[1] ?? "")].filter(Boolean));
  return entries.some((entry) => {
    if (entry.email && entry.email.trim().toLowerCase() === mail) return true;
    const blocked = entry.domain ? hostName(entry.domain) : "";
    return Boolean(blocked && hosts.has(blocked));
  });
}
