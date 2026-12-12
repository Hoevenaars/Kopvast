import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { JsonLd } from "@/components/json-ld";
import { KvButtonLink } from "@/components/kv/button";
import { KCodeDrawing, KCodeTyping } from "@/components/kv/k-code";
import { KHeroWindow } from "@/components/kv/k-hero-window";
import { ScanForm } from "@/components/scan-form";
import { HomeWork } from "@/components/work/home-work";
import { homeFaq } from "@/lib/faq";
import { faqJsonLd, jsonLdGraph, websitePackageJsonLd } from "@/lib/seo";
import { audiences, cta, includedWebsite, pageMeta, processSteps, products, routes, services, site } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  routes.home,
  `Merk, webdesign en automatisering | Arnhem en Nijmegen`,
  `Merk, website en de techniek erachter voor ondernemers in de ${site.regionLabel}. Vast websitepakket voor ${products.website.price} excl. btw, of maatwerk.`
);

export default function HomePage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(websitePackageJsonLd(), faqJsonLd(homeFaq))} />

      {/* Hero */}
      <section className="kv-container">
        <div className="grid items-center gap-8 py-9 md:grid-cols-[1.08fr_1fr] md:gap-10 lg:py-14">
          <div className="min-w-0">
            <h1 className="kv-display text-[min(14vw,5.75rem)] md:text-[min(7.4vw,6.65rem)]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="kv-rise block" style={{ animationDelay: "0.2s" }}>Je bedrijf is</span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="kv-rise block" style={{ animationDelay: "0.32s" }}>verder dan</span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="kv-rise block" style={{ animationDelay: "0.44s" }}>je website<span className="text-kv-kobalt">.</span></span>
              </span>
            </h1>
            <p className="kv-fade mt-6 max-w-[38ch] text-lg leading-relaxed text-pretty lg:text-xl" style={{ animationDelay: "0.25s" }}>
              {site.brand.onderregel}
            </p>
            <div className="kv-fade mt-7 flex flex-wrap gap-3" style={{ animationDelay: "0.35s" }}>
              <KvButtonLink href={cta.project.href}>{cta.project.label}</KvButtonLink>
            </div>
          </div>
          <KHeroWindow />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-kv-inkt py-5">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Geselecteerd werk</h2>
          <Link href={routes.werk} className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-kv-kobalt">
            Alle projecten <ArrowUpRight aria-hidden className="size-5" />
          </Link>
        </div>
      </section>

      {/* Werk */}
      <section id="werk" className="scroll-mt-[4.5rem] pb-24 md:scroll-mt-[5.5rem] md:pb-32">
        <HomeWork />
      </section>

      {/* Expertise */}
      <section id="expertise" className="kv-container pb-24 md:pb-32">
        <div className="flex flex-wrap items-end justify-between gap-8 border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-7xl">{site.brand.merkregel}</h2>
          <p className="max-w-sm text-lg leading-7 text-kv-zacht">
            Van het logo op je offerte tot de bevestiging in de inbox van je klant. Wij ontwerpen en bouwen het samen met jou.
          </p>
        </div>
        <ul className="mt-12 divide-y divide-kv-lijn border-y border-kv-lijn">
          {services.map((service, index) => (
            <li key={service.href}>
              <Link href={service.href} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-7 md:grid-cols-[3rem_1fr_1.2fr_auto] md:gap-8 md:py-10">
                <span aria-hidden className="kv-label hidden text-kv-kobalt md:block">0{index + 1}</span>
                <h3 className="text-3xl leading-none font-extrabold tracking-tight group-hover:text-kv-kobalt lg:text-5xl">{service.title}</h3>
                <p className="col-span-2 text-lg leading-7 text-kv-zacht md:col-span-1">{service.result}</p>
                <ArrowUpRight aria-hidden className="col-start-2 row-start-1 size-8 text-kv-kobalt md:col-start-4" />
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
              <p className="kv-label text-kv-nacht-zacht">Het beeldmerk</p>
              <h2 className="kv-display mt-5 text-[2.5rem] md:text-7xl">Zo ontstaat de K.</h2>
              <p className="mt-7 max-w-lg text-xl leading-8 text-kv-nacht-zacht">
                De lijnen die je hier ziet, vormen de K bovenaan deze pagina. Dezelfde vorm geeft je daar een kijkje in ons werk.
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
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-7xl">Waar loop je tegenaan?</h2>
          <p className="max-w-sm text-lg leading-7 text-kv-zacht">
            Kopvast werkt voor ondernemers in de {site.regionLabel}.
          </p>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {audiences.map((item) => (
            <li key={item.title} className="border-t border-kv-lijn pt-6 md:pr-5">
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
            <ScanForm compact />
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
