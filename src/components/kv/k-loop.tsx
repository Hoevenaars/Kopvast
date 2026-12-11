import { K_POINTS } from "@/components/kv/k-shape";

/**
 * "Van ruw naar af": de hero-loop als live code, binnen het K-venster.
 * Acht seconden, vier fases: code → lijnen → vorm → geheel, daarna terug naar code.
 * Puur SVG en CSS: haarscherp, een paar kilobyte, geen video.
 *
 * Het beeld wordt door de ouder in de vorm van de K geknipt (K_CLIP_PATH). Alles wat telt staat daarom
 * in de stam (x 0–24), langs de bovenste arm en langs het been van de K.
 * Bij prefers-reduced-motion staat een stil eindbeeld (lijnen en vorm).
 */

// Vaste, deterministische "data"-punten binnen de K (geen Math.random: server en client moeten gelijk renderen).
const PARTICLES: [number, number, number][] = [
  [3, 6, 0.5], [7, 14, 0.4], [12, 9, 0.6], [17, 21, 0.4], [21, 4, 0.5], [5, 27, 0.6], [10, 33, 0.4],
  [15, 40, 0.5], [19, 47, 0.6], [4, 52, 0.4], [9, 60, 0.5], [14, 66, 0.4], [20, 72, 0.5], [6, 76, 0.6],
  [30, 24, 0.5], [35, 18, 0.4], [41, 12, 0.6], [47, 7, 0.4], [55, 4, 0.5], [62, 3, 0.4], [70, 5, 0.6],
  [76, 2, 0.4], [44, 20, 0.5], [52, 14, 0.4], [33, 44, 0.5], [39, 50, 0.4], [45, 56, 0.6], [51, 62, 0.4],
  [57, 68, 0.5], [63, 74, 0.4], [69, 77, 0.6], [48, 44, 0.4], [54, 50, 0.5], [60, 57, 0.4],
];

const CODE_LINES = ["M0 0 H24", "V30 L52 0", "H81 L46 37", "L84 80 H55", "L30 50", "L24 56 V80", "H0 Z"];

// Rasterlijnen die de geometrie van de K blootleggen.
const STEM_LINES = [4, 8, 12, 16, 20];
const ARM_OFFSETS = [-8, -4, 0, 4, 8]; // evenwijdig aan de bovenste arm (helling -30/28)
const LEG_OFFSETS = [-8, -4, 0, 4, 8]; // evenwijdig aan het been (helling 43/38)

// Blokken als paginalay-out, langs stam, arm en been.
const STEM_BLOCKS = [
  { x: 2, y: 3, w: 20, h: 9, tone: "kobalt" },
  { x: 2, y: 15, w: 9, h: 9, tone: "papier" },
  { x: 13, y: 15, w: 9, h: 9, tone: "kobalt" },
  { x: 2, y: 27, w: 20, h: 2.4, tone: "papier" },
  { x: 2, y: 32, w: 14, h: 2.4, tone: "papier" },
] as const;
// Middenlijn van de arm loopt van (35, 33.5) naar (66.5, 0), van het been van (38, 43.5) naar (69.5, 80).
const ARM_BLOCKS = [
  { cx: 42.9, cy: 25.1, w: 10, h: 7, tone: "papier" },
  { cx: 50.8, cy: 16.8, w: 9, h: 7, tone: "kobalt" },
  { cx: 59.6, cy: 7.4, w: 10, h: 7, tone: "papier" },
] as const;
const LEG_BLOCKS = [
  { cx: 47.5, cy: 54.6, w: 9, h: 7, tone: "kobalt" },
  { cx: 56.9, cy: 65.6, w: 9, h: 7, tone: "papier" },
] as const;

// Staafgrafiek onderin de stam, oplopende lijn langs het been.
const BARS = [5, 8, 7, 11, 10, 14, 17];
const LEG_CHART = "M36 47 L42 52 L47 54 L52 61 L58 64 L63 71 L70 75 L78 79";

