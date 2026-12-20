import type { Metadata } from "next";
import { commercialPriceLabel, formatPrice, getProduct, priceCadence } from "@/lib/products";

function catalogDisplay(id: string) {
  const product = getProduct(id);
  if (!product) throw new Error(`Onbekend product ${id}`);
  return {
    name: product.name,
    price: formatPrice(product.priceExVat),
    cadence: priceCadence(product),
    summary: product.description ?? "",
    priceLabel: commercialPriceLabel(product),
  };
}

export const site = {
  name: "Kopvast",
  tagline: "Scherp denken. Sterk uitvoeren.",
  promise: "Je bedrijf is verder dan je website.",
  line: "Persoonlijk waar het telt. Efficiënt waar het kan.",
  /** Canonieke productiehost. Apex `https://kopvast.nl` stuurt door naar www. */
  url: "https://www.kopvast.nl",
  email: "contact@kopvast.nl",
  /** Telefoonnummer pas invullen als het definitief is; tot die tijd blijft het uit de site en de structured data. */
  phone: null as string | null,
  description:
    "Kopvast ontwerpt merken en websites voor ondernemers in de regio Arnhem en Nijmegen, en bouwt de techniek erachter: koppelingen en automatisering die tijd besparen.",
  /** Huisstijl v2: vaste merkteksten. Gebruik deze, verzin geen varianten. */
  brand: {
    kernboodschap: "Je bedrijf is verder dan je website.",
    onderregel: "Wij ontwerpen je merk en je website, en bouwen wat er achter de schermen nodig is.",
    merkregel: "Merk, website en de techniek erachter.",
  },
  /** Werkgebied voor lokale SEO en structured data. Geen adres tonen. */
  areaServed: ["Arnhem", "Nijmegen"] as const,
  regionLabel: "regio Arnhem en Nijmegen",
};

export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = path === "/" ? site.url : `${site.url}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      locale: "nl_NL",
      type: "website",
      siteName: site.name,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export const routes = {
  home: "/",
  websites: "/websites",
  merk: "/merk",
  automatisering: "/automatisering",
  werk: "/werk",
  over: "/over-kopvast",
  werkwijze: "/werkwijze",
  check: "/websitecheck",
  aanvraag: "/aanvraag",
  start: "/start",
  maatwerk: "/maatwerk",
  contact: "/contact",
  privacy: "/privacy",
  cookies: "/cookies",
  voorwaarden: "/voorwaarden",
} as const;

export const nav = [
  { href: routes.werk, label: "Werk" },
  { href: routes.merk, label: "Merk" },
  { href: routes.websites, label: "Website" },
  { href: routes.automatisering, label: "De techniek erachter" },
  { href: routes.werkwijze, label: "Werkwijze" },
];

export const cta = {
  project: { href: `${routes.contact}?cta=project`, label: "Bespreek je project" },
  discuss: { href: routes.contact, label: "Bespreek je project" },
  discover: { href: `${routes.contact}?cta=ontdek`, label: "Ontdek wat mogelijk is" },
  work: { href: routes.werk, label: "Bekijk ons werk" },
  website: { href: `${routes.contact}?dienst=website-nieuw&cta=website`, label: "Bespreek jouw website" },
  websiteScope: { href: `${routes.websites}#pakket`, label: "Bekijk wat inbegrepen is" },
  appearance: { href: `${routes.contact}?dienst=merk&cta=merk`, label: "Bespreek je uitstraling" },
  campaign: { href: `${routes.contact}?dienst=marketing&cta=marketing`, label: "Bespreek je campagne of middel" },
  automation: { href: `${routes.contact}?dienst=automatisering&cta=automatisering`, label: "Bespreek wat slimmer kan" },
  check: { href: routes.check, label: "Doe de websitecheck" },
  custom: { href: routes.maatwerk, label: "Bespreek een specifieke vraag" },
  package: { href: routes.websites, label: "Bekijk websites" },
  start: { href: `${routes.contact}?dienst=website-nieuw&cta=website`, label: "Bespreek jouw website" },
  customIdea: { href: routes.contact, label: "Bespreek je idee" },
  merk: { href: routes.merk, label: "Bekijk merk en ontwerp" },
  marketing: { href: routes.merk, label: "Bekijk merk en middelen" },
  templates: { href: `${routes.merk}#sjablonen`, label: "Bekijk de sjablonen" },
  refresh: { href: `${routes.merk}#merkrefresh`, label: "Bekijk de merkrefresh" },
};

