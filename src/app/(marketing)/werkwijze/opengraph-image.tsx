import { renderOgImage } from "@/lib/og-image";

export const alt = "Kopvast: Van eerste gesprek tot livegang.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: "Van eerste gesprek tot livegang.", label: "Werkwijze" });
}
