import { homeFaq } from "@/lib/faq";
import { casePath, excludedWebsite, includedWebsite, practiceCases, processSteps, products, routes, services, site } from "@/lib/site";

/**
 * /llms.txt: een vaste, feitelijke samenvatting voor AI-zoekmachines (GEO).
 * Gegenereerd uit dezelfde bronnen als de site, zodat de feiten nooit uit elkaar lopen.
 */
export const dynamic = "force-static";

export function GET() {
  const url = (path: string) => `${site.url}${path === "/" ? "" : path}`;
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} is een studio voor merk, website en de techniek erachter. Kernboodschap: "${site.brand.kernboodschap}"`,
    `Werkgebied: ${site.regionLabel} (${site.areaServed.join(", ")}). Contact: ${site.email}.`,
    "",
    "## Diensten",
    ...services.map((service) => `- [${service.title}](${url(service.href)}): ${service.text}`),
    "",
    "## Vast websitepakket",
    `- ${products.website.name}: ${products.website.price} ${products.website.cadence}. ${products.website.summary}`,
    `- Inbegrepen: ${includedWebsite.join(", ")}.`,
    `- Niet inbegrepen: ${excludedWebsite.join(", ")}.`,
    `- ${products.beheer.name}: ${products.beheer.price} ${products.beheer.cadence}. ${products.beheer.summary}`,
    `- Details: ${url(routes.websites)}#pakket`,
    "",
    "## Werkwijze",
    ...processSteps.map((step) => `- ${step.n} ${step.title}: ${step.text}`),
    "",
    "## Veelgestelde vragen",
    ...homeFaq.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    "## Werk",
    ...practiceCases.map(
      (item) => `- [${item.name}](${url(casePath(item.slug))}): ${item.delivered}${item.note ? ` ${item.note}` : ""} Live: ${item.liveUrl}`
    ),
    `- Overzicht: ${url(routes.werk)}`,
    "",
    "## Belangrijke pagina's",
    `- [Vast pakket of maatwerk](${url(routes.maatwerk)}): een contactformulier valt binnen het pakket. Reserveringen en klantomgevingen vragen maatwerk.`,
    `- [Websitecheck](${url(routes.check)}): gratis check van de openbare homepage, maximaal drie aandachtspunten.`,
    `- [Werkwijze](${url(routes.werkwijze)})`,
    `- [Over Kopvast](${url(routes.over)})`,
    `- [Contact](${url(routes.contact)})`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
