import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { reelSlides } from "@/components/work/project-reel-data";
import { breadcrumbJsonLd, jsonLdGraph } from "@/lib/seo";
import { pageMeta, practiceCases, routes, site } from "@/lib/site";


export const metadata: Metadata = pageMeta(
  routes.werk,
  "Websites en maatwerkplatforms in de praktijk",
  `Kerklicht, Kerkje van Persingen, Buitengast en Vierdaagse Logeren. ${site.brand.merkregel}`
);

const stories: Record<string, string[]> = {
  "kerklicht": ["Concerten", "Van stoelkeuze tot de scan aan de deur.", "Bezoekers kiezen zelf waar ze zitten. Na betaling ontvangen ze hun ticket met QR-code.", "Stoel kiezen", "Online betalen", "Ticket scannen"],
  "kerkje-van-persingen": ["Verhuur", "Een expositieweekend regelen op één plek.", "Een kunstenaar vraagt een weekend aan. Het bestuur verwerkt de aanvraag en houdt zicht op contract en betaling.", "Weekend aanvragen", "Contract versturen", "Betaling volgen"],
  "buitengast": ["Reserveringen", "Een plek op de kaart wordt een boeking.", "Wandelaars kiezen een plaats op de campingkaart. De beheerder ziet welke plekken nog beschikbaar zijn.", "Plek kiezen", "Reservering betalen", "Bezetting bekijken"],
  "vierdaagse-logeren": ["Verblijf", "Eén zoekvraag voor een bed in Nijmegen.", "Lopers geven hun voorkeuren door. Met hun toestemming kan de zoekvraag worden gedeeld met aangesloten verhuurders.", "Voorkeur opgeven", "Toestemming geven", "Aanvraag delen"],
};

export default function WerkPage() {
  const slides = reelSlides();
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbJsonLd([{ name: "Werk", path: routes.werk }]))} />
      <section className="kv-container exhibit">
        <div className="ex-head">
          <h1>Geselecteerd werk<span>.</span></h1>
          <div className="ex-mode" role="radiogroup" aria-label="Weergave">
            <label><input type="radio" name="view" defaultChecked />Sfeer</label>
            <label><input type="radio" name="view" className="ex-web" />Website</label>
            <label><input type="radio" name="view" className="ex-back" />Achter de schermen</label>
          </div>
        </div>
        <div aria-live="polite">
          {slides.map((slide, i) => {
            const item = practiceCases.find((entry) => entry.slug === slide.slug);
            if (!item) return null;
            const [kind, lead, detail, ...steps] = stories[slide.slug] ?? [item.sector, item.title, item.question, ...item.features];
            return (
              <article key={slide.slug} className={`ex-stage ex-s${i}`}>
                <Image fill src={slide.image} alt={slide.alt} sizes="(min-width:1440px) 1360px, 100vw" className="ex-photo" style={{ objectPosition: slide.position }} />
                <div className="ex-tag">{String(i+1).padStart(2, "0")} / {kind}</div>
                <div className="ex-copy">
                  <h2>{item.name}</h2>
                  <p className="ex-lead">{lead}</p>
                  <p className="ex-detail">{detail}</p>
                  <Link href={slide.href} className="ex-link">Bekijk project <ArrowUpRight size={20} aria-hidden /></Link>
                </div>
                <Image className="ex-screen" width={390} height={844} src={item.images.mobile} alt={item.images.altMobile} sizes="260px" />
                <ol className="ex-flow">
                  {steps.map((step, index) => <li key={step}><span className="ex-num">{String(index+1).padStart(2, "0")}</span>{step}</li>)}
                </ol>
              </article>
            );
          })}
        </div>
        <div className="ex-rail" role="radiogroup" aria-label="Project">
          {slides.map((slide, i) => (
            <label key={slide.slug}>
              <input type="radio" name="project" className={`ex-p${i}`} defaultChecked={i===0} />
              <Image width={80} height={56} src={slide.image} alt="" />{slide.name}
            </label>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
