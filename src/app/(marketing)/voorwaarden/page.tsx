import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, routes } from "@/lib/site";
import { termsSections } from "@/lib/terms";

export const metadata: Metadata = pageMeta(
  routes.voorwaarden,
  "Voorwaarden",
  "Productgrenzen als werkwijze tot een jurist de voorwaarden voor publieke verkoop beoordeelt. Geen volledig contract."
);

export default function TermsPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Voorwaarden", path: routes.voorwaarden }]))} />
      <PageHero
        eyebrow="Voorwaarden"
        title="Eerst de afspraken die we nu al hard maken."
        text="Algemene voorwaarden worden voor publieke verkoop door een jurist beoordeeld. Tot die tijd gelden onderstaande productgrenzen als werkwijze, niet als volledig contract."
      />
      <article className="kv-container max-w-3xl space-y-8 py-16 text-sm leading-7 text-kv-zacht">
        {termsSections().map((section) => (
          <section key={section.title}>
            <h2 className="font-extrabold tracking-[-0.02em] text-2xl text-kv-inkt">{section.title}</h2>
            <p className="mt-3">{section.body}</p>
          </section>
        ))}
      </article>
    </>
  );
}