const websiteProduct = catalogDisplay("website_standard");

export const products = {
  website: {
    ...websiteProduct,
    priceLabel: websiteProduct.price,
  },
  hosting: catalogDisplay("hosting"),
  hostingPlus: catalogDisplay("hosting_plus"),
  beheer: catalogDisplay("managed"),
  merkrefresh: catalogDisplay("merkrefresh"),
  sjablonen: catalogDisplay("templates"),
};

export const includedWebsite = [
  "maximaal zes kernpagina’s",
  "responsive ontwerp",
  "één taal",
  "duidelijke navigatie",
  "contactformulier",
  "basis SEO",
  "verwerking van bestaande content",
  "één correctieronde",
  "reguliere migratie",
  "technische oplevercontrole",
];

export const includedHosting = [...(getProduct("hosting")?.includes ?? [])];

export const includedBeheer = [...(getProduct("managed")?.includes ?? [])];

export const merkRefreshItems = [
  "kleuren",
  "typografie",
  "beeldrichting",
  "schrijfstijl",
  "visuele regels",
  "compacte merkset",
];

export const excludedWebsite = [
  "meer dan zes kernpagina’s",
  "extra talen",
  "webshop, reserveringen of een klantomgeving",
  "koppelingen met andere software",
  "een volledige nieuwe merkidentiteit",
  "hosting en beheer, tenzij dat apart in het voorstel staat",
];

export const audiences = [
  {
    title: "Nog geen website",
    text: "Klanten zoeken je online en vinden niets, of je concurrent. Kopvast zet je in één traject goed neer: merk én site.",
  },
  {
    title: "Een site die niet meer past",
    text: "Je bedrijf is gegroeid, je site niet. Tijd voor een uitstraling die laat zien hoe goed je werk is.",
  },
  {
    title: "Te veel handwerk",
    text: "Offertes, planning en administratie kosten uren die je liever aan klanten besteedt. Kopvast automatiseert het.",
  },
];

export const reasons = [
  {
    title: "Je weet wat je krijgt",
    text: "Eerst de vraag, dan een voorstel dat daarbij past. Scope en prijs staan op papier.",
  },
  {
    title: "Eén herkenbare lijn",
    text: "Website, merk en middelen vertellen hetzelfde verhaal, online en op papier.",
  },
  {
    title: "Een partij die het ook maakt",
    text: "Van de eerste pagina tot het formulier dat een aanvraag opvangt. Jij kijkt mee op de momenten die ertoe doen.",
  },
  {
    title: "Laagdrempelig beginnen",
    text: "Een bericht is genoeg. Kennismaken verplicht tot niets. Een opdracht ontstaat pas na een voorstel dat je accepteert.",
  },
];

export const processSteps = [
  {
    n: "01",
    title: "Kennismaken",
    text: "We brengen je bedrijf, je doelen en je knelpunten scherp in kaart.",
  },
  {
    n: "02",
    title: "Voorstel",
    text: "Vaste scope, vaste planning en een vaste prijs. Geen verrassingen achteraf.",
  },
  {
    n: "03",
    title: "Bouwen",
    text: "Ontwerp en code, met jou aan tafel bij elk beslismoment.",
  },
  {
    n: "04",
    title: "Live",
    text: "Livegang en overdracht. Hosting, beheer of doorontwikkeling als we dat afspreken.",
  },
];

