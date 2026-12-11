import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import { KvButtonLink } from "@/components/kv/button";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { cta, pageMeta, processSteps, routes, services, site } from "@/lib/site";

const intro = `Eerst kennismaken. Dan een voorstel met vaste scope en vaste prijs. Dan bouwen, dan live. Dezelfde stappen voor merk, website en de techniek erachter. Voor ondernemers in de ${site.regionLabel}.`;

export const metadata: Metadata = pageMeta(
  routes.werkwijze,
  "Werkwijze van Kopvast",
  `Kennismaken, voorstel, bouwen, live. Dezelfde werkwijze voor merk, website en automatisering in de ${site.regionLabel}.`
);

export default function ProcessPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Werkwijze", path: routes.werkwijze }]))} />
      <PageHero eyebrow="Werkwijze" title="Eerst begrijpen. Dan een voorstel. Dan maken." text={intro} />
      <section className="kv-container pb-24 md:pb-32">
        <ol className="grid gap-6 border-t-2 border-kv-inkt pt-6 md:grid-cols-2">
          {processSteps.map((step) => (
            <li key={step.title} className="border-t-2 border-kv-lijn bg-kv-vlak p-8">
              <p className="font-kv-mono text-sm text-kv-kobalt">{step.n}</p>
              <h2 className="mt-3 text-[1.75rem] font-extrabold tracking-[-0.02em]">{step.title}</h2>
              <p className="mt-3 text-lg leading-7 text-kv-zacht">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="kv-container pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-6xl">Geldt voor elke dienst.</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {services.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-lg font-semibold text-kv-kobalt underline decoration-2 underline-offset-[6px]">
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-kv-zacht">
            Hosting, beheer of een volgende opdracht volgt als dat in het voorstel staat. Een opdracht ontstaat pas als je dat voorstel accepteert.
          </p>
          <div className="mt-8">
            <KvButtonLink href={cta.project.href}>{cta.project.label}</KvButtonLink>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
