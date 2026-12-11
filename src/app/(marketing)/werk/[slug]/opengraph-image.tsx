import { renderOgImage } from "@/lib/og-image";
import { practiceCase } from "@/lib/site";

export const alt = "Praktijkcase van Kopvast";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = practiceCase(slug);
  return renderOgImage({
    title: item?.title ?? "Werk",
    label: item?.name ?? "Werk",
  });
}
