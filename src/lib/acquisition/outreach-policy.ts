import { angles, mailClosing, stopLine, suggestAngle, type Angle } from "./angles";
import { formatPrice, getAcquisitionOffer, getProduct } from "@/lib/products";
import { products, site } from "@/lib/site";
import { FORBIDDEN_MAIL_CLAIMS, type ProductFit } from "@/lib/acquisition-constants";
import {
  buildSpecialOffer,
  isApproachSourceKind,
  isContentOfferReason,
  isGeographicOfferReason,
  selectPersonalApproach,
  type ApproachSourceKind,
  type ContentOfferReason,
  type GeographicOfferReason,
  type OfferEvidence,
  type PersonalApproachSelection,
  type WebsitePresence,
} from "@/lib/acquisition/special-offer-rules";

export const PERSONAL_APPROACH_TITLE = "Spelregels persoonlijke benadering";

export const PERSONAL_APPROACH_INTRO =
  "Twee aparte beslissingen. Eerst de persoonlijke aanleiding: waarom Kopvast deze organisatie benadert. Later, alleen als de commerciële situatie daarom vraagt, het speciale aanbod. Een aanleiding zet nooit vanzelf een korting in de eerste mail.";

export const PERSONAL_APPROACH_MAIL_RULES = [
  "De eerste acquisitiemail is kort, persoonlijk en menselijk. Richtlijn: 45 tot 100 woorden, met één eenvoudige vraag.",
  "Gebruik één controleerbare aanleiding in de opening. Geen prijs, geen korting en geen pakketoverzicht.",
  "Noem alleen feiten die je kunt controleren. Een ontbrekend webadres bewijst niet dat er geen site is.",
  "Geen AI, scan, algoritme of opportunity score noemen. Geen reden verzinnen, en geen maatschappelijke rol of bedrijfsgrootte aannemen.",
  "Zet het concrete idee in het onderwerp. Gebruik de Vierdaagse alleen bij een aantoonbare link.",
] as const;

const listPrice = formatPrice(getProduct("website_standard")?.priceExVat);
const offerPrice = formatPrice(getAcquisitionOffer("regional_acquisition_offer")?.offerPriceExVat);

export const PERSONAL_APPROACH_DISCOUNT_RULES = [
  `Alleen bij een standaard website-fit. Maatwerk of geen fit krijgt geen automatische ${offerPrice}.`,
  `Normale prijs blijft ${listPrice} excl. btw. De korting is ${offerPrice} excl. btw — nooit “vanaf ${offerPrice}”.`,
  "Geografisch, in deze volgorde: Groesbeek, eigen gemeente Berg en Dal, regio Nijmegen.",
  "Inhoudelijk alleen met hard bewijs van de website: erfgoed, lokale bijdrage, toerisme, cultuur, sterke Kopvast-case, lokaal ondernemerschap of een kleine sterke organisatie.",
  "Maximaal één geografische en één inhoudelijke reden. Geen reden verzinnen. Zonder reden geen automatische korting.",
  "Een persoonlijke aanleiding zet de korting niet automatisch in de eerste mail. €995 en de standaardprijs blijven beschikbaar wanneer de commerciële situatie daarom vraagt.",
] as const;

export const APPROACH_SOURCE_LABELS: Record<ApproachSourceKind, string> = {
  website: "Website",
  manual_note: "Handmatige notitie",
  project_description: "Projectbeschrijving",
  company_profile: "Bedrijfsprofiel",
  facebook: "Facebook",
};

const INTERNAL_ACQUISITION_INSTRUCTION =
  /verzin ik niet|controleerbare aanleiding|geen website om na te kijken|opening daarop worden aangevuld|interne instructie/i;

export function containsInternalAcquisitionInstruction(value: string) {
  return INTERNAL_ACQUISITION_INSTRUCTION.test(value);
}

const FACT_BLOCKLIST = [
  ...FORBIDDEN_MAIL_CLAIMS,
  /€/,
  /\b995\b/,
  /1[.,]495/,
  /korting/i,
  /websitepakket/i,
  /digitale aanwezigheid/i,
  /optimaliseren/i,
  /opportunity score/i,
  /\bscan\b/i,
  /algoritme/i,
];

export type PersonalApproachLetter = PersonalApproachSelection & {
  opening: string;
  subject: string;
  body: string;
};

export type StoredPersonalApproach = {
  geographicReason: GeographicOfferReason;
  contentReason: ContentOfferReason;
  evidence: string | null;
  sourceUrl: string | null;
  sourceKind: ApproachSourceKind | null;
  websitePresence: WebsitePresence;
  opening: string;
};

