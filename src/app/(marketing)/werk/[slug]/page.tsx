import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/cta-band";
import { JsonLd } from "@/components/json-ld";
import { CaseShot } from "@/components/work/case-shot";
import { ProjectShowcase } from "@/components/work/project-showcase";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { casePath, cta, pageMeta, practiceCase, practiceCases, site } from "@/lib/site";

export function generateStaticParams() {
  return practiceCases.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = practiceCase(slug);
  if (!item) return {};
  return pageMeta(casePath(item.slug), `${item.name}`, `${item.title} ${item.sector}.`);
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = practiceCase(slug);
  if (!item) notFound();
  const path = casePath(item.slug);

  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          breadcrumbJsonLd([
            { name: "Werk", path: "/werk" },
            { name: item.name, path },
          ])
        )}
      />
      <article>
        <header className="kv-container pt-16 md:pt-24">
          <p className="kv-label text-kv-zacht">
            <Link href="/werk" className="underline-offset-4 hover:underline">
              Werk
            </Link>
          </p>
          <h1 className="kv-display mt-5 max-w-5xl text-[2.4rem] break-words md:text-7xl">{item.title}</h1>
          <p className="mt-6 text-lg text-kv-zacht">{item.sector}</p>
          <p className="mt-3 text-lg">{site.brand.merkregel}</p>
        </header>

        <div className="kv-container mt-10">
          {item.showcase ? (
            <ProjectShowcase name={item.name} showcase={item.showcase} />
          ) : (
            <CaseShot item={item} priority sizes="(min-width: 1024px) 86rem, 100vw" />
          )}
        </div>

        <div className="kv-container grid gap-12 py-16 lg:grid-cols-2">
          <section className="border-t-2 border-kv-inkt pt-6">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em]">Vraag</h2>
            <p className="mt-4 text-lg leading-8">{item.question}</p>
          </section>
          <section className="border-t-2 border-kv-inkt pt-6">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em]">Gerealiseerd</h2>
            <p className="mt-4 text-lg leading-8">{item.delivered}</p>
          </section>
        </div>

        <section className="kv-container pb-16">
          <div className="border-t-2 border-kv-inkt pt-6">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em]">Wat er staat</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {item.features.map((feature) => (
                <li key={feature} className="bg-kv-vlak px-4 py-3 text-lg">
                  {feature}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-lg leading-8 text-kv-zacht">Techniek: {item.tech.join(", ")}.</p>
            {item.note ? <p className="mt-4 max-w-2xl text-lg leading-8">{item.note}</p> : null}
            <p className="mt-6">
              <a
                href={item.liveUrl}
                className="text-lg font-semibold text-kv-kobalt underline decoration-2 underline-offset-[6px]"
              >
                Bekijk {item.name}
              </a>
            </p>
          </div>
        </section>

        <section className="kv-container pb-24">
          <div className="border-t-2 border-kv-inkt pt-6">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em]">Op een telefoon</h2>
            <div className="mt-8 max-w-sm">
              <CaseShot item={item} variant="mobile" />
            </div>
          </div>
        </section>

        <CtaBand primary={cta.project} secondary={{ href: "/werk", label: "Alle projecten" }} />
      </article>
    </>
  );
}
