"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { facilities, pitches } from "@/components/work/buitengast-map";
import styles from "@/components/work/home-work.module.css";
import { hallSeats, pitchOccupied } from "@/components/work/showcase-geometry";
import type { ProjectShowcase } from "@/lib/site";

const seats = hallSeats();
const occupied = new Set(pitches.flatMap((pitch, index) => (pitchOccupied(index) ? [pitch.code] : [])));
const pitchCells = new Set(pitches.map((pitch) => `${pitch.row}:${pitch.col}`));
const facilityTiles = facilities.filter((tile) => !pitchCells.has(`${tile.row}:${tile.col}`));

export function LiveFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setLive(true);
        observer.disconnect();
      },
      { threshold: 0.28 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={live ? styles.live : undefined}>
      {children}
    </div>
  );
}

export function KerklichtStage({ showcase }: { showcase: ProjectShowcase }) {
  return (
    <div className={styles.stage}>
      <Image
        src="/images/work/kerklicht.webp"
        alt="Kaarsen in het Kerkje van Persingen"
        fill
        sizes="(min-width: 1024px) 58vw, 100vw"
        className={styles.photo}
      />
      <div className={styles.shade} />
      <div className={`${styles.float} ${styles.seatCard}`}>
        <svg className={styles.seatSvg} viewBox="0 0 236 168" role="img" aria-label="Stoelkaart, demonstratie. Rij 2, stoel 5 is gekozen.">
          {seats.map((seat) => (
            <circle
              key={`${seat.row}-${seat.seat}`}
              cx={seat.x}
              cy={seat.y}
              r={5.2}
              className={
                seat.chosen ? styles.seatChosen : seat.taken ? styles.seatTaken : seat.gold ? styles.seatGold : styles.seat
              }
            />
          ))}
        </svg>
        <p className={styles.caption}>Rij 2 · stoel 5 · demo</p>
      </div>
      <div className={`${styles.float} ${styles.ticketCard}`}>
        <Image
          src="/images/work/kerklicht-ticket.webp"
          alt="Demonstratieticket van Kerklicht, geen toegangsbewijs"
          width={330}
          height={490}
        />
      </div>
      <KerklichtFilm showcase={showcase} />
    </div>
  );
}

function KerklichtFilm({ showcase }: { showcase: ProjectShowcase }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      if (opened.current) playRef.current?.focus();
      return;
    }
    opened.current = true;
    const video = videoRef.current;
    video?.play().catch(() => undefined);
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) video?.pause();
    });
    if (video) observer.observe(video);
    return () => {
      window.removeEventListener("keydown", onKey);
      observer.disconnect();
      video?.pause();
    };
  }, [open]);

  return (
    <>
      <button ref={playRef} type="button" className={styles.play} onClick={() => setOpen(true)} hidden={open}>
        <i aria-hidden>▶</i>
        Bekijk de film
      </button>
      {open ? (
        <div className={styles.film}>
          <video
            ref={videoRef}
            controls
            playsInline
            preload="none"
            poster={showcase.poster}
            width={showcase.width}
            height={showcase.height}
            aria-label="Kerklicht, projectfilm"
          >
            {showcase.sources.map((source) => (
              <source key={source.src} src={source.src} type={source.type} media={source.media} />
            ))}
          </video>
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            onClick={() => {
              if (videoRef.current) videoRef.current.currentTime = 0;
              setOpen(false);
            }}
          >
            Sluit
          </button>
        </div>
      ) : null}
    </>
  );
}

const steps = ["Aanvraag", "Akkoord", "Contract", "Betaling"] as const;

