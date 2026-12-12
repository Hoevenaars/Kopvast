import Link from "next/link";
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import { KvButtonLink } from "@/components/kv/button";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph, serviceJsonLd } from "@/lib/seo";
import { cta, pageMeta, processSteps, routes, site } from "@/lib/site";

const intro = `Aanvragen, offertes en planning gekoppeld. AI alleen waar het tijd oplevert. Geen vaste pakketprijs: de prijs staat in het voorstel. Voor ondernemers in de ${site.regionLabel}.`;

export const metadata: Metadata = pageMeta(
  routes.automatisering,
  "Procesautomatisering in Arnhem en Nijmegen",
  `Koppelingen en automatisering voor ondernemers in de ${site.regionLabel}. Geen vaste pakketprijs. De prijs staat in het voorstel.`
);

const situations = [
  {
    title: "Aanvragen worden overgetypt",
    problem: "Een formulier, een mail of een appje belandt in een inbox. Iemand typt de gegevens daarna opnieuw over.",
    solution: "De aanvraag komt op één plek binnen. De gegevens die je al hebt, gaan meteen naar de juiste plek.",
    meaning: "Minder overtikken. Minder kans dat een aanvraag blijft liggen.",
  },
  {
    title: "Dezelfde gegevens, twee systemen",
    problem: "Naam of opdracht staat in het ene systeem anders dan in het andere.",
    solution: "Een koppeling maakt één systeem leidend en werkt de rest bij.",
    meaning: "Eén waarheid voor je klantgegevens. Minder correctiewerk.",
  },
  {
    title: "Elke week dezelfde stappen",
    problem: "Een overzicht, een herinnering, een map of een status. Elke week opnieuw.",
    solution: "Die reeks wordt een workflow. Een mens kijkt mee waar een keuze nodig is.",
    meaning: "De uren gaan naar werk dat aandacht vraagt.",
  },
];

const steps = [
  "Begrijpen waar tijd verloren gaat",
  "Het proces vereenvoudigen",
  "Een passende oplossing ontwerpen",
  "Klein beginnen en testen",
  "Verder automatiseren waar het waarde heeft",
];

export default function AutomationPage() {
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          breadcrumbJsonLd([{ name: "De techniek erachter", path: routes.automatisering }]),
          serviceJsonLd({ title: "Procesautomatisering en koppelingen", text: intro, href: routes.automatisering })
        )}
      />
      <PageHero
        eyebrow="De techniek erachter"
        title="Minder handwerk. Meer tijd voor klanten."
        text={intro}
        actions={<KvButtonLink href={cta.automation.href}>{cta.project.label}</KvButtonLink>}
      />

      <section className="kv-container pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-6xl">Drie situaties.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-kv-zacht">
            Voorbeelden van hoe het werk kan lopen. Geen klantcases. Geen belofte van een vaste besparing.
          </p>
        </div>
        <ul className="mt-14 grid gap-6 lg:grid-cols-3">
          {situations.map((item) => (
            <li key={item.title} className="flex flex-col border-t-[6px] border-kv-kobalt bg-kv-vlak p-8">
              <h3 className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-4 text-lg leading-7 text-kv-zacht">
                <span className="font-semibold text-kv-inkt">Het probleem. </span>
                {item.problem}
              </p>
              <p className="mt-3 text-lg leading-7 text-kv-zacht">
                <span className="font-semibold text-kv-inkt">Een mogelijke oplossing. </span>
                {item.solution}
              </p>
              <p className="mt-3 text-lg leading-7">
                <span className="font-semibold">Wat dat betekent. </span>
                {item.meaning}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="kv-container pb-24 md:pb-32">
        <div className="grid gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="kv-display text-[2.5rem] md:text-6xl">Zo pakken we het aan.</h2>
            <p className="mt-6 text-lg leading-8 text-kv-zacht">
              Eerst het werk begrijpen. Daarna een oplossing die past, met een mens waar een keuze nodig blijft.
            </p>
          </div>
          <ol className="space-y-4">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-4 border-t-2 border-kv-lijn pt-4">
                <span className="font-kv-mono text-sm text-kv-kobalt">0{index + 1}</span>
                <span className="text-lg">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="kv-container pb-24 md:pb-32">
        <div className="border-t-2 border-kv-inkt pt-6">
          <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-6xl">De prijs volgt uit de situatie.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-kv-zacht">
            Automatisering heeft geen vaste pakketprijs. We kijken naar het proces en zetten de prijs in het voorstel. Een besparing hangt af van hoe het werk nu loopt. Die beloven we niet vooraf.
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-kv-zacht">
            De vier stappen blijven hetzelfde: {processSteps.map((step) => step.title.toLowerCase()).join(", ")}.
          </p>
        </div>
      </section>

      <section className="kv-container pb-16">
        <h2 className="text-2xl font-extrabold">Wat gebeurt er na de aanvraag?</h2>
        <p className="mt-4 max-w-2xl text-lg leading-8">
          Bij het <Link className="underline underline-offset-4" href="/werk/kerkje-van-persingen">Kerkje van Persingen</Link> beslist het bestuur eerst over de verhuur.
          Bij <Link className="underline underline-offset-4" href="/werk/buitengast">Buitengast</Link> kiezen gasten zelf een plek en betalen ze online.
          De eerste ontwerpkeuze is dus wie er op welk moment een besluit neemt.
        </p>
      </section>

      <CtaBand primary={{ href: cta.automation.href, label: cta.project.label }} />
    </>
  );
}
