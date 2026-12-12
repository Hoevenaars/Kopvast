import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import { KvButtonLink } from "@/components/kv/button";
import { PageHero } from "@/components/page-hero";
import { CaseShot } from "@/components/work/case-shot";
import { breadcrumbJsonLd, jsonLdGraph, serviceJsonLd } from "@/lib/seo";
import { casePath, cta, merkRefreshItems, pageMeta, practiceCase, products, routes, site } from "@/lib/site";

const intro = `Logo, huisstijl, toon en de middelen die je dagelijks gebruikt. Voor ondernemers in de ${site.regionLabel}. Een bestaande stijl aanscherpen is iets anders dan een nieuwe identiteit.`;

export const metadata: Metadata = pageMeta(
  routes.merk,
  "Logo en huisstijl laten ontwerpen in Arnhem en Nijmegen",
  `Logo, huisstijl en sjablonen voor ondernemers in de ${site.regionLabel}. Merkrefresh ${products.merkrefresh.price} excl. btw. Sjablonen ${products.sjablonen.price} excl. btw.`
);

const sets = [
  {
    label: "Zakelijke set",
    title: "Offerte, presentatie, handtekening",
    items: ["Offerte", "Presentatie", "E-mailhandtekening"],
  },
  {
    label: "Zichtbaarheidsset",
    title: "Social, flyer, nieuwsbrief",
    items: ["Social formats", "Flyer", "Nieuwsbriefopzet"],
  },
];

export default function MerkPage() {
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          breadcrumbJsonLd([{ name: "Merk", path: routes.merk }]),
          serviceJsonLd({ title: "Merk", text: intro, href: routes.merk })
        )}
      />
      <PageHero
        eyebrow="Merk"
        title="Eén uitstraling, op elke plek."
        text={intro}
        actions={
          <>
            <KvButtonLink href={cta.appearance.href}>{cta.project.label}</KvButtonLink>
            <KvButtonLink href="#sjablonen" variant="outline" arrow="down">
              Bekijk de sjablonen
            </KvButtonLink>
          </>
        }
      />

      <section className="kv-container pb-24 md:pb-32">
        <div className="grid items-end gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-[1.1fr_0.9fr]">
          {practiceCase("kerklicht") ? (
            <a href={casePath("kerklicht")}>
              <CaseShot item={practiceCase("kerklicht")!} priority />
            </a>
          ) : null}
          <div>
            <p className="kv-label text-kv-zacht">Kerklicht</p>
            <h2 className="kv-display mt-4 text-[2.5rem] md:text-6xl">Een merk dat je kunt bezoeken.</h2>
            <p className="mt-6 text-lg leading-8 text-kv-zacht">
              Voor de kaarslichtconcerten van Kerklicht ontwierp Kopvast de identiteit, de campagnebeelden en de website waarop bezoekers hun stoel kiezen.{" "}
              <a className="font-semibold text-kv-kobalt underline underline-offset-4" href={casePath("kerklicht")}>Bekijk het werk voor Kerklicht</a>
            </p>
          </div>
        </div>
      </section>

      <section id="merkrefresh" className="kv-container scroll-mt-28 pb-24 md:pb-32">
        <div className="grid gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-2">
          <div>
            <p className="kv-label text-kv-zacht">{products.merkrefresh.name}</p>
            <h2 className="kv-display mt-4 text-[2.5rem] md:text-6xl">Een refresh, geen nieuw merk.</h2>
            <p className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-6xl font-black tracking-[-0.03em]">{products.merkrefresh.price}</span>
              <span className="text-lg text-kv-zacht">{products.merkrefresh.cadence}</span>
            </p>
            <p className="mt-6 max-w-lg text-lg leading-8 text-kv-zacht">{products.merkrefresh.summary}</p>
            <div className="mt-8">
              <KvButtonLink href={`${cta.appearance.href}&landing=/merk`} variant="outline" arrow="none">
                Bespreek de refresh
              </KvButtonLink>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold tracking-[-0.02em]">Mogelijke onderdelen</h3>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {merkRefreshItems.map((item) => (
                <li key={item} className="bg-kv-vlak px-4 py-3 text-lg">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="kv-container pb-24 md:pb-32">
        <ul className="grid gap-6 border-t-2 border-kv-inkt pt-6 md:grid-cols-2">
          <li className="border-t-[6px] border-kv-kobalt bg-kv-vlak p-8">
            <h2 className="text-[1.75rem] font-extrabold tracking-[-0.02em]">We bouwen voort op wat werkt</h2>
            <p className="mt-4 text-lg leading-7 text-kv-zacht">
              De website wordt sterker zonder dat je een nieuwe merkdiscussie koopt.
            </p>
          </li>
          <li className="border-t-[6px] border-kv-kobalt bg-kv-vlak p-8">
            <h2 className="text-[1.75rem] font-extrabold tracking-[-0.02em]">Opnieuw positioneren kan apart</h2>
            <p className="mt-4 text-lg leading-7 text-kv-zacht">
              Een nieuwe naam, een volledig nieuw logo of een andere marktpositie is geen onderdeel van de refresh. Daarvoor volgt een apart traject.
            </p>
          </li>
        </ul>
      </section>

      <section id="sjablonen" className="kv-container scroll-mt-28 pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <p className="kv-label text-kv-zacht">{products.sjablonen.name}</p>
          <h2 className="kv-display mt-4 max-w-4xl text-[2.5rem] md:text-6xl">Middelen die je zelf kunt bijwerken.</h2>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-6xl font-black tracking-[-0.03em]">{products.sjablonen.price}</span>
            <span className="text-lg text-kv-zacht">{products.sjablonen.cadence}</span>
          </p>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-kv-zacht">{products.sjablonen.summary}</p>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {sets.map((set) => (
            <li key={set.title} className="bg-kv-vlak p-8">
              <p className="kv-label text-kv-zacht">{set.label}</p>
              <h3 className="mt-3 text-2xl font-extrabold tracking-[-0.02em]">{set.title}</h3>
              <ul className="mt-5 space-y-2 text-lg leading-7">
                {set.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl text-lg leading-8 text-kv-zacht">
          Alles komt in een bewerkbare vorm, zodat je team de middelen daarna zelf gebruikt.
        </p>
      </section>

      <section className="kv-container pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-6xl">Een moment, in dezelfde lijn.</h2>
          <p className="mt-6 max-w-xl text-lg leading-8 text-kv-zacht">
            Een nieuwe vestiging, dienst, opening of jubileum vertalen we naar middelen in je bestaande merkstijl.
          </p>
          <ul className="mt-6 space-y-2 text-lg">
            <li>Landingspagina</li>
            <li>Drie social varianten</li>
            <li>Nieuwsbrieftekst</li>
            <li>Digitale flyer</li>
          </ul>
        </div>
      </section>

      <CtaBand primary={{ href: cta.appearance.href, label: cta.project.label }} secondary={cta.templates} />
    </>
  );
}
