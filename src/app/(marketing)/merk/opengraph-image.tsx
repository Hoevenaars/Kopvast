import { renderOgImage } from "@/lib/og-image";

export const alt = "Kopvast: Een merk dat overal staat.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: "Een merk dat overal staat.", label: "Merk" });
}
