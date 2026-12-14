import { draft, reminder, type OfferKey, type Sender } from "./core";

export const FICTIONAL_NOW = Date.parse("2026-12-14T12:00:00Z");

export const fictionalSender: Sender = {
  verified: true,
  legalName: "Kopvast — fictieve afzendergegevens",
  replyAddress: "nick@example.test",
  postalOrNumber: "Geldig afmeldcontact vóór verzending",
};

export const fictionalExamples: Array<[string, string, string, string, OfferKey]> = [
  ["stay", "Marieke", "Ik zag dat jullie tijdens de Vierdaagse ook kamers met vroeg ontbijt aanbieden", "Ik zou graag een idee uitwerken voor een pagina speciaal voor wandelaars", "plan"],
  ["camp", "Peter", "Jullie hebben voor de Vierdaagse aparte plekken voor kleine tenten en campers", "Ik denk dat je die keuze voor wandelaars mooi kunt combineren met het reserveren van een plek", "plan"],
  ["event", "Sanne", "Ik zag dat jullie in de Vierdaagseweek een speciaal wandelmenu aanbieden", "Ik ben benieuwd hoe gasten dat nu reserveren en heb daar een idee bij", "call"],
  ["first", "Jeroen", "Ik kwam jullie timmerwerk tegen op jullie bedrijfsprofiel en zag de eiken maatwerkkasten", "Ik zie een mooie mogelijkheid voor een compacte eigen pagina met voorbeelden van dat werk", "plan"],
  ["quote", "Eva", "Op jullie website zag ik dat jullie zowel dakkapellen als complete verbouwingen doen", "Ik ben benieuwd of jullie iets zouden hebben aan een aanvraag die de belangrijkste klusgegevens meteen verzamelt", "call"],
  ["social", "Lisa", "De voor-en-nafoto’s van jullie tuinprojecten vielen me op op jullie bedrijfsprofiel", "Ik heb een idee voor een eigen pagina die dat werk mooi laat zien, met een eenvoudige route naar contact", "preview"],
  ["reviews", "Tom", "In jullie klantverhalen viel me het project op waarbij jullie een oude winkel hebben verbouwd", "Ik zou dat soort verhalen en foto’s graag op één plek samenbrengen zodat nieuwe klanten een goed beeld krijgen", "plan"],
  ["booking", "Sofie", "Ik zag dat jullie naast losse kamers ook een groepsverblijf aanbieden", "Ik ben benieuwd hoe jullie de aanvragen daarvoor nu verwerken en heb een idee voor de boekingsroute", "call"],
  ["ticket", "Bart", "Jullie publiceren voor het zomerfestival een programma met verschillende aanvangstijden", "Hier herken ik iets uit mijn werk met Kerklicht en ik heb een idee voor de kaartverkoop", "call"],
  ["rental", "Mara", "Ik zag dat jullie de zaal zowel voor exposities als voor workshops verhuren", "Ik ben benieuwd hoe jullie aanvragen en overeenkomsten nu afhandelen en denk daar graag over mee", "call"],
  ["admin", "Joost", "Op jullie site zag ik dat klanten een aanvraag met tekeningen kunnen indienen", "Ik ben benieuwd welke stappen jullie daarna handmatig doorlopen en of ik daar iets in kan betekenen", "call"],
  ["site", "Nina", "Ik zag bij jullie projecten dat jullie veel met monumentale panden werken", "Ik heb een idee om die specialisatie direct zichtbaar te maken voor iemand die jullie site voor het eerst bezoekt", "plan"],
];

export function fictionalMail(angle: string, name: string, opening: string, idea: string, preferred: OfferKey) {
  return draft(
    {
      angle,
      companyKey: "demo-" + angle,
      firstName: name,
      firstNameVerified: true,
      websitePresence: "verified_none",
      sender: fictionalSender,
      evidence: {
        id: "demo-" + angle,
        companyKey: "demo-" + angle,
        kind: "website",
        url: "https://example.test/voorbeeld",
        quote: opening,
        opening,
        verifiedBy: "fictional-fixture",
        checkedAt: new Date(FICTIONAL_NOW).toISOString(),
        specificity: "company_specific",
        vierdaagseLink: true,
      },
      preferred,
      reviewedIdea: idea,
      previewApproved: true,
      previewCapacity: true,
      fit: "high",
    },
    FICTIONAL_NOW,
  );
}

export function fictionalFollowUp() {
  const first = fictionalMail(
    "site",
    "Nina",
    fictionalExamples[11][2],
    fictionalExamples[11][3],
    "plan",
  );
  if (!first.ok) throw new Error("voorbeeldopvolging");
  return reminder(first, { ...fictionalSender, legalName: "Kopvast — echte juridische gegevens", postalOrNumber: "Geldig afmeldcontact" });
}
