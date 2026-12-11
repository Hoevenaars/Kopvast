import Image from "next/image";
import { K_CLIP_PATH, K_VIEWBOX } from "@/components/kv/k-shape";

const WAVE_LINES = Array.from({ length: 32 }, (_, i) => -8 + i * 3);

/**
 * De K als venster in een kobalt vlak.
 * Met `image`: echt werk in de K (gebruik alleen echte foto's, geen gegenereerde mensen).
 * Zonder `image`: golvende lijnen in code.
 */
export function KWindow({
  image,
  imageAlt = "",
  caption,
  priority = false,
}: {
  image?: string;
  imageAlt?: string;
  caption?: string;
  priority?: boolean;
}) {
  return (
    <figure className="m-0 flex flex-col gap-3.5">
      <div className="kv-window bg-kv-kobalt p-5 md:p-8">
        <div className="relative aspect-[84/80] w-full bg-kv-papier" style={{ clipPath: K_CLIP_PATH }}>
          {image ? (
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <svg aria-hidden viewBox={K_VIEWBOX} preserveAspectRatio="none" className="absolute inset-0 size-full">
              <g fill="none" stroke="var(--color-kv-kobalt)" strokeWidth={0.45}>
                {WAVE_LINES.map((y, i) => (
                  <path
                    key={y}
                    className="kv-wave"
                    style={{ animationDelay: `-${(i * 0.14).toFixed(2)}s` }}
                    d={`M-6 ${y} C 18 ${y - 11}, 48 ${y + 11}, 92 ${y - 3}`}
                  />
                ))}
              </g>
            </svg>
          )}
        </div>
      </div>
      {caption ? <figcaption className="font-kv-mono text-[0.8125rem] tracking-[0.04em] text-kv-zacht">{caption}</figcaption> : null}
    </figure>
  );
}
