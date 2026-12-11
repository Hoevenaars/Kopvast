"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectShowcase as ProjectShowcaseMedia } from "@/lib/site";

const motionQuery = "(prefers-reduced-motion: reduce)";

function prefersStill() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return window.matchMedia(motionQuery).matches || saveData;
}

/**
 * Herbruikbare projectfilm. Zonder `showcase` op een case blijft de stille opname staan.
 * De film laadt pas als het vlak in beeld komt. Op een smal scherm pakt de browser het lichtere bestand.
 */
export function ProjectShowcase({ name, showcase }: { name: string; showcase: ProjectShowcaseMedia }) {
  const boxRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setArmed(true);
        else videoRef.current?.pause();
      },
      { rootMargin: "240px" }
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!armed || prefersStill()) return;
    videoRef.current?.play().catch(() => undefined);
  }, [armed]);

  function onTime() {
    const time = videoRef.current?.currentTime ?? 0;
    let next = 0;
    showcase.chapters.forEach((item, index) => {
      if (time + 0.05 >= item.time) next = index;
    });
    setChapter((current) => (current === next ? current : next));
  }

  function seek(time: number, index: number) {
    const video = videoRef.current;
    setArmed(true);
    setChapter(index);
    if (!video) return;
    video.currentTime = time;
    video.play().catch(() => undefined);
  }

  return (
    <figure ref={boxRef} className="m-0">
      <div className="border-2 border-kv-inkt bg-kv-nacht">
        <video
          ref={videoRef}
          className="aspect-video h-auto w-full bg-kv-nacht"
          poster={showcase.poster}
          width={showcase.width}
          height={showcase.height}
          muted
          playsInline
          controls
          preload={armed ? "metadata" : "none"}
          onTimeUpdate={onTime}
          aria-label={`${name}, projectfilm`}
        >
          {armed
            ? showcase.sources.map((source) => (
                <source key={source.src} src={source.src} type={source.type} media={source.media} />
              ))
            : null}
        </video>
      </div>
      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Hoofdstukken">
        {showcase.chapters.map((item, index) => (
          <button
            key={item.label}
            type="button"
            className={`border px-3 py-2 font-kv-mono text-xs tracking-[0.12em] uppercase ${
              index === chapter ? "border-kv-inkt text-kv-inkt" : "border-kv-lijn text-kv-zacht"
            }`}
            aria-current={index === chapter ? "true" : undefined}
            onClick={() => seek(item.time, index)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <figcaption className="mt-3 max-w-2xl text-base leading-7 text-kv-zacht">{showcase.caption}</figcaption>
    </figure>
  );
}
