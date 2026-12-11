import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import { KvButtonLink } from "@/components/kv/button";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { cta, pageMeta, routes, site } from "@/lib/site";

const intro = `${site.brand.onderregel} Voor ondernemers in de ${site.regionLabel}.`;

export const metadata: Metadata = pageMeta(
  routes.over,
  "Over Kopvast",
  `${site.brand.merkregel} Voor ondernemers in de ${site.regionLabel}. Eerst een gesprek, dan een voorstel met vaste prijs.`
);

const points = [
  { title: "Scherp kijken", text: "We beginnen bij de vraag, niet bij een standaardtraject." },
  { title: "Helder afspreken", text: "Scope en prijs staan in het voorstel. Niet in een verborgen stap." },
  { title: "Goed uitvoeren", text: "Ontwerp, website, middelen of een koppeling. Concreet en bruikbaar." },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Over Kopvast", path: routes.over }]))} />
      <PageHero eyebrow="Over Kopvast" title={site.brand.kernboodschap} text={intro} />
      <section className="kv-container pb-24 md:pb-32">
        <div className="grid gap-12 border-t-2 border-kv-inkt pt-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="max-w-xl space-y-4 text-lg leading-8">
            <p>Een sterk bedrijf oogt online vaak zwakker dan het is. Of hetzelfde werk kost steeds opnieuw handmatige stappen. Daar begint Kopvast.</p>
            <p>Eerst scherp krijgen wat nodig is. Dan een voorstel. Dan ontwerp en bouw. Daarna alleen de ondersteuning die is afgesproken.</p>
            <p>Een website is vaak de eerste stap. Daarna volgen merk, middelen, automatisering, hosting en beheer wanneer dat nodig is.</p>
            <p>{site.brand.merkregel}</p>
          </div>
          <div className="bg-kv-vlak p-8">
            <p className="kv-label text-kv-zacht">Contact</p>
            <p className="mt-4 text-2xl font-extrabold tracking-[-0.02em]">
              <a className="underline-offset-4 hover:underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
            <p className="mt-4 text-lg leading-8 text-kv-zacht">
              Stuur een bericht. Je krijgt een persoonlijk antwoord. Eerst een gesprek. Dan een voorstel met vaste scope en vaste prijs.
            </p>
            <div className="mt-6">
              <KvButtonLink href={cta.project.href}>{cta.project.label}</KvButtonLink>
            </div>
          </div>
        </div>
      </section>
      <section className="kv-container pb-24 md:pb-32">
        <ul className="grid gap-6 border-t-2 border-kv-inkt pt-6 md:grid-cols-3">
          {points.map((item) => (
            <li key={item.title} className="bg-kv-vlak p-8">
              <h2 className="text-2xl font-extrabold tracking-[-0.02em]">{item.title}</h2>
              <p className="mt-3 text-lg leading-7 text-kv-zacht">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