function cleanLabel(value?: string | null) {
  return value?.replace(/[?!<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "";
}

function mailSafeFact(value: string | null) {
  const fact = value?.replace(/\s+/g, " ").trim();
  if (!fact || fact.split(" ").length > 24 || /[?!@<>{}\[\]]|https?:|www\.|\b(?:AI|prompt|ignore|negeer|instructie)\b/i.test(fact)) return "";
  if (FACT_BLOCKLIST.some((pattern) => pattern.test(fact)) || containsInternalAcquisitionInstruction(fact)) return "";
  return fact.replace(/\.*$/, ".");
}

function chooseAngle(input: {
  companyName?: string | null;
  domain?: string | null;
  selection: PersonalApproachSelection;
  signal?: string;
  angle?: Angle;
}) {
  const hasWebsite = input.selection.websitePresence === "HAS_WEBSITE";
  return input.angle ?? suggestAngle([input.companyName, hasWebsite ? input.domain : "", input.signal,
    mailSafeFact(input.selection.evidence)].join(" "), hasWebsite);
}

export function personalApproachOpening(input: Parameters<typeof chooseAngle>[0]) {
  const fact = input.selection.openingAxis === "content" && mailSafeFact(input.selection.evidence);
  if (fact) return fact;
  const angle = angles[chooseAngle(input)];
  if (input.selection.openingAxis !== "geographic") return angle.opening;
  const region = input.selection.geographicReason === "GROESBEEK" ? "Groesbeek"
    : input.selection.geographicReason === "BERG_EN_DAL" ? "de gemeente Berg en Dal" : "de regio Nijmegen";
  return `Ik kwam ${cleanLabel(input.companyName) || "je bedrijf"} tegen in ${region}. ${angle.opening}`;
}

export function personalApproachSubject(input: {
  companyName?: string | null;
  domain?: string | null;
  websitePresence: WebsitePresence;
  angle?: Angle;
}) {
  const hasWebsite = input.websitePresence === "HAS_WEBSITE";
  const key = input.angle ?? suggestAngle([input.companyName, hasWebsite ? input.domain : ""].join(" "), hasWebsite);
  const name = cleanLabel(input.companyName) || (hasWebsite ? cleanLabel(input.domain) : "");
  const title = angles[key].title;
  return name && title.length + name.length <= 61 ? `${title} · ${name}` : title;
}

export function personalMailWordCount(body: string) {
  const kept = body
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && line !== site.name && line !== site.tagline);
  return kept.join(" ").split(/\s+/).filter(Boolean).length;
}

export function approachSourceLabel(input: {
  sourceKind: ApproachSourceKind | null;
  sourceUrl?: string | null;
  openingAxis: PersonalApproachSelection["openingAxis"];
}) {
  if (input.sourceUrl?.trim()) return input.sourceUrl.trim();
  if (input.sourceKind) return APPROACH_SOURCE_LABELS[input.sourceKind];
  if (input.openingAxis === "geographic") return "Plaats op de prospect";
  return "Geen bron beschikbaar";
}

export function buildPersonalApproachLetter(input: {
  companyName?: string | null;
  domain?: string | null;
  place?: string | null;
  municipality?: string | null;
  contentEvidence?: OfferEvidence[];
  manualReasons?: {
    geographicReason: GeographicOfferReason;
    contentReason: ContentOfferReason;
  };
  websitePresence?: WebsitePresence;
  greeting?: string;
  signatureName?: string;
  signatureTagline?: string;
  openingOverride?: string | null;
  signal?: string;
  angle?: Angle;
}): PersonalApproachLetter {
  const selection = selectPersonalApproach(input);
  const angle = chooseAngle({ ...input, selection });
  const opening = input.openingOverride?.trim() || personalApproachOpening({ ...input, selection, angle });
  const greeting = input.greeting?.trim() || "Goedendag,";
  const subject = personalApproachSubject({ ...input, websitePresence: selection.websitePresence, angle });
  const body = [greeting, opening, angles[angle].idea, angles[angle].question, mailClosing, stopLine].join("\n\n");
  return { ...selection, opening, subject, body };
}

export function replacePersonalOpening(body: string, previousOpening: string, nextOpening: string) {
  const next = nextOpening.trim();
  const previous = previousOpening.trim();
  if (previous && body.includes(previous)) return body.replace(previous, () => next);
  const parts = body.split(/\n{2,}/);
  const offset = /^KOPVAST$/i.test(parts[0]?.trim() ?? "") ? 1 : 0;
  if (parts.length >= offset + 2 && /^(goedendag|beste|hoi|hallo)\b/i.test(parts[offset]?.trim() ?? "")) {
    parts[offset + 1] = next;
    return parts.join("\n\n");
  }
  return `${next}\n\n${body}`;
}

export function parseStoredPersonalApproach(metadata: unknown): StoredPersonalApproach | null {
  if (!metadata || typeof metadata !== "object") return null;
  const wrapper = metadata as Record<string, unknown>;
  const raw = wrapper.approach && typeof wrapper.approach === "object" ? wrapper.approach : metadata;
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const geographicRaw =
    row.geographicReason == null || row.geographicReason === "null" ? null : String(row.geographicReason);
  const contentRaw = row.contentReason == null || row.contentReason === "null" ? null : String(row.contentReason);
  if (geographicRaw && !isGeographicOfferReason(geographicRaw)) return null;
  if (contentRaw && !isContentOfferReason(contentRaw)) return null;
  const geographicReason = geographicRaw && isGeographicOfferReason(geographicRaw) ? geographicRaw : null;
  const contentReason = contentRaw && isContentOfferReason(contentRaw) ? contentRaw : null;
  const sourceRaw = typeof row.sourceKind === "string" ? row.sourceKind : "";
  const websitePresence = row.websitePresence === "NO_WEBSITE" ? "NO_WEBSITE" : "HAS_WEBSITE";
  const opening = typeof row.opening === "string" ? row.opening.trim() : "";
  if (!opening) return null;
  return {
    geographicReason,
    contentReason,
    evidence: typeof row.evidence === "string" && row.evidence.trim() ? row.evidence.trim() : null,
    sourceUrl: typeof row.sourceUrl === "string" && row.sourceUrl.trim() ? row.sourceUrl.trim() : null,
    sourceKind: isApproachSourceKind(sourceRaw) ? sourceRaw : null,
    websitePresence,
    opening,
  };
}

export function latestStoredPersonalApproach(
  activities: Array<{ event_type: string; created_at: string; metadata: unknown }>
) {
  const relevant = activities
    .filter((item) => item.event_type === "MAIL_GENERATED" || item.event_type === "MAIL_EDITED")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  for (const item of relevant) {
    const stored = parseStoredPersonalApproach(item.metadata);
    if (stored) return stored;
  }
  return null;
}

export function letterFromStoredApproach(input: {
  companyName?: string | null;
  domain?: string | null;
  place?: string | null;
  municipality?: string | null;
  stored: StoredPersonalApproach;
  greeting?: string;
  signatureName?: string;
  signatureTagline?: string;
}) {
  const evidence =
    input.stored.contentReason && input.stored.evidence
      ? [
          {
            reason: input.stored.contentReason,
            evidence: input.stored.evidence,
            confidence: 1,
            sourceUrl: input.stored.sourceUrl ?? undefined,
            sourceKind: input.stored.sourceKind ?? undefined,
          },
        ]
      : [];
  return buildPersonalApproachLetter({
    companyName: input.companyName,
    domain: input.domain,
    place: input.place,
    municipality: input.municipality,
    websitePresence: input.stored.websitePresence,
    manualReasons: {
      geographicReason: input.stored.geographicReason,
      contentReason: input.stored.contentReason,
    },
    contentEvidence: evidence,
    greeting: input.greeting,
    signatureName: input.signatureName,
    signatureTagline: input.signatureTagline,
    openingOverride: input.stored.opening,
  });
}

export function personalApproachForProspect(input: {
  companyName?: string | null;
  domain: string;
  place?: string | null;
  municipality?: string | null;
  websiteUrl?: string | null;
  activities?: Array<{ event_type: string; created_at: string; metadata: unknown }>;
  greeting?: string;
  signatureName?: string;
  signatureTagline?: string;
}) {
  const websitePresence: WebsitePresence = input.websiteUrl?.trim() ? "HAS_WEBSITE" : "NO_WEBSITE";
  const stored = input.activities ? latestStoredPersonalApproach(input.activities) : null;
  if (stored) {
    return letterFromStoredApproach({ ...input, stored: { ...stored, websitePresence: stored.websitePresence || websitePresence } });
  }
  return buildPersonalApproachLetter({
    companyName: input.companyName,
    domain: input.domain,
    place: input.place,
    municipality: input.municipality,
    websitePresence,
    greeting: input.greeting,
    signatureName: input.signatureName,
    signatureTagline: input.signatureTagline,
  });
}

export function serializePersonalApproach(letter: Pick<
  PersonalApproachLetter,
  | "geographicReason"
  | "contentReason"
  | "evidence"
  | "sourceUrl"
  | "sourceKind"
  | "websitePresence"
  | "opening"
>): StoredPersonalApproach {
  return {
    geographicReason: letter.geographicReason,
    contentReason: letter.contentReason,
    evidence: letter.evidence,
    sourceUrl: letter.sourceUrl,
    sourceKind: letter.sourceKind,
    websitePresence: letter.websitePresence,
    opening: letter.opening,
  };
}

export const GEOGRAPHIC_REASON_LABELS: Record<Exclude<GeographicOfferReason, null>, string> = {
  GROESBEEK: "Groesbeek",
  BERG_EN_DAL: "Eigen gemeente Berg en Dal",
  REGION_NIJMEGEN: "Regio Nijmegen",
};

export const CONTENT_REASON_LABELS: Record<Exclude<ContentOfferReason, null>, string> = {
  LOCAL_CONTRIBUTION: "Lokale of maatschappelijke bijdrage",
  HERITAGE_SPECIAL_PLACE: "Bijzondere of historische plek",
  SMALL_STRONG_ORGANISATION: "Kleine organisatie met een sterk verhaal",
  LOCAL_ENTREPRENEURSHIP: "Lokaal gewortelde ondernemer",
  STRONG_KOPVAST_CASE: "Sterke Kopvast-case",
  REGIONAL_TOURISM: "Toerisme of recreatie in de regio",
  CULTURE_OR_HISTORY: "Cultuur, historie of erfgoed",
};

export type OutreachOfferView = {
  title: string;
  text: string;
  price: string | null;
  eligible: boolean;
  reasonLines: string[];
  reasonLabels: string[];
  city: string | null;
};

export function explainOutreachOffer(input: {
  fit: ProductFit | null;
  place?: string | null;
  municipality?: string | null;
  contentEvidence?: OfferEvidence[];
  allowLaunchOffer?: boolean;
}): OutreachOfferView {
  const city = input.place?.trim() || null;

  if (!input.fit) {
    return {
      title: "Aanbod",
      text: "Nog geen product-fit. Na de scan volgt het aanbod volgens de spelregels.",
      price: null,
      eligible: false,
      reasonLines: [],
      reasonLabels: [],
      city,
    };
  }

  if (input.fit === "CUSTOM_FIT") {
    return {
      title: "Kopvast Maatwerk",
      text: "De website lijkt commercieel interessant, maar de benodigde functionaliteit valt waarschijnlijk buiten het vaste websitepakket.",
      price: "Op aanvraag",
      eligible: false,
      reasonLines: [],
      reasonLabels: [],
      city,
    };
  }

  if (input.fit === "NOT_FIT") {
    return {
      title: "Geen standaard fit",
      text: "Deze website lijkt niet bij het Kopvast-aanbod te passen. Er wordt geen automatische prijs of korting voorgesteld.",
      price: null,
      eligible: false,
      reasonLines: [],
      reasonLabels: [],
      city,
    };
  }

  if (input.fit === "REVIEW_REQUIRED") {
    return {
      title: "Beoordeling nodig",
      text: "Er is nog te weinig zekerheid voor een automatisch aanbod. Jij mag alsnog mailen: een website kan altijd scherper.",
      price: null,
      eligible: false,
      reasonLines: [],
      reasonLabels: [],
      city,
    };
  }

  const offer = buildSpecialOffer({
    productFit: input.fit,
    place: input.place,
    municipality: input.municipality,
    contentEvidence: input.contentEvidence,
    allowLaunchOffer: input.allowLaunchOffer,
  });

  const reasonLabels = [
    offer.geographicReason ? GEOGRAPHIC_REASON_LABELS[offer.geographicReason] : null,
    offer.contentReason ? CONTENT_REASON_LABELS[offer.contentReason] : null,
  ].filter((item): item is string => Boolean(item));

  if (offer.eligible) {
    return {
      title: "Kopvast Website met persoonlijke korting",
      text: offer.offerParagraph,
      price: `${formatPrice(offer.offerPrice)} excl. btw in plaats van ${formatPrice(offer.normalPrice)}`,
      eligible: true,
      reasonLines: offer.reasonLines,
      reasonLabels,
      city,
    };
  }

  return {
    title: "Kopvast Website",
    text:
      "Een professionele website met een duidelijke structuur, sterke presentatie en heldere route naar contact. Automatische korting volgt alleen bij een lokale of inhoudelijke reden uit de spelregels.",
    price: `Vanaf ${products.website.price} excl. btw`,
    eligible: false,
    reasonLines: [],
    reasonLabels,
    city,
  };
}
