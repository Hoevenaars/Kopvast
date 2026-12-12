import { FORBIDDEN_MAIL_CLAIMS } from "../acquisition-constants";

export const angles = {
  stay: {
    label: "Vierdaagse · logies",
    title: "Overnachten tijdens de Vierdaagse",
    opening: "Een bed is één ding. Wie de Vierdaagse loopt, wil ook weten of er vóór vertrek ontbijt is en hoe je bij de start komt.",
    idea: "Voor Vierdaagse Logeren maakten we één formulier waarmee wandelaars een slaapplaats aanvragen. Bij jullie zou ik direct de vrije nachten, ontbijttijden en het vervoer laten zien.",
    question: "Zal ik de indeling voor die pagina mailen?",
    follow: "Ik zou bovenaan beginnen met de vrije nachten. Dan ziet een wandelaar meteen of de reis past.",
  },
  camp: {
    label: "Vierdaagse · camping",
    title: "Kampeerplekken voor de Vierdaagse",
    opening: "Een wandelaar met een tentje zoekt een andere plek dan een groep met een camper.",
    idea: "Voor Buitengast bouwden we een plattegrond waarop gasten zelf een vrije plek kiezen en boeken. Voor de Vierdaagse zou ik eerst vragen waarmee iemand komt.",
    question: "Zal ik schetsen hoe die keuze er bij jullie uit kan zien?",
    follow: "Denk aan twee wandelaars met een kleine tent. Na hun keuze toont de kaart alleen plekken waar ze op de gekozen dagen terechtkunnen.",
  },
  event: {
    label: "Vierdaagse · horeca en diensten",
    title: "Aanvragen tijdens de Vierdaagse",
    opening: "Tijdens de Vierdaagse wil je op je telefoon snel zien waar je terechtkunt en wanneer.",
    idea: "Ik zou per wandeldag het aanbod, de tijden en de locatie bij elkaar zetten. Wie iets aanvraagt, geeft meteen de dag en het aantal personen door.",
    question: "Zal ik één wandeldag als voorbeeld uitwerken?",
    follow: "Laat iemand op donderdag in het programma klikken, dan staat donderdag al ingevuld. Zo voorkom je verwarring over de datum.",
  },
  first: {
    label: "Eerste website · via via",
    title: "Een eigen pagina",
    opening: "Stel dat iemand je naam doorgeeft. Dan wil een nieuwe klant snel zien wat je doet en hoe je bereikbaar bent.",
    idea: "Ik zou beginnen met één pagina. Een foto van je werk, je aanbod in gewone taal en een knop om direct te bellen. Eén link die klanten kunnen doorsturen.",
    question: "Zal ik een eerste opzet voor je uitschrijven?",
    follow: "Een praktische plek voor die link is je WhatsApp-profiel. Wie je nummer krijgt, kan dan meteen je werk bekijken.",
  },
  quote: {
    label: "Aanvragen · minder heen en weer",
    title: "Een completere aanvraag",
    opening: "Voor een offerte heb je vaak meer nodig dan een naam en een telefoonnummer.",
    idea: "Ik zou klanten direct laten aangeven wat er moet gebeuren, waar en wanneer. Met ruimte voor een foto. Zo kun je bij het eerste gesprek al op de klus ingaan.",
    question: "Zal ik de eerste drie vragen voor je uitwerken?",
    follow: "Mijn voorstel begint met één veld voor een foto van de klus. Dan heb je bij het terugbellen meteen iets om te bespreken.",
  },
  social: {
    label: "Eerste website · social media",
    title: "Van een foto naar een aanvraag",
    opening: "Stel dat iemand een foto van je werk doorstuurt. Dan wil je dat diegene meteen een vergelijkbare klus kan aanvragen.",
    idea: "Ik zou je drie beste projecten op één pagina zetten. Bij elke foto komt een knop die het project meteen meestuurt met de aanvraag.",
    question: "Zal ik één project als voorbeeld uitwerken?",
    follow: "Een klein detail maakt die aanvraag bruikbaar. De klant kiest een foto en vult alleen nog de plaats en gewenste datum in.",
  },
  reviews: {
    label: "Eerste website · klantverhalen",
    title: "Het werk achter een review",
    opening: "Een goede review vertelt hoe een klant je werk heeft ervaren. Een foto laat zien wat je precies hebt gemaakt.",
    idea: "Ik zou die twee naast elkaar zetten op een eigen pagina. Daaronder één knop om een vergelijkbare klus te bespreken.",
    question: "Zal ik de indeling voor zo’n klantverhaal sturen?",
    follow: "Mijn opzet begint met de vraag van de klant. Daarna volgen een foto van het resultaat en met toestemming een korte reactie.",
  },
  booking: {
    label: "Accommodatie · reserveringen",
    title: "In één keer de juiste boekingsgegevens",
    opening: "Een aanvraag voor een kamer begint vaak met een datum. Voor een prijs heb je ook de groepsgrootte en het aantal nachten nodig.",
    idea: "Ik zou die gegevens in één stap uitvragen. De gast krijgt direct een samenvatting. Jij hoeft alleen de beschikbaarheid te bevestigen.",
    question: "Zal ik een voorbeeld van die aanvraag mailen?",
    follow: "Laat de gast alleen aankomst en vertrek kiezen. Het aantal nachten en de samenvatting kunnen dan vanzelf worden ingevuld.",
  },
  ticket: {
    label: "Evenement · kaartverkoop",
    title: "Van programma naar toegangsbewijs",
    opening: "Als iemand een voorstelling kiest, zou ik de datum en aanvangstijd meteen meenemen naar de stoelkeuze.",
    idea: "Voor Kerklicht koppelden we de stoelkeuze aan de betaling en het toegangsbewijs. Bij de deur volstaat een QR-code.",
    question: "Zal ik laten zien hoe die route werkt?",
    follow: "Ik zou de datum, aanvangstijd en stoel ook op het toegangsbewijs bij elkaar zetten. Dat scheelt zoeken bij de ingang.",
  },
  rental: {
    label: "Verhuur · aanvraag en contract",
    title: "Van huuraanvraag naar overeenkomst",
    opening: "De naam, periode en contactgegevens uit een huuraanvraag heb je later opnieuw nodig voor het contract.",
    idea: "Voor het Kerkje van Persingen hebben we dat gekoppeld. Na goedkeuring gaan dezelfde gegevens door naar de overeenkomst en de factuur.",
    question: "Zal ik laten zien welke stappen je zelf in handen houdt?",
    follow: "Mijn voorstel is om de beoordeling bij jou te laten. Het systeem zet daarna het contract klaar met de gekozen periode.",
  },
  admin: {
    label: "Automatisering · minder overtypen",
    title: "Gegevens maar één keer invullen",
    opening: "De gegevens uit een aanvraag heb je vaak opnieuw nodig voor een offerte en de planning.",
    idea: "Ik zou de aanvraag direct omzetten in een conceptofferte. Zodra je akkoord geeft, komen dezelfde gegevens in de planning.",
    question: "Zal ik die stappen voor je uittekenen?",
    follow: "Ik zou beginnen met drie velden die op beide plekken terugkomen. Naam, opdracht en gewenste datum zijn vaak al genoeg voor een eerste koppeling.",
  },
  site: {
    label: "Bestaande website · van bezoek naar contact",
    title: "Een idee voor de startpagina",
    opening: "Een nieuwe bezoeker wil snel weten of je zijn vraag kunt oplossen.",
    idea: "Bovenaan zou ik één voorbeeld van je werk zetten. Laat de vraag en het resultaat zien. Zet er direct een contactknop bij.",
    question: "Zal ik een korte voorbeeldtekst voor die eerste pagina mailen?",
    follow: "Ik zou beginnen met één klantvraag en direct daaronder laten zien hoe je die oplost. Zo kan een bezoeker zijn eigen vraag herkennen.",
  },
} as const;

