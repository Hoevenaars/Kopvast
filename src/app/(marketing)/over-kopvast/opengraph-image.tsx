import { renderOgImage } from "@/lib/og-image";

export const alt = "Kopvast: Je praat met wie het bouwt.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: "Je praat met wie het bouwt.", label: "Over Kopvast" });
}
