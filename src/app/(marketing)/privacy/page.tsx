import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, routes, site } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  routes.privacy,
  "Privacy",
  "Kopvast verwerkt persoonsgegevens spaarzaam. Praktische toelichting, geen vervanging van juridisch advies."
);

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Privacy", path: routes.privacy }]))} />
      <PageHero
        eyebrow="Privacy"
        title="Alleen wat nodig is om je te helpen."
        text="Kopvast verwerkt persoonsgegevens spaarzaam. Deze pagina is een praktische toelichting, geen vervanging van juridisch advies."
      />
      <article className="kv-container max-w-3xl space-y-8 py-16 text-sm leading-7 text-kv-zacht">
        <section>
          <h2 className="font-extrabold tracking-[-0.02em] text-2xl text-kv-inkt">Wie is verantwoordelijk</h2>
          <p className="mt-3">
            Aanvragen via deze website worden behandeld door Kopvast, te bereiken via de
            formulieren of{" "}
            <a className="underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            . De rechtsvorm en verwerkersafspraken worden met jurist en accountant vastgelegd voordat
            er op schaal klantgegevens in een productieplatform landen.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold tracking-[-0.02em] text-2xl text-kv-inkt">Wat we verzamelen</h2>
          <p className="mt-3">
            Via het website- of maatwerkformulier: naam, e-mail, optioneel telefoon, bedrijf, website
            en toelichting. Via de websitecheck: het opgegeven publieke webadres en de openbare HTML
            van de homepage. Die check kan intern worden bewaard om te beoordelen of Kopvast Website
            past. We vullen ontbrekende bedrijfsgegevens niet aan met gissingen. Via inloggen op de
            klant- of adminconsole: je e-mailadres en een sessiecookie, zodat je bij je eigen
            projecten, bestanden of interne aanvragen kunt. Voor sitestatistiek: pagina, herkomst
            (UTM, verwijzer of mailklik) en een gehashte bezoekerssleutel, zonder cookie.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold tracking-[-0.02em] text-2xl text-kv-inkt">Waarom</h2>
          <p className="mt-3">
            Aanvragen slaan we op om je te kunnen helpen en om dubbele berichten te voorkomen. De
            websitecheck bestaat om je inzichten te tonen, een passend aanbod te laten zien en intern
            te bepalen of opvolging zinvol is. Een paginaweergave is geen toestemming voor marketing.
            Cookieloze statistiek gebruiken we om te zien welke pagina’s en campagnes tot een
            aanvraag leiden. Bij een aanvraag bewaren we first touch, last touch en de
            attributiestatus.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold tracking-[-0.02em] text-2xl text-kv-inkt">Bewaartermijn in de pilot</h2>
          <p className="mt-3">
            Interne beleidskeuze, geen wettelijke standaard: niet-actieve prospectdossiers na
            negentig dagen verwijderen of herbeoordelen. Contracten en administratie volgen later
            vast te stellen termijnen. Bij bezwaar tegen verwerking voor direct marketing stopt die
            verwerking.
          </p>
        </section>
        <section>
          <h2 className="font-extrabold tracking-[-0.02em] text-2xl text-kv-inkt">Jouw rechten</h2>
          <p className="mt-3">
            Je kunt inzage, rectificatie of verwijdering vragen via {site.email}. Gebruik het
            contactformulier niet als kanaal voor gevoelige medische, financiële of strafrechtelijke
            gegevens.
          </p>
        </section>
      </article>
    </>
  );
}
