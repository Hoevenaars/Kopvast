import { renderOgImage } from "@/lib/og-image";

export const alt = "Kopvast: Je bedrijf is verder dan je website.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: "Je bedrijf is verder dan je website.", label: "Studio voor merk en code" });
}
