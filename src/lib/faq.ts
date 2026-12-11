import { excludedWebsite, includedWebsite, products, site } from "@/lib/site";

/**
 * Veelgestelde vragen. Elke vraag staat zichtbaar op de site én in de FAQPage-structured data.
 * Alleen feiten die elders in de code vastliggen (catalogus, pakket, werkwijze). Geen beloftes toevoegen
 * die Kopvast niet waarmaakt: AI-zoekmachines citeren deze antwoorden letterlijk.
 */
export type FaqItem = { question: string; answer: string };

export const homeFaq: FaqItem[] = [
  {
    question: "Wat kost een website bij Kopvast?",
    answer: `Het vaste pakket ${products.website.name} kost ${products.website.price} ${products.website.cadence}. Daarvoor krijg je onder meer ${includedWebsite
      .slice(0, 6)
      .join(", ")}. Wat buiten het pakket valt, beoordelen we apart en staat vooraf in het voorstel.`,
  },
  {
    question: "Wat kost beheer van mijn website?",
    answer: `${products.beheer.name} kost ${products.beheer.price} ${products.beheer.cadence}. Je website blijft technisch gezond en actueel, en kleine wijzigingen blijven niet liggen.`,
  },
  {
    question: "Voor wie is Kopvast?",
    answer: `Voor ondernemers in de ${site.regionLabel} die nog geen website hebben, een site hebben die niet meer past bij hun bedrijf, of te veel tijd kwijt zijn aan handwerk zoals offertes en planning.`,
  },
  {
    question: "Wat zit er niet in het vaste websitepakket?",
    answer: `Niet inbegrepen zijn: ${excludedWebsite.join(", ")}. Dat kan wel als maatwerk, met een eigen voorstel.`,
  },
  {
    question: "Hoe begin ik bij Kopvast?",
    answer:
      "Je bespreekt je project in een eerste gesprek. Daarna krijg je een voorstel met vaste scope, vaste planning en een vaste prijs. Een opdracht ontstaat pas als je dat voorstel accepteert.",
  },
  {
    question: "Kan ik eerst mijn huidige website laten checken?",
    answer:
      "Ja. De gratis websitecheck bekijkt je openbare homepage en geeft maximaal drie concrete aandachtspunten.",
  },
];
