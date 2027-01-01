import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, routes } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  routes.cookies,
  "Cookies",
  "Deze site gebruikt geen advertentiecookies. Bezoekersstatistiek is cookieloos en zonder tracking-toestemming."
);

export default function CookiesPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Cookies", path: routes.cookies }]))} />
      <PageHero
        eyebrow="Cookies"
        title="Geen tracking om te kunnen werken."
        text="Deze site gebruikt geen advertentiecookies. Bezoekersstatistiek is cookieloos."
      />
      <article className="kv-container max-w-3xl space-y-6 py-16 text-sm leading-7 text-kv-zacht">
        <p>
          Functionele cookies of lokale opslag kunnen nodig zijn om het formulier of de websitecheck
          betrouwbaar te laten werken. Voor die werking vragen we geen marketingtoestemming.
        </p>
        <p>
          We meten paginaweergaven, landingen en formulierstappen zonder cookies en zonder iets op
          je apparaat te bewaren. De server maakt een gehashte, niet-omkeerbare sleutel van
          technische verzoekgegevens. Die sleutel gebruiken we om first touch, last touch en de
          funnel te tellen. We slaan geen IP-adres op in de meetgegevens.
        </p>
        <p>
          Trackingcookies worden niet geplaatst. Een websitecheck of paginaweergave is
          belangstelling, geen aankoopintentie en geen marketingtoestemming. Kliks uit
          acquisitiemails lopen via een eigen link; een geopende mail telt niet als klik.
        </p>
      </article>
    </>
  );
}
