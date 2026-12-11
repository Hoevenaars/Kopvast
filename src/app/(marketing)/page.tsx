import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, Check } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { JsonLd } from "@/components/json-ld";
import { KvButtonLink } from "@/components/kv/button";
import { KCodeDrawing, KCodeTyping } from "@/components/kv/k-code";
import { KWindow } from "@/components/kv/k-window";
import { ScanForm } from "@/components/scan-form";
import { ArdeaDesktop, LindenhofDesktop, NoraDesktop } from "@/components/work/concept-mocks";
import { homeFaq } from "@/lib/faq";
import { faqJsonLd, jsonLdGraph, websitePackageJsonLd } from "@/lib/seo";
import { audiences, conceptCases, cta, includedWebsite, pageMeta, processSteps, products, routes, services, site } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  routes.home,
  `Merk en website laten maken in Arnhem en Nijmegen`,
  `Merk, website en de techniek erachter voor ondernemers in de ${site.regionLabel}. Vast websitepakket voor ${products.website.price} excl. btw, of maatwerk.`
);

const work = [
  { slug: "lindenhof", frame: LindenhofDesktop },
  { slug: "ardea", frame: ArdeaDesktop },
  { slug: "nora", frame: NoraDesktop },
] as const;

export default function HomePage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(websitePackageJsonLd(), faqJsonLd(homeFaq))} />

      {/* Hero */}
      <section className="kv-container">
        <div className="grid items-stretch gap-10 pt-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10">
          <div className="flex flex-col justify-center py-6 lg:py-12">
            <h1 className="kv-display text-[3.25rem] sm:text-7xl xl:text-[6.5rem]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="kv-rise block" style={{ animationDelay: "0.2s" }}>Je bedrijf is</span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="kv-rise block" style={{ animationDelay: "0.32s" }}>verder dan</span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="kv-rise block" style={{ animationDelay: "0.44s" }}>je website.</span>
              </span>
            </h1>
            <p className="kv-fade mt-8 max-w-xl text-xl leading-8 md:text-[1.375rem] md:leading-9" style={{ animationDelay: "0.7s" }}>
              {site.brand.onderregel}
            </p>
            <div className="kv-fade mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={{ animationDelay: "0.85s" }}>
              <KvButtonLink href={cta.project.href}>{cta.project.label}</KvButtonLink>
              <KvButtonLink href="#werk" variant="outline" arrow="down">
                Bekijk het werk
              </KvButtonLink>
            </div>
          </div>
          <KWindow
            image="/images/venue.jpg"
            imageAlt="Landhuis aan het water uit de ontwerpstudie Lindenhof"
            caption="Ontwerpstudie / Lindenhof"
            priority
          />
        </div>
        <a href="#werk" className="mt-12 flex items-center justify-between border-t-2 border-kv-inkt py-5 text-2xl font-extrabold tracking-[-0.02em]">
          Geselecteerd werk
          <ArrowDown aria-hidden className="size-6" strokeWidth={2.25} />
        </a>
      </section>

      {/* Werk */}
      <section id="werk" className="kv-container scroll-mt-28 pt-6 pb-24 md:pb-32" aria-label="Geselecteerd werk">
        <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
          {work.map(({ slug, frame: Frame }) => {
            const item = conceptCases.find((entry) => entry.slug === slug);
            if (!item) return null;
            return (
              <li key={slug}>
                <Link href={`${routes.werk}#${slug}`} className="group flex flex-col gap-4">
                  <div className="bg-kv-vlak p-4 transition-transform duration-300 group-hover:-translate-y-1 md:p-6">
                    <Frame compact />
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h2 className="text-3xl font-extrabold tracking-[-0.02em]">{item.name}</h2>
                    <span className="kv-label text-kv-zacht">Ontwerpstudie</span>
                  </div>
                  <p className="text-lg leading-7 text-kv-zacht">{item.title}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Expertise */}
      <section id="expertise" className="kv-container pb-24 md:pb-32">
        <div className="flex flex-wrap items-end justify-between gap-8 border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-7xl">{site.brand.merkregel}</h2>
          <p className="max-w-sm text-lg leading-7 text-kv-zacht">
            Eén partij voor alles wat je bedrijf online laat staan. Geen overdracht tussen ontwerper, bouwer en automatiseerder.
          </p>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {services.map((service, index) => (
            <li key={service.href} className="flex flex-col bg-kv-vlak p-8">
              <p className="kv-label text-kv-zacht">
                0{index + 1} / {service.title}
              </p>
              <h3 className="mt-4 text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em]">{service.result}</h3>
              <p className="mt-4 text-lg leading-7 text-kv-zacht">{service.text}</p>
              <Link
                href={service.href}
                className="mt-auto pt-8 text-lg font-semibold text-kv-kobalt underline decoration-2 underline-offset-[6px]"
              >
                Meer over {service.title.toLowerCase()}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Pakket */}
      <section id="pakket" className="kv-container scroll-mt-28 pb-24 md:pb-32">
        <div className="grid gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-2">
          <div>
            <p className="kv-label text-kv-zacht">{products.website.name}</p>
            <h2 className="kv-display mt-4 text-[2.5rem] md:text-7xl">Een complete website, met een vaste prijs.</h2>
            <p className="mt-8 flex items-baseline gap-3">
              <span className="text-6xl font-black tracking-[-0.03em] md:text-8xl">{products.website.price}</span>
              <span className="text-lg text-kv-zacht">{products.website.cadence}</span>
            </p>
            <p className="mt-6 max-w-lg text-lg leading-8 text-kv-zacht">
              {products.website.summary} Wat erbuiten valt, staat vooraf in het voorstel.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <KvButtonLink href={cta.website.href}>{cta.project.label}</KvButtonLink>
              <KvButtonLink href={`${routes.websites}#pakket`} variant="outline" arrow="none">
                Bekijk wat inbegrepen is
              </KvButtonLink>
            </div>
          </div>
          <div className="self-end bg-kv-vlak p-8 md:p-10">
            <h3 className="text-2xl font-extrabold tracking-[-0.02em]">Inbegrepen</h3>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {includedWebsite.map((item) => (
                <li key={item} className="flex gap-3 text-lg leading-7">
                  <Check aria-hidden className="mt-1 size-5 shrink-0 text-kv-kobalt" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-base text-kv-zacht">
              Beheer erbij? {products.beheer.name} kost {products.beheer.price} {products.beheer.cadence}.
            </p>
          </div>
        </div>
      </section>

      {/* Bewijs (nacht) */}
      <section className="bg-kv-nacht text-kv-papier">
        <div className="kv-container py-24 md:py-32">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <p className="kv-label text-kv-nacht-zacht">SVG / beeldmerk</p>
              <h2 className="kv-display mt-5 text-[2.5rem] md:text-7xl">Deze site is het bewijs.</h2>
              <p className="mt-7 max-w-lg text-xl leading-8 text-kv-nacht-zacht">
                Geen template, geen paginabouwer. Zelfs de K is code. Wat je hier ziet, bouwt Kopvast ook voor jou.
              </p>
              <div className="mt-10">
                <KCodeTyping />
              </div>
            </div>
            <div className="flex justify-center">
              <KCodeDrawing />
            </div>
          </div>
        </div>
      </section>

      {/* Voor wie */}
      <section id="voor-wie" className="kv-container py-24 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-8 border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-7xl">Topniveau is niet alleen voor grote bedrijven.</h2>
          <p className="max-w-sm text-lg leading-7 text-kv-zacht">
            Kopvast werkt voor ondernemers in de {site.regionLabel} die meer uit hun zaak willen halen. Herken je jezelf?
          </p>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {audiences.map((item) => (
            <li key={item.title} className="border-t-[6px] border-kv-kobalt bg-kv-vlak p-8">
              <h3 className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-4 text-lg leading-7 text-kv-zacht">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Websitecheck */}
      <section id="websitecheck" className="kv-container scroll-mt-28 pb-24 md:pb-32">
        <div className="grid gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-2">
          <div>
            <h2 className="kv-display text-[2.5rem] md:text-6xl">Laat je site gratis keuren.</h2>
            <p className="mt-6 max-w-lg text-lg leading-8 text-kv-zacht">
              Vul je websiteadres in. Je krijgt maximaal drie concrete aandachtspunten voor je homepage, meteen op het scherm.
            </p>
          </div>
          <div className="self-end">
            <ScanForm compact look="kv" />
          </div>
        </div>
      </section>

      {/* Werkwijze */}
      <section id="werkwijze" className="kv-container pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display text-[2.5rem] md:text-7xl">Van eerste gesprek tot livegang.</h2>
        </div>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step) => (
            <li key={step.n} className="border-t-2 border-kv-lijn pt-6">
              <p className="font-kv-mono text-sm text-kv-kobalt">{step.n}</p>
              <h3 className="mt-3 text-[1.75rem] font-extrabold tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-3 text-lg leading-7 text-kv-zacht">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Veelgestelde vragen: zichtbaar en als FAQPage in de structured data */}
      <section id="vragen" className="kv-container pb-24 md:pb-32">
        <div className="grid gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h2 className="kv-display text-[2.5rem] md:text-6xl">Veelgestelde vragen</h2>
          <div className="divide-y-2 divide-kv-lijn border-y-2 border-kv-lijn">
            {homeFaq.map((item) => (
              <details key={item.question} className="group py-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-xl font-bold tracking-[-0.01em] md:text-2xl">
                  {item.question}
                  <span aria-hidden className="mt-1 text-kv-kobalt transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 max-w-2xl text-lg leading-8 text-kv-zacht">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