export type Angle = keyof typeof angles;
export const angleKeys = Object.keys(angles) as Angle[];

export function scoutTags(note?:string|null) {
  return note?.match(/#(?:4daagse|vierdaagse|reviews|social|verhuur|tickets|handwerk)\b/gi)?.join(" ")??"";
}

export function suggestAngle(signal: string, hasWebsite: boolean): Angle {
  const value = signal.toLowerCase();
  if (/(?:vier|4)[ -]?daagse/.test(value) && !/avond[ -]?(?:vier|4)daagse|vierdaagse (?:cursus|training|opleiding|reis)/.test(value)) {
    if (/camping|kampeer|camperplaats/.test(value)) return "camp";
    if (/hotel|logies|overnacht|b&b|bed (?:en|&) breakfast|pension|vakantiehuis/.test(value)) return "stay";
    return "event";
  }
  if (!hasWebsite && /#reviews\b/.test(value)) return "reviews";
  if (!hasWebsite && /#social\b/.test(value)) return "social";
  if (/#verhuur\b/.test(value)) return "rental";
  if (/#tickets\b/.test(value)) return "ticket";
  if (/#handwerk\b/.test(value)) return /hotel|b&b|logies/.test(value) ? "booking" : "admin";
  if (/schildersbedrijf|aannemersbedrijf|installatiebedrijf|hoveniersbedrijf|timmerbedrijf/.test(value)) return "quote";
  return hasWebsite ? "site" : "first";
}

export const stopLine = "Antwoord met ‘stop’ als je geen mail meer wilt ontvangen.";
export const mailClosing = "Groet,\nNick\nKopvast";
export function matchingAngle(body: string) {
  return angleKeys.find((key) => body.includes(angles[key].question));
}

export function personalReminder(body: string, greeting: string) {
  const key = matchingAngle(body);
  if (!key) return body.includes(stopLine) ? [greeting, "Ik laat het bij dit laatste bericht. Wil je dat ik het idee uit mijn vorige mail uitwerk?", mailClosing, stopLine].join("\n\n") : null;
  const angle = angles[key];
  return [greeting, angle.follow, angle.question, mailClosing, stopLine].join("\n\n");
}

export function copyIssues(subject: string, body: string) {
  const value = subject + "\n" + body;
  const issues: string[] = [];
  if (/[\r\n]/.test(subject) || /^\s*(re|fw|fwd)\s*:/i.test(subject)) issues.push("Gebruik een zelfstandig onderwerp zonder antwoordprefix.");
  if (/\{\{[^}]+\}\}|\[(?:naam|bedrijf|domein|plaats|voornaam)\]/i.test(value)) issues.push("Vul alle tekstvelden in.");
  if (FORBIDDEN_MAIL_CLAIMS.some((pattern) => pattern.test(value))) issues.push("Verwijder onbewezen resultaatclaims.");
  if (/\b(?:bit\.ly|tinyurl\.com|t\.co|is\.gd)\//i.test(value)) issues.push("Vervang verkorte links door de directe bestemming.");
  return issues;
}
