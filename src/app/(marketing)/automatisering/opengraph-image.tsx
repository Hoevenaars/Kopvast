import { renderOgImage } from "@/lib/og-image";

export const alt = "Kopvast: Werk dat zichzelf doet.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: "Werk dat zichzelf doet.", label: "De techniek erachter" });
}
