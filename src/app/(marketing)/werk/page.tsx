import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { CaseSummary } from "@/components/work/case-shot";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, practiceCases, routes, site } from "@/lib/site";

const intro = `${site.brand.merkregel} Vier projecten: een concertmerk, een monument, een camping en een leadplatform.`;

export const metadata: Metadata = pageMeta(
  routes.werk,
  "Werk van Kopvast",
  `Kerklicht, Kerkje van Persingen, Buitengast en Vierdaagse Logeren. ${site.brand.merkregel}`
);

export default function WerkPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Werk", path: routes.werk }]))} />
      <PageHero eyebrow="Werk" title="Vier projecten." text={intro} />
      <section className="kv-container pb-24 md:pb-32">
        <ul className="grid gap-x-8 gap-y-16 border-t-2 border-kv-inkt pt-10">
          {practiceCases.map((item) => (
            <li key={item.slug}>
              <CaseSummary item={item} />
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