export const services = [
  {
    href: routes.merk,
    label: "Merk",
    title: "Merk",
    text: "Logo, huisstijl, tone of voice en de middelen die je dagelijks gebruikt: offertes, presentaties en social.",
    result: "Een merk dat overal herkenbaar staat, van gevel tot offerte.",
  },
  {
    href: routes.websites,
    label: "Website",
    title: "Website",
    text: "Een snelle, foutloze website in eigen code. Als vast pakket of als maatwerk.",
    result: "Een site die laat zien hoe goed je werk is en contact eenvoudig maakt.",
  },
  {
    href: routes.automatisering,
    label: "De techniek erachter",
    title: "De techniek erachter",
    text: "Aanvragen, offertes en planning gekoppeld en geautomatiseerd, met AI waar het echt tijd oplevert.",
    result: "Minder handwerk en dubbele administratie, meer tijd voor klanten.",
  },
];

export const propositions = services.map((item) => ({
  href: item.href,
  title: item.title,
  label: item.label,
  text: item.text,
  result: item.result,
  cta: "Bekijk de dienst",
}));

/** Film op een casepagina. Ontbreekt het veld, dan blijft de stille schermopname staan. */
export type ProjectShowcase = {
  poster: string;
  width: number;
  height: number;
  caption: string;
  chapters: readonly { time: number; label: string }[];
  sources: readonly { src: string; type: "video/webm" | "video/mp4"; media?: string }[];
};

export type PracticeCase = {
  slug: string;
  name: string;
  sector: string;
  title: string;
  question: string;
  delivered: string;
  features: readonly string[];
  tech: readonly string[];
  liveUrl: string;
  note?: string;
  /** Interne bronverwijzing. Niet op de publieke pagina zetten. */
  source: string;
  images: {
    desktop: string;
    mobile: string;
    altDesktop: string;
    altMobile: string;
  };
  showcase?: ProjectShowcase;
};

export function casePath(slug: string) {
  return `${routes.werk}/${slug}`;
}

