import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { InterestForm } from "@/components/interest-form";
import { PageHero } from "@/components/page-hero";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, routes, site } from "@/lib/site";

function first(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim().slice(0, 180) ?? "";
}

export const metadata: Metadata = pageMeta(
  routes.contact,
  "Contact met Kopvast",
  `Stel een vraag over je website, merk of de techniek erachter. We reageren persoonlijk. ${site.email}.`
);

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Contact", path: routes.contact }]))} />
      <PageHero
        eyebrow="Contact"
        title="Bespreek je project."
        text="Een korte vraag is genoeg. Kies het onderwerp dat het dichtst in de buurt komt. We reageren persoonlijk."
      />
      <section className="kv-container grid gap-12 pb-24 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div className="border-t-2 border-kv-inkt pt-6">
          <p className="kv-label text-kv-zacht">Direct</p>
          <p className="mt-4 text-2xl font-extrabold tracking-[-0.02em]">
            <a className="underline-offset-4 hover:underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
          <p className="mt-4 max-w-sm text-lg leading-8 text-kv-zacht">
            Heb je nog geen website? Laat dat veld leeg. We hebben naam, e-mail, bedrijfsnaam, onderwerp en een korte toelichting nodig om je vraag op te volgen.
          </p>
        </div>
        <InterestForm
          subject={first(params.dienst)}
          company={first(params.bedrijf)}
          website={first(params.website)}
          landing={first(params.landing) || "/contact"}
          cta={first(params.cta)}
          utmSource={first(params.utm_source)}
          utmMedium={first(params.utm_medium)}
          utmCampaign={first(params.utm_campaign)}
        />
      </section>
    </>
  );
}
