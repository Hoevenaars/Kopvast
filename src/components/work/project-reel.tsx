"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { facilities, pitches } from "@/components/work/buitengast-map";
import styles from "@/components/work/project-reel.module.css";
import { REEL_DWELL_MS, type ReelFilm, type ReelSlide } from "@/components/work/project-reel-data";
import { pitchOccupied } from "@/components/work/showcase-geometry";

const cellW = 9.1;
const cellH = 6.35;
const pitchCells = new Set(pitches.map((pitch) => `${pitch.row}:${pitch.col}`));
const facilityTiles = facilities.filter((tile) => !pitchCells.has(`${tile.row}:${tile.col}`));

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

function useSaveData() {
  return useSyncExternalStore(
    (onChange) => {
      const connection = (navigator as Navigator & { connection?: EventTarget }).connection;
      connection?.addEventListener("change", onChange);
      return () => connection?.removeEventListener("change", onChange);
    },
    () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true,
    () => false
  );
}

function useDocumentHidden() {
  return useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange);
      return () => document.removeEventListener("visibilitychange", onChange);
    },
    () => document.hidden,
    () => false
  );
}

function sourcesFor(film: ReelFilm, narrow: boolean) {
  return film.sources.filter((source) => {
    if (!source.media) return !narrow;
    return narrow ? source.media.includes("max-width") : source.media.includes("min-width");
  });
}

function ReelFilmPlayer({ film }: { film: ReelFilm }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const narrow = useMedia("(max-width: 767px)");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => undefined);
  }, [narrow]);

  return (
    <div className={styles.film}>
      <video
        ref={videoRef}
        key={narrow ? "smal" : "breed"}
        className={ready ? styles.filmOn : undefined}
        muted
        playsInline
        loop
        preload="auto"
        width={film.width}
        height={film.height}
        disablePictureInPicture
        tabIndex={-1}
        aria-hidden
        onPlaying={() => setReady(true)}
      >
        {sourcesFor(film, narrow).map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </video>
    </div>
  );
}

function ReelFilm({ film, play, fullFrame = false }: { film: ReelFilm; play: boolean; fullFrame?: boolean }) {
  if (!fullFrame) return play ? <ReelFilmPlayer film={film} /> : null;

  // Ook bij verminderde beweging, databesparing of vertraagd laden is de
  // productinterface zichtbaar, zonder een video te downloaden.
  return (
    <>
      <div className={`${styles.film} ${styles.filmPoster}`}>
        <Image
          src={film.poster}
          alt=""
          fill
          sizes="(min-width: 1100px) 55vw, (min-width: 768px) 75vw, 95vw"
          className={styles.poster}
          draggable={false}
        />
      </div>
      {play ? <ReelFilmPlayer film={film} /> : null}
    </>
  );
}

