import { casePath, practiceCase, practiceCases, type PracticeCase, type ProjectShowcase } from "@/lib/site";

/** Tijd dat een project in beeld blijft voor de volgende automatisch volgt. */
export const REEL_DWELL_MS = 8000;

export type ReelFilm = Pick<ProjectShowcase, "poster" | "width" | "height" | "sources">;

export type ReelSlide = {
  slug: string;
  name: string;
  line: string;
  href: string;
  note?: string;
  image: string;
  alt: string;
  position: string;
  /** Typografische weergave van het gebouwde systeem. Geen interfacekaart. */
  steps?: readonly string[];
  /** Echte Buitengast-plattegrond. */
  map?: boolean;
  film?: ReelFilm;
};

const frames = [
  {
    slug: "kerklicht",
    line: "Van merkbeleving tot ticketcontrole.",
    image: "/images/work/kerklicht.webp",
    alt: "Kaarsen in het Kerkje van Persingen",
    position: "center 32%",
  },
  {
    slug: "kerkje-van-persingen",
    line: "Van verhuuraanvraag tot geautomatiseerde facturatie.",
    image: "/images/work/kerkje.webp",
    alt: "Het Kerkje van Persingen in het landschap",
    position: "center 46%",
  },
  {
    slug: "buitengast",
    line: "Van interactieve plattegrond tot reservering.",
    image: "/images/work/buitengast.webp",
    alt: "Grasland bij Buitengast",
    position: "center 62%",
    // De goedgekeurde V5-film bevat zelf de interactieve plattegrond.
    map: false,
  },
  {
    slug: "vierdaagse-logeren",
    line: "Van zoekvraag tot accommodatieaanbod.",
    image: "/images/work/vierdaagse.webp",
    alt: "Wandelgroep tijdens de Vierdaagse",
    position: "center 42%",
  },
] as const;

function filmOf(item: PracticeCase): ReelFilm | undefined {
  // Buitengast V5 is uitsluitend goedgekeurd voor de homepage-carrousel.
  // De bestaande projectdetailpagina blijft daardoor ongewijzigd.
  if (item.slug === "buitengast") {
    const src = "/video/showcases/buitengast/carousel.mp4";
    return {
      poster: "/video/showcases/buitengast/carousel-poster.webp",
      width: 1440,
      height: 810,
      sources: [
        { src, type: "video/mp4", media: "(max-width: 767px)" },
        { src, type: "video/mp4", media: "(min-width: 768px)" },
      ],
    };
  }
  if (!item.showcase) return undefined;
  const { poster, width, height, sources } = item.showcase;
  if (item.slug === "vierdaagse-logeren" || item.slug === "kerkje-van-persingen") {
    // De korte, apart gemonteerde films passen exact in de 8-seconden-carrousel.
    const src = `/video/showcases/${item.slug}/carousel.mp4`;
    return {
      poster: item.slug === "kerkje-van-persingen" ? "/video/showcases/kerkje-van-persingen/carousel-poster.webp" : poster,
      width,
      height,
      sources: [
        { src, type: "video/mp4", media: "(max-width: 767px)" },
        { src, type: "video/mp4", media: "(min-width: 768px)" },
      ],
    };
  }
  return { poster, width, height, sources };
}

export function reelSlides(): ReelSlide[] {
  return frames.map((frame) => {
    const item = practiceCase(frame.slug);
    if (!item) throw new Error(`Onbekend project ${frame.slug}`);
    return {
      slug: item.slug,
      name: item.name,
      line: frame.line,
      href: casePath(item.slug),
      note: item.note,
      image: frame.image,
      alt: frame.alt,
      position: frame.position,
      map: "map" in frame ? frame.map : undefined,
      film: filmOf(item),
    };
  });
}

export function reelSlugs() {
  return practiceCases.map((item) => item.slug);
}
