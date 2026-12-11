import localFont from "next/font/local";

/**
 * Lettertypes voor huisstijl v2. Zelf gehost (geen verzoek naar Google bij bezoekers of bij de build).
 * Alleen laden in layouts die de nieuwe huisstijl gebruiken; Scout en Admin laden ze niet.
 */
export const kvInterTight = localFont({
  variable: "--font-kv-inter-tight",
  display: "swap",
  src: [
    { path: "../fonts/kopvast/inter-tight-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/kopvast/inter-tight-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/kopvast/inter-tight-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/kopvast/inter-tight-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/kopvast/inter-tight-latin-800-normal.woff2", weight: "800", style: "normal" },
    { path: "../fonts/kopvast/inter-tight-latin-900-normal.woff2", weight: "900", style: "normal" },
  ],
});

export const kvGeistMono = localFont({
  variable: "--font-kv-geist-mono",
  display: "swap",
  src: [
    { path: "../fonts/kopvast/geist-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/kopvast/geist-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
});

export const kvFontClasses = `${kvInterTight.variable} ${kvGeistMono.variable}`;
