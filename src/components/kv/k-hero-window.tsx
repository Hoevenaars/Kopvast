"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { K_CLIP_PATH } from "@/components/kv/k-shape";
import { KLoop } from "@/components/kv/k-loop";

/**
 * Hero-venster: de intro-video ("De K bouwt", 5 s) speelt één keer over het hele vlak.
 * Het laatste frame is een metalen K die exact het masker vult; daarna wordt de K een venster
 * met de live loop "Van ruw naar af" (KLoop).
 *
 * Geen video bij prefers-reduced-motion of bij databesparing: dan direct de loop (die zelf stil staat).
 * Videobestanden staan in public/video (zie docs/rebrand/RUNWAY-OPDRACHT of de productiestatus).
 */
type Phase = "intro" | "loop";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Intro overslaan bij minder beweging of databesparing. Op de server: intro tonen (poster staat er direct). */
function shouldSkipIntro() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return window.matchMedia(motionQuery).matches || saveData;
}

export function KHeroWindow({ caption }: { caption?: string }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [fading, setFading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const skipIntro = useSyncExternalStore(subscribeMotion, shouldSkipIntro, () => false);
  const showIntro = phase === "intro" && !skipIntro;

  useEffect(() => {
    if (!showIntro) return;
    videoRef.current?.play().catch(() => setPhase("loop"));
  }, [showIntro]);

  const finishIntro = () => {
    setFading(true);
    window.setTimeout(() => setPhase("loop"), 420);
  };

  return (
    <figure className="m-0 flex flex-col gap-3.5">
      <div className="kv-window bg-kv-kobalt p-5 md:p-8">
        <div className="relative aspect-[84/80] w-full">
          <div className="absolute inset-0" style={{ clipPath: K_CLIP_PATH }}>
            <KLoop />
          </div>
          {showIntro ? (
            <video
              ref={videoRef}
              className="absolute inset-0 size-full object-cover transition-opacity duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ opacity: fading ? 0 : 1 }}
              muted
              playsInline
              preload="auto"
              poster="/video/kopvast-hero-poster.webp"
              onEnded={finishIntro}
              onError={() => setPhase("loop")}
              aria-hidden
            >
              <source src="/video/kopvast-hero-intro.webm" type="video/webm" />
              <source src="/video/kopvast-hero-intro.mp4" type="video/mp4" />
            </video>
          ) : null}
        </div>
      </div>
      {caption ? <figcaption className="font-kv-mono text-[0.8125rem] tracking-[0.04em] text-kv-zacht">{caption}</figcaption> : null}
    </figure>
  );
}
