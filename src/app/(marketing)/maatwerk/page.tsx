import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MaatwerkForm } from "@/components/maatwerk-form";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, routes, site } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  routes.maatwerk,
  "Maatwerk",
  `Een grotere of specifiekere vraag: webshop, portaal, koppeling of campagne. De prijs staat in het voorstel. ${site.regionLabel}.`
);

export default function CustomPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Maatwerk", path: routes.maatwerk }]))} />
      <section className="kv-container grid gap-12 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
        <div>
          <p className="kv-label text-kv-zacht">Maatwerk</p>
          <h1 className="kv-display mt-5 text-[2.75rem] md:text-6xl">Meer nodig? Dan kijken we verder.</h1>
          <p className="mt-6 text-lg leading-8 text-kv-zacht">
            Maatwerk is voor een grotere of specifiekere vraag: extra pagina’s, een webshop, een klantomgeving, een campagne of een koppeling. De prijs staat in het voorstel, niet op deze pagina.
          </p>
          <p className="mt-4 text-lg leading-8 text-kv-zacht">
            Weet je nog niet of het maatwerk is?{" "}
            <Link className="font-semibold text-kv-kobalt underline decoration-2 underline-offset-[6px]" href={routes.contact}>
              Stel eerst je vraag
            </Link>
            .
          </p>
        </div>
        <Suspense fallback={<div className="h-96 animate-pulse bg-kv-vlak" />}>
          <MaatwerkForm />
        </Suspense>
      </section>
    </>
  );
}
