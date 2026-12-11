import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import { HostingOverview } from "@/components/hosting-overview";
import { KvButtonLink } from "@/components/kv/button";
import { PageHero } from "@/components/page-hero";
import { WebsitePackage } from "@/components/website-package";
import { LindenhofDesktop, LindenhofMobile } from "@/components/work/concept-mocks";
import { breadcrumbJsonLd, faqJsonLd, jsonLdGraph, serviceJsonLd } from "@/lib/seo";
import { conceptCases, cta, includedWebsite, pageMeta, products, routes, site } from "@/lib/site";
import type { FaqItem } from "@/lib/faq";

const intro = `Bezoekers zien wie je bent en wat je doet. Contact opnemen is meteen duidelijk. Vast pakket of maatwerk, in eigen code, voor ondernemers in de ${site.regionLabel}.`;

export const metadata: Metadata = pageMeta(
  routes.websites,
  "Website laten maken in Arnhem en Nijmegen",
  `Vast pakket ${products.website.name} voor ${products.website.price} excl. btw, of maatwerk. In eigen code, voor ondernemers in de ${site.regionLabel}.`
);

const situations = [
  {
    title: "Eerste website",
    text: "Je hebt nog geen site. Bezoekers zien wie je bent, wat je doet en hoe ze contact opnemen.",
  },
  {
    title: "Website vernieuwen",
    text: "Je bedrijf is gegroeid. Je site niet. We zetten de pagina’s en de route naar een aanvraag weer recht.",
  },
  {
    title: "Maatwerkwebsite",
    text: `Meer dan zes pagina’s, een webshop, een boeking of een koppeling. Eerst een eigen voorstel, naast ${products.website.price} ${products.website.cadence}.`,
  },
];

const faqs: FaqItem[] = [
  {
    question: `Wat zit er in ${products.website.name}?`,
    answer: `Voor ${products.website.price} ${products.website.cadence} krijg je ${includedWebsite.join(", ")}.`,
  },
  {
    question: "Is hosting inbegrepen?",
    answer:
      "Nee. Hosting en beheer staan apart en starten alleen als ze in het voorstel staan. Een website aanvragen is geen abonnement.",
  },
  {
    question: "Wat als ik meer nodig heb?",
    answer:
      "Dan maken we maatwerk. Extra pagina’s, een webshop, een reserveringssysteem, een klantomgeving of een koppeling vallen buiten de vaste prijs.",
  },
  {
    question: "Krijg ik automatisch meer klanten?",
    answer: "Nee. Je krijgt een duidelijke website met een werkende contactroute. Geen omzetgarantie.",
  },
];

const study = conceptCases.find((item) => item.slug === "lindenhof");

export default function WebsitesPage() {
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          breadcrumbJsonLd([{ name: "Website", path: routes.websites }]),
          serviceJsonLd({ title: "Website", text: intro, href: routes.websites }),
          faqJsonLd(faqs)
        )}
      />

      <PageHero
        eyebrow="Website"
        title="Een complete website, met een vaste prijs."
        text={intro}
        actions={
          <>
            <KvButtonLink href={cta.website.href}>{cta.project.label}</KvButtonLink>
            <KvButtonLink href={cta.websiteScope.href} variant="outline" arrow="down">
              {cta.websiteScope.label}
            </KvButtonLink>
          </>
        }
      />

      <section className="kv-container pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-6xl">Drie startpunten.</h2>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {situations.map((item) => (
            <li key={item.title} className="border-t-[6px] border-kv-kobalt bg-kv-vlak p-8">
              <h3 className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-4 text-lg leading-7 text-kv-zacht">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {study ? (
        <section className="kv-container pb-24 md:pb-32">
          <div className="flex flex-wrap items-end justify-between gap-6 border-t-2 border-kv-inkt pt-6">
            <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-6xl">{study.title}</h2>
            <p className="kv-label text-kv-zacht">Ontwerpstudie</p>
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-kv-zacht">{study.summary}</p>
          <div className="mt-10 grid items-end gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.7fr)]">
            <div className="bg-kv-vlak p-4 md:p-6">
              <LindenhofDesktop />
            </div>
            <div className="max-w-xs bg-kv-vlak p-4 md:p-6">
              <LindenhofMobile />
            </div>
          </div>
        </section>
      ) : null}

      <WebsitePackage />
      <HostingOverview />

      <section id="vragen" className="kv-container scroll-mt-28 pb-24 md:pb-32">
        <div className="grid gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h2 className="kv-display text-[2.5rem] md:text-6xl">Veelgestelde vragen</h2>
          <div className="divide-y-2 divide-kv-lijn border-y-2 border-kv-lijn">
            {faqs.map((item) => (
              <details key={item.question} className="group py-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-xl font-bold tracking-[-0.01em] md:text-2xl">
                  {item.question}
                  <span aria-hidden className="mt-1 text-kv-kobalt transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl text-lg leading-8 text-kv-zacht">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        primary={{ href: cta.website.href, label: cta.project.label }}
        secondary={cta.websiteScope}
      />
    </>
  );
}
