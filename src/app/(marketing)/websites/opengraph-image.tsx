import { renderOgImage } from "@/lib/og-image";

export const alt = "Kopvast: Een complete website, met een vaste prijs.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: "Een complete website, met een vaste prijs.", label: "Website" });
}
