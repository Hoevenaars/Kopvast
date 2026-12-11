import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { K_PATH } from "@/components/kv/k-shape";
import { site } from "@/lib/site";

/**
 * Deelafbeelding (Open Graph) in huisstijl v2. Wordt per pagina bij de build gegenereerd.
 * Gebruik vanuit een `opengraph-image.tsx` in de map van de pagina.
 */
const fontDir = join(process.cwd(), "src/fonts/kopvast");

export async function renderOgImage({ title, label }: { title: string; label: string }) {
  const [black, medium] = await Promise.all([
    readFile(join(fontDir, "inter-tight-latin-900-normal.woff")),
    readFile(join(fontDir, "inter-tight-latin-500-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F3F1EC", fontFamily: "Inter Tight" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 56px 56px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <span style={{ fontSize: 34, fontWeight: 900, letterSpacing: -0.5, color: "#0B0B0C" }}>KOPVAST</span>
            <span style={{ fontSize: 22, fontWeight: 500, color: "#55565D" }}>{label}</span>
          </div>
          <div style={{ display: "flex", fontSize: title.length > 40 ? 64 : 78, fontWeight: 900, lineHeight: 0.95, letterSpacing: -2.4, color: "#0B0B0C" }}>
            {title}
          </div>
          <div style={{ display: "flex", borderTop: "3px solid #0B0B0C", paddingTop: 18, fontSize: 24, fontWeight: 500, color: "#0B0B0C" }}>
            {site.brand.merkregel} · {site.regionLabel}
          </div>
        </div>
        <div style={{ width: 420, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1C38F9" }}>
          <svg width="300" height="286" viewBox="0 0 84 80">
            <path d={K_PATH} fill="#F3F1EC" />
          </svg>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Inter Tight", data: black, weight: 900, style: "normal" },
        { name: "Inter Tight", data: medium, weight: 500, style: "normal" },
      ],
    }
  );
}