export const practiceCases: readonly PracticeCase[] = [
  {
    slug: "kerklicht",
    name: "Kerklicht",
    sector: "Cultuur, evenementen en ticketverkoop",
    title: "Van concertconcept tot eigen ticketplatform.",
    question:
      "Ontwikkel een eigen premium concertmerk rondom kaarslichtconcerten in het historische Kerkje van Persingen en maak directe online ticketverkoop mogelijk.",
    delivered:
      "Een eigen merkidentiteit, website, visuele campagnes en videoproducties, gekoppeld aan een ticketplatform met interactieve stoelplattegrond, online betalingen, QR-toegangscontrole en beheeromgeving.",
    features: ["Merkidentiteit en website", "Ticketplatform", "Interactieve stoelplattegrond", "Online betalingen", "QR-toegangscontrole", "Beheeromgeving"],
    tech: ["Astro", "Vercel", "Supabase", "Mollie", "Resend"],
    liveUrl: "https://www.kerklicht.nl",
    note: "Kerklicht organiseert kaarslichtconcerten in het Kerkje van Persingen.",
    source: "Hoevenaars/kerklicht.nl",
    images: {
      desktop: "/images/cases/kerklicht/desktop.png",
      mobile: "/images/cases/kerklicht/mobile.png",
      altDesktop: "Homepage van Kerklicht op een desktopscherm",
      altMobile: "Homepage van Kerklicht op een telefoon",
    },
    showcase: {
      poster: "/video/showcases/kerklicht/poster.webp",
      width: 1280,
      height: 720,
      caption: "Van de avond tot de deur. De schermen na de homepage zijn een offline demo met fictieve gegevens.",
      chapters: [
        { time: 0, label: "Beleving" },
        { time: 2.55, label: "Ticketing" },
        { time: 5.75, label: "Betaling" },
        { time: 8.65, label: "Beheer" },
        { time: 11.35, label: "Toegang" },
        { time: 13.85, label: "Kopvast" },
      ],
      sources: [
        { src: "/video/showcases/kerklicht/mobile.webm", type: "video/webm", media: "(max-width: 767px)" },
        { src: "/video/showcases/kerklicht/desktop.webm", type: "video/webm", media: "(min-width: 768px)" },
        { src: "/video/showcases/kerklicht/mobile.mp4", type: "video/mp4", media: "(max-width: 767px)" },
        { src: "/video/showcases/kerklicht/desktop.mp4", type: "video/mp4" },
      ],
    },
  },
  {
    slug: "kerkje-van-persingen",
    name: "Kerkje van Persingen",
    sector: "Cultuur, monumenten en verhuur",
    title: "Van historisch monument tot digitaal verhuurproces.",
    question: "Moderniseer de digitale presentatie van het historische kerkje en digitaliseer het verhuurproces, van aanvraag tot financieel beheer.",
    delivered:
      "Een nieuwe website met activiteitenagenda en reserveringsaanvraag, gekoppeld aan een beheeromgeving voor bestuursbesluiten, verhuurcontracten, facturatie, betalingen en geautomatiseerde communicatie.",
    features: ["Website", "Activiteitenagenda", "Reserveringsaanvraag", "Beheer van contracten, facturen en betalingen", "Geautomatiseerde communicatie"],
    tech: ["Astro", "Vercel", "Supabase", "Mollie", "Resend"],
    liveUrl: "https://kerkjepersingen.nl",
    source: "Hoevenaars/KerkjevanPersingen",
    images: {
      desktop: "/images/cases/kerkje-van-persingen/desktop.png",
      mobile: "/images/cases/kerkje-van-persingen/mobile.png",
      altDesktop: "Homepage van Kerkje van Persingen op een desktopscherm",
      altMobile: "Homepage van Kerkje van Persingen op een telefoon",
    },
    showcase: {
      poster: "/video/showcases/kerkje-van-persingen/poster.webp",
      width: 1440,
      height: 810,
      caption: "Van verhuuraanvraag tot sluitend digitaal dossier. De actuele beheercomponenten en beslis- en rekenregels zijn lokaal gebruikt met fictieve demogegevens en gesimuleerde betalingen en verzendingen. Geen live resultaten.",
      chapters: [
        { time: 0, label: "Project" },
        { time: 1.5, label: "Aanvraag" },
        { time: 3.4, label: "Beslisregels" },
        { time: 6.55, label: "Contractmachine" },
        { time: 9.8, label: "Automatisering" },
        { time: 13, label: "Betaalverwerking" },
        { time: 16.25, label: "Beheer" },
      ],
      sources: [
        { src: "/video/showcases/kerkje-van-persingen/desktop.mp4", type: "video/mp4" },
      ],
    },
  },
  {
    slug: "buitengast",
    name: "Buitengast",
    sector: "Recreatie, hospitality en camping",
    title: "Van campingwebsite tot geïntegreerd reserveringssysteem.",
    question: "Geef de Vierdaagsecamping een sterke online presentatie en maak reserveringen, beschikbaarheid en het dagelijkse beheer vanuit één systeem hanteerbaar.",
    delivered:
      "Een nieuwe website met een geïntegreerde boekingsflow, tarieven, interactieve plattegrond, online betalingen, bevestigingsmails en een eigen operationele beheeromgeving.",
    features: ["Website", "Boekingsflow", "Tarieven", "Interactieve plattegrond", "Online betalingen", "Bevestigingsmails", "Beheeromgeving"],
    tech: ["Next.js", "Vercel", "Supabase", "Mollie", "Resend"],
    liveUrl: "https://www.buitengast.nl/nl",
    source: "Hoevenaars/Buitengast-Site",
    images: {
      desktop: "/images/cases/buitengast/desktop.png",
      mobile: "/images/cases/buitengast/mobile.png",
      altDesktop: "Homepage van Buitengast op een desktopscherm",
      altMobile: "Homepage van Buitengast op een telefoon",
    },
  },
  {
    slug: "vierdaagse-logeren",
    name: "Vierdaagse Logeren",
    sector: "Toerisme, verblijf en platformontwikkeling",
    title: "Van zoekvraag naar een eigen leadplatform.",
    question: "Ontwikkel een onafhankelijk platform dat Vierdaagselopers helpt een slaapplaats te vinden en hun vraag verbindt met accommodatieaanbieders.",
    delivered:
      "Een nieuw digitaal merk en meertalige leadgeneratiewebsite met aanmeld- en partnerformulieren, toestemmingsbeheer, database en e-mailintegratie, gebouwd met een SEO- en GEO-gerichte websitestructuur.",
    features: ["Meertalige website", "Aanmeldformulier voor lopers", "Partnerformulier", "Toestemmingsbeheer", "Database en e-mail"],
    tech: ["Astro", "Vercel", "Supabase", "Resend"],
    liveUrl: "https://www.vierdaagselogeren.nl/",
    note: "Onafhankelijk leadplatform. Geen officieel platform van de Nijmeegse Vierdaagse. Geen online boekingsgarantie.",
    source: "Hoevenaars/Vierdaagse-logeren",
    images: {
      desktop: "/images/cases/vierdaagse-logeren/desktop.png",
      mobile: "/images/cases/vierdaagse-logeren/mobile.png",
      altDesktop: "Homepage van Vierdaagse Logeren op een desktopscherm",
      altMobile: "Homepage van Vierdaagse Logeren op een telefoon",
    },
    showcase: {
      poster: "/video/showcases/vierdaagse-logeren/poster.webp",
      width: 1440,
      height: 810,
      caption: "Van zoekvraag tot accommodatieaanbod. De matchingengine, aanbiedersreacties en het managementdashboard in deze film zijn onderdelen van het conceptplatform. De film gebruikt uitsluitend fictieve demogegevens; dit zijn geen live resultaten.",
      chapters: [
        { time: 0, label: "Leadformulier" },
        { time: 3, label: "Accommodaties" },
        { time: 5.6, label: "Matching" },
        { time: 9.1, label: "Aanbiedersreactie" },
        { time: 12.3, label: "Dashboard" },
      ],
      sources: [
        { src: "/video/showcases/vierdaagse-logeren/desktop.mp4", type: "video/mp4" },
      ],
    },
  },
];

