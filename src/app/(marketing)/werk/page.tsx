import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import {
  ArdeaDesktop,
  BrandRefreshCard,
  FlyerCard,
  LindenhofDesktop,
  LindenhofMobile,
  NoraDesktop,
  PresentationCard,
  QuoteCard,
  SignatureCard,
  SocialCard,
} from "@/components/work/concept-mocks";
import { ConceptLabel } from "@/components/work/frames";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { conceptCases, pageMeta, routes, site } from "@/lib/site";

const intro = `Drie ontwerpstudies: een website, een merk en middelen. Onderaan een voorbeeld van automatisering. Geen klantresultaten. Voor ondernemers in de ${site.regionLabel}.`;

export const metadata: Metadata = pageMeta(
  routes.werk,
  "Werk en ontwerpstudies",
  `Ontwerpstudies voor website, merk en middelen. Geen klantresultaten. Kopvast werkt in de ${site.regionLabel}.`
);

export default function WerkPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Werk", path: routes.werk }]))} />
      <PageHero eyebrow="Werk" title="Zo kan het eruitzien." text={intro} />

      <section id="lindenhof" className="kv-container scroll-mt-28 space-y-8 pb-24 md:pb-32">
        <CaseIntro caseIndex={0} />
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="bg-kv-vlak p-4 md:p-6">
            <LindenhofDesktop />
          </div>
          <div className="max-w-xs bg-kv-vlak p-4 md:p-6">
            <LindenhofMobile />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <BrandRefreshCard />
          <QuoteCard />
          <SocialCard brand="Lindenhof" title="Vraag een datum aan." image="/images/venue.jpg" />
        </div>
      </section>

      <section id="ardea" className="kv-container scroll-mt-28 space-y-8 pb-24 md:pb-32">
        <CaseIntro caseIndex={1} />
        <div className="bg-kv-vlak p-4 md:p-6">
          <ArdeaDesktop />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <PresentationCard />
          <SocialCard brand="Ardea" title="Advies dat je ook kunt laten zien." image="/images/evening.jpg" />
          <SignatureCard />
        </div>
      </section>

      <section id="nora" className="kv-container scroll-mt-28 space-y-8 pb-24 md:pb-32">
        <CaseIntro caseIndex={2} />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="bg-kv-vlak p-4 md:p-6">
            <NoraDesktop />
          </div>
          <div className="grid gap-4">
            <BrandRefreshCard />
            <FlyerCard />
            <SocialCard brand="NORA" title="Nieuwe lijn, dezelfde herkenning." image="/images/house.jpg" />
          </div>
        </div>
      </section>

      <section className="kv-container pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <p className="kv-label text-kv-zacht">Voorbeeld, geen klantcase</p>
          <h2 className="kv-display mt-4 max-w-4xl text-[2.5rem] md:text-6xl">Een aanvraag die nu drie keer wordt overgetypt.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-kv-zacht">
            Iemand vult een formulier in. Dezelfde naam en datum gaan daarna handmatig naar de agenda en de administratie. Een koppeling kan dat gegeven één keer laten landen, met een controle voordat er een afspraak of factuur uit gaat. Wat dat in uren scheelt, hangt van het huidige werk af.
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

function CaseIntro({ caseIndex }: { caseIndex: number }) {
  const item = conceptCases[caseIndex];
  return (
    <div className="border-t-2 border-kv-inkt pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <ConceptLabel />
        <p className="kv-label text-kv-zacht">{item.sector}</p>
      </div>
      <h2 className="kv-display mt-4 max-w-4xl text-[2.25rem] md:text-5xl">{item.title}</h2>
      <dl className="mt-8 grid gap-6 text-lg leading-7 md:grid-cols-3">
        <div>
          <dt className="font-semibold">Situatie</dt>
          <dd className="mt-1 text-kv-zacht">{item.problem}</dd>
        </div>
        <div>
          <dt className="font-semibold">Aanpak</dt>
          <dd className="mt-1 text-kv-zacht">{item.approach}</dd>
        </div>
        <div>
          <dt className="font-semibold">Opgeleverd</dt>
          <dd className="mt-1 text-kv-zacht">{item.delivered.join(" · ")}</dd>
        </div>
      </dl>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-kv-zacht">{item.summary}</p>
    </div>
  );
}