const toneFill = { kobalt: "#1C38F9", papier: "#F3F1EC" } as const;

const css = `
.kl-root{--kl-cycle:8s}
.kl-g1{animation:kl-p1 var(--kl-cycle) linear infinite}
.kl-g2{animation:kl-p2 var(--kl-cycle) linear infinite}
.kl-g3{animation:kl-p3 var(--kl-cycle) linear infinite}
.kl-g4{animation:kl-p4 var(--kl-cycle) linear infinite}
.kl-dot{animation:kl-drift 4s ease-in-out infinite alternate}
.kl-type{animation:kl-type var(--kl-cycle) steps(12) infinite}
.kl-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:kl-draw var(--kl-cycle) cubic-bezier(.16,1,.3,1) infinite}
.kl-block{transform-box:fill-box;transform-origin:center;animation:kl-block var(--kl-cycle) cubic-bezier(.16,1,.3,1) infinite}
.kl-bar{transform-box:fill-box;transform-origin:bottom;animation:kl-bar var(--kl-cycle) cubic-bezier(.16,1,.3,1) infinite}
.kl-chart{stroke-dasharray:1;stroke-dashoffset:1;animation:kl-chart var(--kl-cycle) cubic-bezier(.65,0,.35,1) infinite}
@keyframes kl-p1{0%,20%{opacity:1}27%,91%{opacity:0}100%{opacity:1}}
@keyframes kl-p2{0%,20%{opacity:0}24%,56%{opacity:1}62%,100%{opacity:0}}
@keyframes kl-p3{0%,46%{opacity:0}50%,80%{opacity:1}86%,100%{opacity:0}}
@keyframes kl-p4{0%,72%{opacity:0}76%,92%{opacity:1}98%,100%{opacity:0}}
@keyframes kl-drift{from{transform:translateY(1.2px)}to{transform:translateY(-1.2px)}}
@keyframes kl-type{0%{clip-path:inset(0 100% 0 0)}14%,100%{clip-path:inset(0 0 0 0)}}
@keyframes kl-draw{0%,22%{stroke-dashoffset:1}44%,100%{stroke-dashoffset:0}}
@keyframes kl-block{0%,48%{opacity:0;transform:scale(.55)}58%,100%{opacity:1;transform:none}}
@keyframes kl-bar{0%,74%{transform:scaleY(0)}86%,100%{transform:scaleY(1)}}
@keyframes kl-chart{0%,76%{stroke-dashoffset:1}90%,100%{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){
  .kl-root *{animation:none!important}
  .kl-g1,.kl-g4{opacity:0}
  .kl-g2,.kl-g3{opacity:1}
  .kl-draw{stroke-dashoffset:0}
}
`;

function lineAlong(x1: number, y1: number, x2: number, y2: number, offset: number, nx: number, ny: number) {
  return `M${x1 + nx * offset} ${y1 + ny * offset} L${x2 + nx * offset} ${y2 + ny * offset}`;
}