export function practiceCase(slug: string) {
  return practiceCases.find((item) => item.slug === slug);
}

export const websitePages = [
  "Home",
  "Aanbod / diensten",
  "Over het bedrijf",
  "Werk / voorbeelden",
  "Veelgestelde vragen",
  "Contact",
];

export const brandStates = [
  { value: "sterk", label: "We hebben een sterke huisstijl" },
  { value: "verouderd", label: "De uitstraling is verouderd of versnipperd" },
  { value: "geen", label: "Er is nog geen vaste merkstijl" },
];

export const assetOptions = [
  { value: "logo", label: "Logo en huisstijlbestanden" },
  { value: "foto", label: "Eigen fotografie" },
  { value: "tekst", label: "Bestaande teksten" },
  { value: "geen", label: "Nog weinig bruikbare middelen" },
];

export const customFeatures = [
  { value: "meer-paginas", label: "Meer dan zes pagina’s" },
  { value: "webshop", label: "Webshop" },
  { value: "reserveren", label: "Reserverings- of boekingssysteem" },
  { value: "portaal", label: "Klantomgeving" },
  { value: "talen", label: "Extra talen" },
  { value: "koppelingen", label: "Koppelingen met andere software" },
  { value: "campagne", label: "Campagne of landingspagina" },
  { value: "anders", label: "Iets anders" },
];

export const sizeOptions = [
  { value: "compact", label: "Compact", text: "Eén duidelijke uitbreiding op het vaste pakket." },
  { value: "middel", label: "Middel", text: "Meerdere pagina’s of een specifieke functie." },
  { value: "groot", label: "Uitgebreid", text: "Webshop, portaal of een grotere digitale omgeving." },
];

export const timingOptions = [
  { value: "snel", label: "Zo snel als het goed kan" },
  { value: "kwartaal", label: "Binnen drie maanden" },
  { value: "oriënterend", label: "Eerst oriënteren" },
];
