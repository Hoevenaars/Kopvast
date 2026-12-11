import { K_PATH, K_POINTS } from "@/components/kv/k-shape";

const CODE_LINES = [
  { text: "merk.svg", tone: "muted" },
  { text: "<path", tone: "base" },
  { text: '  d="M0 0 H24 V30 L52 0', tone: "accent" },
  { text: "     H81 L46 37 L84 80", tone: "accent" },
  { text: "     H55 L30 50 L24 56", tone: "accent" },
  { text: '     V80 H0 Z" />', tone: "accent" },
] as const;

const toneClass = { muted: "text-kv-nacht-zacht", base: "text-kv-papier", accent: "text-kv-kobalt-licht" };

/** De K als code: de regels typen zich, de K tekent zich op een raster. Puur decoratief. */
export function KCodeTyping() {
  return (
    <div aria-hidden className="font-kv-mono text-[0.9375rem] leading-[1.65rem]">
      {CODE_LINES.map((line, i) => {
        const last = i === CODE_LINES.length - 1;
        const span = (
          <span
            className={`kv-type inline-block whitespace-pre ${toneClass[line.tone]}`}
            style={{ animationDelay: `${i * 0.5}s` }}
          >
            {line.text}
          </span>
        );
        return (
          <div key={line.text} className="flex items-center">
            {span}
            {last ? <span className="kv-blink ml-1 inline-block h-[18px] w-[9px] bg-kv-kobalt-licht" /> : null}
          </div>
        );
      })}
    </div>
  );
}

export function KCodeDrawing() {
  const vertical = Array.from({ length: 8 }, (_, i) => i * 12);
  const horizontal = Array.from({ length: 9 }, (_, i) => i * 10);
  return (
    <svg aria-hidden viewBox="-12 -12 108 104" className="h-auto w-full max-w-[560px]">
      <g stroke="var(--color-kv-nacht-lijn)" strokeWidth={0.25}>
        {vertical.map((x) => (
          <path key={`v${x}`} d={`M${x} -12 V92`} />
        ))}
        {horizontal.map((y) => (
          <path key={`h${y}`} d={`M-12 ${y} H96`} />
        ))}
      </g>
      <path
        className="kv-draw"
        pathLength={1}
        d={K_PATH}
        fill="none"
        stroke="var(--color-kv-kobalt-licht)"
        strokeWidth={0.7}
        strokeLinejoin="round"
      />
      <g fill="var(--color-kv-kobalt-licht)">
        {K_POINTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} />
        ))}
      </g>
    </svg>
  );
}
