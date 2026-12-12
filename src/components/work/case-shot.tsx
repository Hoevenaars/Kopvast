import { ArrowUpRight } from "lucide-react";
import { reelSlides } from "@/components/work/project-reel-data";
import Image from "next/image";
import Link from "next/link";
import { casePath, type PracticeCase } from "@/lib/site";

export function CaseShot({
  item,
  variant = "desktop",
  priority = false,
  sizes,
}: {
  item: PracticeCase;
  variant?: "desktop" | "mobile";
  priority?: boolean;
  sizes?: string;
}) {
  const mobile = variant === "mobile";
  return (
    <Image
      src={mobile ? item.images.mobile : item.images.desktop}
      alt={mobile ? item.images.altMobile : item.images.altDesktop}
      width={mobile ? 390 : 1440}
      height={mobile ? 844 : 1000}
      priority={priority}
      sizes={sizes ?? (mobile ? "390px" : "(min-width: 1024px) 50vw, 100vw")}
      className="h-auto w-full border-2 border-kv-inkt bg-kv-vlak"
    />
  );
}

const stories: Record<string, [string, string, string]> = {
  "kerklicht": ["Concerten","Ticketverkoop","Een bezoeker kiest een stoel tussen de kaarsen en betaalt online. Bij de deur scant de organisatie de QR-code op het ticket."],
  "kerkje-van-persingen": ["Cultuur","Verhuur","Een kunstenaar vraagt een expositieweekend aan. Het bestuur regelt de beoordeling, het contract en de facturen op één plek."],
  "buitengast": ["Camping","Reserveringen","Een wandelaar kiest een plek op de campingkaart. Na betaling volgt de bevestiging en ziet de beheerder welke plekken nog vrij zijn."],
  "vierdaagse-logeren": ["Toerisme","Vraag en aanbod","Een loper geeft één keer door waar en met hoeveel mensen hij wil overnachten. Verhuurders kunnen daarop reageren met een passend aanbod."],
};

export function CaseSummary({ item }: { item: PracticeCase }) {
  const frame = reelSlides().find((slide) => slide.slug === item.slug);
  const [sector, service, story] = stories[item.slug] ?? [item.sector, "Project", item.title];
  return (
    <Link href={casePath(item.slug)} className="folio">
      {frame ? (
        <div className="folio-art">
          <Image fill src={frame.image} alt={frame.alt} sizes="(min-width: 1440px) 810px, (min-width: 896px) 58vw, 100vw"
            style={{ objectPosition: frame.position }} className="folio-photo" />
          <Image src={item.images.mobile} alt={item.images.altMobile} width={390} height={844}
            sizes="(min-width: 896px) 250px, 40vw" className="folio-screen" />
        </div>
      ) : <CaseShot item={item} />}
      <div className="folio-copy">
        <div className="folio-meta"><b>{sector}</b><i aria-hidden />{service}</div>
        <h2>{item.name}</h2>
        <p>{story}</p>
        <span className="folio-go">Bekijk project <ArrowUpRight aria-hidden size={20} /></span>
      </div>
    </Link>
  );
}
