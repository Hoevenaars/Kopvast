import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MaatwerkForm } from "@/components/maatwerk-form";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { casePath, pageMeta, routes } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  routes.maatwerk,
  "Website op maat, boekingssysteem of klantportaal",
  `Wanneer volstaat een formulier en wanneer heb je een boekingssysteem nodig? Vergelijk drie projecten van Kopvast en bespreek je eigen website op maat.`
);

export default function CustomPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Maatwerk", path: routes.maatwerk }]))} />
      <section className="kv-container grid gap-12 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
        <div>
          <p className="kv-label text-kv-zacht">Maatwerk</p>
          <h1 className="kv-display mt-5 text-[2.75rem] md:text-6xl">Wat moet je website regelen?</h1>
          <p className="mt-6 text-lg leading-8 text-kv-zacht">
            Wil je dat bezoekers contact opnemen? Een formulier zit al in het{" "}
            <Link href={`${routes.websites}#pakket`} className="text-kv-kobalt underline underline-offset-4">vaste websitepakket</Link>.
            Moet je site ook een plek reserveren, een betaling verwerken of een klant laten inloggen? Dan spreken we vooraf af wat we bouwen en wat het kost.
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
      <section className="kv-container pb-24" aria-labelledby="keuzes">
        <h2 id="keuzes" className="kv-display max-w-4xl text-[2.5rem] md:text-6xl">Wie bevestigt de boeking?</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {[
            ["Eerst een besluit", "Bij het Kerkje van Persingen beoordeelt het bestuur de aanvraag. Het beheer verbindt dat besluit met het contract en de factuur.", "kerkje-van-persingen", "Bekijk het verhuurproces"],
            ["De gast boekt zelf", "Bij Buitengast kiest de gast een campingplek op de kaart. De boeking, betaling en bevestiging horen bij dezelfde reservering.", "buitengast", "Bekijk het reserveringssysteem"],
            ["Ook controle bij de deur", "Bij Kerklicht kiest de bezoeker een stoel en betaalt online. Op de concertavond controleert de organisatie het ticket met een QR-code.", "kerklicht", "Bekijk het ticketplatform"],
          ].map(([title, text, slug, label]) => (
            <div key={slug} className="border-t-2 border-kv-inkt pt-6">
              <h3 className="text-2xl font-extrabold">{title}</h3>
              <p className="my-4 text-lg leading-8 text-kv-zacht">{text}</p>
              <Link href={casePath(slug)} className="font-semibold text-kv-kobalt underline underline-offset-4">{label}</Link>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
