import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { loadPublicCheck } from "@/lib/commercial-handoffs";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Jullie website",
  robots: { index: false, follow: false },
};

export default async function PublicCheckPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const check = await loadPublicCheck(token);
  if (!check) notFound();

  return (
    <section className="kv-container max-w-3xl space-y-10 py-16 md:py-24">
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: check.company, path: `/check/${token}` }]))} />
      <div>
        <p className="text-xs tracking-[0.18em] text-kv-zacht uppercase">Kopvast</p>
        <h1 className="mt-3 text-4xl text-kv-inkt">{check.company}</h1>
        <p className="mt-2 text-sm text-kv-zacht">{check.website}</p>
      </div>

      {check.hasAnalysis ? (
        <div className="space-y-6">
          {check.observation ? (
            <div className="border border-kv-lijn bg-kv-papier p-6">
              <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Belangrijkste observatie</h2>
              <p className="mt-3 text-lg leading-8 text-kv-inkt">{check.observation}</p>
            </div>
          ) : null}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Wat opvalt</h2>
            {check.findings.map((finding) => (
              <article key={finding.title} className="border border-kv-lijn bg-kv-vlak p-5">
                <h3 className="font-semibold text-kv-inkt">{finding.title}</h3>
                <p className="mt-2 text-sm leading-6 text-kv-zacht">{finding.description}</p>
              </article>
            ))}
          </div>
          <p className="text-sm leading-6 text-kv-zacht">
            Kopvast zou dit scherper maken: een herkenbare eerste indruk, een duidelijke route naar contact en een
            website die laat zien wat {check.company} waard is.
          </p>
        </div>
      ) : (
        <div className="border border-kv-lijn bg-kv-vlak p-6">
          <h2 className="text-xl text-kv-inkt">We hebben jullie website ontvangen en technisch beoordeeld.</h2>
          <p className="mt-3 text-sm leading-6 text-kv-zacht">
            {check.scanFailed
              ? "De website was niet goed bereikbaar. De inhoudelijke beoordeling wordt nog afgerond."
              : "De inhoudelijke beoordeling wordt nog afgerond."}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={check.proposalHref}
          className="inline-flex h-12 items-center justify-center bg-kv-kobalt px-5 text-sm text-kv-papier"
        >
          Bespreek een richting
        </Link>
        <p className="self-center text-xs text-kv-zacht">{site.name} · dit is nog geen opdracht</p>
      </div>
    </section>
  );
}