export function KerkjeStage() {
  return (
    <div className={`${styles.stage} ${styles.church}`}>
      <div className={styles.churchPhoto}>
        <Image
          src="/images/work/kerkje.webp"
          alt="Het Kerkje van Persingen in het landschap"
          fill
          sizes="(min-width: 1024px) 58vw, 100vw"
          className={styles.photo}
        />
      </div>
      <div className={styles.dossier}>
        <p className={styles.caption}>Verhuur · procesbeeld</p>
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <ul className={styles.docs}>
          <li>
            Huurovereenkomst
            <span>Klaar</span>
          </li>
          <li>
            Factuur
            <span>Klaar voor betaling</span>
          </li>
          <li>
            Mail naar huurder
            <span>Automatisch</span>
          </li>
        </ul>
        <p className={styles.caption}>Geen live dossier</p>
      </div>
    </div>
  );
}

const cellW = 9.1;
const cellH = 6.35;

export function BuitengastStage() {
  const [code, setCode] = useState("B8");
  const index = Math.max(0, pitches.findIndex((pitch) => pitch.code === code));

  function move(step: number) {
    const next = pitches[(index + step + pitches.length) % pitches.length];
    if (next) setCode(next.code);
  }

  return (
    <div className={`${styles.stage} ${styles.camp}`}>
      <div className={styles.campPhoto}>
        <Image
          src="/images/work/buitengast.webp"
          alt="Grasland bij Buitengast"
          fill
          sizes="(min-width: 768px) 24vw, 100vw"
          className={styles.photo}
        />
      </div>
      <div className={styles.mapWrap}>
        <svg
          className={styles.map}
          viewBox="0 0 308 214"
          tabIndex={0}
          role="group"
          aria-label="Plattegrond van Buitengast. Aanwijzen of de pijltjestoetsen wisselt de voorbeeldplaats."
          onPointerOver={(event) => {
            const next = (event.target as SVGElement).dataset?.code;
            if (next && next !== code) setCode(next);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowDown") {
              event.preventDefault();
              move(1);
            }
            if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
              event.preventDefault();
              move(-1);
            }
          }}
        >
          {facilityTiles.map((tile) => (
            <rect
              key={tile.label}
              x={8 + (tile.col - 1) * cellW}
              y={6 + (tile.row - 1) * cellH}
              width={cellW - 1.1}
              height={cellH - 1.15}
              className={styles.facility}
            >
              <title>{tile.label}</title>
            </rect>
          ))}
          {pitches.map((pitch) => {
            const on = pitch.code === code;
            return (
              <rect
                key={pitch.code}
                data-code={pitch.code}
                x={8 + (pitch.col - 1) * cellW}
                y={6 + (pitch.row - 1) * cellH}
                width={cellW - 1.1}
                height={cellH - 1.15}
                className={on ? styles.pitchOn : occupied.has(pitch.code) ? styles.pitchBusy : styles.pitch}
              >
                <title>{pitch.code}</title>
              </rect>
            );
          })}
        </svg>
        <div className={styles.booking} aria-live="polite">
          <div>
            <strong>{code}</strong>
            <p>{occupied.has(code) ? "Bezet" : "Vrij"} in dit voorbeeld</p>
          </div>
          <span className={styles.caption}>Fictief</span>
        </div>
      </div>
    </div>
  );
}

export function VierdaagseStage() {
  return (
    <div className={`${styles.stage} ${styles.flow}`}>
      <div className={styles.flowPhoto}>
        <Image
          src="/images/work/vierdaagse.webp"
          alt="Wandelgroep tijdens de Vierdaagse"
          fill
          sizes="(min-width: 768px) 28vw, 100vw"
          className={styles.photo}
        />
      </div>
      <div className={styles.network}>
        <p className={styles.caption}>Leadflow · na toestemming</p>
        <ol className={styles.rail}>
          <li>
            <span>01</span>
            <strong>Loper meldt zich</strong>
          </li>
          <li>
            <span>02</span>
            <strong>Toestemming</strong>
          </li>
          <li>
            <span>03</span>
            <strong>Aanbieder</strong>
          </li>
          <li>
            <span>04</span>
            <strong>E-mail</strong>
          </li>
        </ol>
        <p className={styles.caption}>Geen boekingsgarantie</p>
      </div>
    </div>
  );
}
