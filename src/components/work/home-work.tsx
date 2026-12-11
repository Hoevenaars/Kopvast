import Link from "next/link";
import { BuitengastStage, KerkjeStage, KerklichtStage, LiveFrame, VierdaagseStage } from "@/components/work/home-stages";
import styles from "@/components/work/home-work.module.css";
import { casePath, practiceCase, practiceCases } from "@/lib/site";

const chapters = [
  {
    slug: "kerklicht",
    line: "Van de avond tot de deur.",
    text: "Eigen merk, stoelkaart, betaling en een QR-code aan de deur.",
    tags: ["Ticketplatform", "Stoelplattegrond", "Betalingen", "QR-controle"],
  },
  {
    slug: "kerkje-van-persingen",
    line: "Van aanvraag tot betaling.",
    text: "Verhuur van het monument, van aanvraag tot contract, factuur en mail.",
    tags: ["Aanvraag", "Contracten", "Facturen", "Mail"],
  },
  {
    slug: "buitengast",
    line: "Elke plek in één systeem.",
    text: "Boeken op de plattegrond, met tarief, betaling, mail en beheer.",
    tags: ["Boekingsflow", "Plattegrond", "Betalingen", "Beheer"],
  },
  {
    slug: "vierdaagse-logeren",
    line: "Van zoekvraag naar aanbod.",
    text: "Een loper meldt zich. Na toestemming kan een aanbieder contact opnemen.",
    tags: ["Aanmelding", "Toestemming", "Aanbieders", "E-mail"],
  },
] as const;

export function HomeWork() {
  const film = practiceCase("kerklicht")?.showcase;

  return (
    <>
      <div className={styles.intro}>
        <h2 className="kv-display text-[2.6rem] md:text-6xl">Vier projecten. Vier systemen.</h2>
        <p className={styles.lead}>Wat je aan de voorkant ziet, is het begin. Erachter zit het systeem.</p>
      </div>
      <ol className={styles.index}>
        {practiceCases.map((item, index) => (
          <li key={item.slug}>
            <a href={`#project-${item.slug}`}>
              <span>0{index + 1}</span>
              {item.name}
            </a>
          </li>
        ))}
      </ol>
      {chapters.map((chapter, index) => {
        const item = practiceCase(chapter.slug);
        if (!item) return null;
        return (
          <article
            key={chapter.slug}
            id={`project-${chapter.slug}`}
            className={`${styles.chapter} ${index % 2 === 1 ? styles.reverse : ""}`.trim()}
            aria-labelledby={`project-${chapter.slug}-title`}
          >
            <div className={styles.copy}>
              <p className="kv-label text-kv-zacht">
                0{index + 1} / {item.name}
              </p>
              <h3 id={`project-${chapter.slug}-title`} className="kv-display">
                {chapter.line}
              </h3>
              <p className={styles.summary}>{chapter.text}</p>
              {item.note ? <p className={styles.note}>{item.note}</p> : null}
              <ul className={styles.tags}>
                {chapter.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <Link href={casePath(item.slug)} className={styles.more}>
                Bekijk het project
              </Link>
            </div>
            <LiveFrame>
              {chapter.slug === "kerklicht" && film ? <KerklichtStage showcase={film} /> : null}
              {chapter.slug === "kerkje-van-persingen" ? <KerkjeStage /> : null}
              {chapter.slug === "buitengast" ? <BuitengastStage /> : null}
              {chapter.slug === "vierdaagse-logeren" ? <VierdaagseStage /> : null}
            </LiveFrame>
          </article>
        );
      })}
      <p className={styles.foot}>Procesbeelden gebruiken fictieve gegevens. Geen live bezetting of betaling.</p>
    </>
  );
}