export function KLoop({ className }: { className?: string }) {
  // Normalen voor de evenwijdige lijnen langs arm en been.
  const armLen = Math.hypot(28, 30);
  const legLen = Math.hypot(38, 43);
  return (
    <svg
      aria-hidden
      viewBox="0 0 84 80"
      preserveAspectRatio="none"
      className={`kl-root ${className ?? ""}`}
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <style>{css}</style>
      <defs>
        <radialGradient id="kl-glow" cx="30%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#16203f" />
          <stop offset="100%" stopColor="#0B0C10" />
        </radialGradient>
        <filter id="kl-bloom" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="84" height="80" fill="url(#kl-glow)" />

      {/* 1. Code: punten en het pad van de K als tekst */}
      <g className="kl-g1" filter="url(#kl-bloom)">
        {PARTICLES.map(([x, y, r], i) => (
          <circle
            key={`${x}-${y}`}
            className="kl-dot"
            cx={x}
            cy={y}
            r={r}
            fill="#7D8CFF"
            style={{ animationDelay: `${-(i % 7) * 0.55}s` }}
          />
        ))}
        <g fontFamily="var(--font-kv-mono), ui-monospace, monospace" fontSize="2.4" fill="#7D8CFF">
          {CODE_LINES.map((line, i) => (
            <text key={line} x="2" y={46 + i * 4.2} className="kl-type" style={{ animationDelay: `${i * 0.12}s` }}>
              {line}
            </text>
          ))}
        </g>
      </g>

      {/* 2. Lijnen: het raster legt de geometrie van de K bloot */}
      <g className="kl-g2" fill="none" stroke="#7D8CFF" strokeWidth="0.22" filter="url(#kl-bloom)">
        {STEM_LINES.map((x, i) => (
          <path key={`s${x}`} className="kl-draw" pathLength={1} d={`M${x} 0 V80`} style={{ animationDelay: `${i * 0.06}s` }} />
        ))}
        {ARM_OFFSETS.map((o, i) => (
          <path
            key={`a${o}`}
            className="kl-draw"
            pathLength={1}
            d={lineAlong(14, 41, 58, -6, o, 30 / armLen, 28 / armLen)}
            style={{ animationDelay: `${0.2 + i * 0.06}s` }}
          />
        ))}
        {LEG_OFFSETS.map((o, i) => (
          <path
            key={`l${o}`}
            className="kl-draw"
            pathLength={1}
            d={lineAlong(26, 36, 90, 88, o, 43 / legLen, -38 / legLen)}
            style={{ animationDelay: `${0.4 + i * 0.06}s` }}
          />
        ))}
        <g fill="#7D8CFF" stroke="none">
          {K_POINTS.map(([x, y]) => (
            <circle key={`p${x}-${y}`} cx={x} cy={y} r="0.9" />
          ))}
        </g>
      </g>

      {/* 3. Vorm: blokken als lay-out van merk en pagina */}
      <g className="kl-g3">
        {STEM_BLOCKS.map((b, i) => (
          <rect
            key={`sb${i}`}
            className="kl-block"
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            fill={toneFill[b.tone]}
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
        {ARM_BLOCKS.map((b, i) => (
          <g key={`ab${i}`} transform={`translate(${b.cx} ${b.cy}) rotate(-47)`}>
            <rect
              className="kl-block"
              x={-b.w / 2}
              y={-b.h / 2}
              width={b.w}
              height={b.h}
              fill={toneFill[b.tone]}
              style={{ animationDelay: `${0.5 + i * 0.1}s` }}
            />
          </g>
        ))}
        {LEG_BLOCKS.map((b, i) => (
          <g key={`lb${i}`} transform={`translate(${b.cx} ${b.cy}) rotate(49.2)`}>
            <rect
              className="kl-block"
              x={-b.w / 2}
              y={-b.h / 2}
              width={b.w}
              height={b.h}
              fill={toneFill[b.tone]}
              style={{ animationDelay: `${0.8 + i * 0.1}s` }}
            />
          </g>
        ))}
      </g>

      {/* 4. Geheel: grafiek in de stam, stijgende lijn langs het been */}
      <g className="kl-g4">
        <rect x="1" y="44" width="22" height="34" fill="#7D8CFF" opacity="0.05" />
        {BARS.map((h, i) => (
          <rect
            key={`bar${i}`}
            className="kl-bar"
            x={2.2 + i * 3}
            y={77 - h}
            width="1.8"
            height={h}
            fill={i === BARS.length - 1 ? "#1C38F9" : "#7D8CFF"}
            style={{ animationDelay: `${i * 0.07}s` }}
          />
        ))}
        <path
          className="kl-chart"
          pathLength={1}
          d={LEG_CHART}
          fill="none"
          stroke="#7D8CFF"
          strokeWidth="0.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#kl-bloom)"
        />
        <circle cx="78" cy="79" r="1.1" fill="#F3F1EC" filter="url(#kl-bloom)" />
      </g>
    </svg>
  );
}
