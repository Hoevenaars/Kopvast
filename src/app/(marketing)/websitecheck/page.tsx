import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { ScanForm } from "@/components/scan-form";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, routes, site } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  routes.check,
  "Gratis websitecheck voor je homepage",
  `Vul je websiteadres in. Je krijgt maximaal drie concrete aandachtspunten voor je homepage. Voor ondernemers in de ${site.regionLabel}.`
);

export default function WebsiteCheckPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Websitecheck", path: routes.check }]))} />
      <section className="kv-container py-16 md:py-24">
        <div className="max-w-3xl">
          <p className="kv-label text-kv-zacht">Websitecheck</p>
          <h1 className="kv-display mt-5 text-[2.75rem] md:text-7xl">Laat je site keuren.</h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 md:text-xl">
            Vul je websiteadres in. Je krijgt maximaal drie concrete aandachtspunten, of een duidelijke status als de check niet lukt.
          </p>
        </div>
        <div className="mt-12">
          <ScanForm />
        </div>
      </section>
    </>
  );
}