function SystemSteps({ steps }: { steps: readonly string[] }) {
  return (
    <ol className={styles.system}>
      {steps.map((step, index) => (
        <li key={step}>
          <span>0{index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  );
}

function PitchField() {
  return (
    <div className={styles.mapWrap}>
      <svg className={styles.map} viewBox="0 0 308 214" aria-hidden>
        {facilityTiles.map((tile) => (
          <rect
            key={tile.label}
            x={8 + (tile.col - 1) * cellW}
            y={6 + (tile.row - 1) * cellH}
            width={cellW - 1.15}
            height={cellH - 1.2}
            className={styles.facility}
          />
        ))}
        {pitches.map((pitch, index) => (
          <rect
            key={pitch.code}
            x={8 + (pitch.col - 1) * cellW}
            y={6 + (pitch.row - 1) * cellH}
            width={cellW - 1.15}
            height={cellH - 1.2}
            className={pitch.code === "B8" ? styles.pitchOn : pitchOccupied(index) ? styles.pitchBusy : styles.pitch}
          />
        ))}
      </svg>
      <p className={styles.mapCaption}>{pitches.length} plekken · fictief</p>
    </div>
  );
}

export function ProjectReel({ slides }: { slides: readonly ReelSlide[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const elapsed = useRef(0);
  const indexRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [hover, setHover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [keyFocus, setKeyFocus] = useState(false);
  const [held, setHeld] = useState(false);
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const finePointer = useMedia("(hover: hover) and (pointer: fine)");
  const saveData = useSaveData();
  const hidden = useDocumentHidden();
  const swiped = useRef(false);
  const slide = slides[index] ?? slides[0];
  const running = inView && !hidden && !reduce && !held && !dragging && !keyFocus && !(finePointer && hover);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { threshold: 0.45 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    indexRef.current = index;
    elapsed.current = 0;
    bars.current.forEach((bar, item) => {
      if (!bar) return;
      const full = reduce ? item === index : item < index;
      bar.style.transform = full ? "scaleX(1)" : "scaleX(0)";
    });
  }, [index, reduce]);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - previous;
      previous = now;
      const current = indexRef.current;
      if (elapsed.current >= REEL_DWELL_MS) {
        elapsed.current = 0;
        const next = (current + 1) % slides.length;
        indexRef.current = next;
        setIndex(next);
      } else {
        const bar = bars.current[current];
        if (bar) bar.style.transform = `scaleX(${elapsed.current / REEL_DWELL_MS})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, slides.length]);

  function goTo(next: number) {
    const count = slides.length;
    const normalized = ((next % count) + count) % count;
    if (normalized === indexRef.current) {
      elapsed.current = 0;
      const bar = bars.current[normalized];
      if (bar && !reduce) bar.style.transform = "scaleX(0)";
      return;
    }
    indexRef.current = normalized;
    elapsed.current = 0;
    setIndex(normalized);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setKeyFocus(true);
      goTo(indexRef.current + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setKeyFocus(true);
      goTo(indexRef.current - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setKeyFocus(true);
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setKeyFocus(true);
      goTo(slides.length - 1);
    } else if (event.key === "Tab") {
      setKeyFocus(true);
    }
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    setKeyFocus(false);
    const startX = event.clientX;
    const startY = event.clientY;
    setDragging(true);
    const finish = (end: PointerEvent) => {
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      setDragging(false);
      const dx = end.clientX - startX;
      const dy = end.clientY - startY;
      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      swiped.current = true;
      goTo(indexRef.current + (dx < 0 ? 1 : -1));
    };
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  }

  if (!slide) return null;

  const playFilm = inView && !hidden && !reduce && !saveData;

  return (
    <div
      ref={rootRef}
      className={styles.reel}
      role="region"
      aria-roledescription="carrousel"
      aria-label="Geselecteerd werk"
      onKeyDown={onKeyDown}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onPointerDown={onPointerDown}
      onClickCapture={(event) => {
        if (!swiped.current) return;
        event.preventDefault();
        event.stopPropagation();
        swiped.current = false;
      }}
    >
      <div className={styles.stage}>
        {slides.map((item, itemIndex) => {
          const active = itemIndex === index;
          return (
            <article
              key={item.slug}
              id={`project-${item.slug}`}
              className={styles.slide}
              data-active={active}
              data-project={item.slug}
              aria-hidden={!active}
              inert={!active}
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                priority={itemIndex === 0}
                sizes="100vw"
                draggable={false}
                className={styles.photo}
                style={{ objectPosition: item.position }}
              />
              {item.film ? (
                <ReelFilm
                  film={item.film}
                  play={active && playFilm}
                  fullFrame={item.slug === "vierdaagse-logeren" || item.slug === "kerkje-van-persingen" || item.slug === "buitengast"}
                />
              ) : null}
              {item.steps ? <SystemSteps steps={item.steps} /> : null}
              {item.map ? <PitchField /> : null}
              <div className={styles.scrim} data-side={item.steps || item.map ? "right" : undefined} />
            </article>
          );
        })}

        <div className={styles.dock}>
          <div className={styles.dockInner}>
            <div key={slide.slug} className={`${styles.copy} kv-fade`}>
              <p className={styles.kicker}>
                0{index + 1} / {slide.name}
              </p>
              <h2 className={styles.line}>{slide.line}</h2>
              <Link href={slide.href} className={styles.more}>
                Bekijk {slide.name}
              </Link>
              {slide.note ? <p className={styles.note}>{slide.note}</p> : null}
            </div>

            <div className={styles.bar}>
              <nav className={styles.nav} aria-label="Projecten">
                <ol>
                  {slides.map((item, itemIndex) => {
                    const active = itemIndex === index;
                    return (
                      <li key={item.slug}>
                        <button
                          type="button"
                          className={styles.tab}
                          aria-current={active ? "true" : undefined}
                          aria-controls={`project-${item.slug}`}
                          onClick={() => goTo(itemIndex)}
                        >
                          <span className={styles.track} aria-hidden>
                            <span
                              className={styles.fill}
                              ref={(node) => {
                                bars.current[itemIndex] = node;
                              }}
                            />
                          </span>
                          <span className={styles.name}>{item.name}</span>
                          <span className="sr-only">{item.line}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
              <div className={styles.controls}>
                <button type="button" className={styles.icon} aria-label="Vorig project" onClick={() => goTo(indexRef.current - 1)}>
                  <ArrowLeft aria-hidden className="size-6" strokeWidth={2.25} />
                </button>
                <button type="button" className={styles.icon} aria-label="Volgend project" onClick={() => goTo(indexRef.current + 1)}>
                  <ArrowRight aria-hidden className="size-6" strokeWidth={2.25} />
                </button>
                {reduce ? null : (
                  <button
                    type="button"
                    className={styles.icon}
                    aria-pressed={held}
                    aria-label={held ? "Speel verder" : "Pauzeer"}
                    onClick={() => setHeld((value) => !value)}
                  >
                    {held ? <Play aria-hidden className="size-5" strokeWidth={2.25} /> : <Pause aria-hidden className="size-5" strokeWidth={2.25} />}
                  </button>
                )}
              </div>
            </div>
            <p className={styles.foot}>Procesbeelden gebruiken fictieve gegevens. Geen live bezetting of betaling.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
