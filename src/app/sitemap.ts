import type { MetadataRoute } from "next";
import { casePath, practiceCases, routes, site } from "@/lib/site";

/** Alleen publieke, indexeerbare pagina's. Privé-routes staan ook in robots.ts op disallow. */
const priorities: Partial<Record<string, number>> = {
  [routes.home]: 1,
  [routes.websites]: 0.9,
  [routes.merk]: 0.8,
  [routes.automatisering]: 0.8,
  [routes.werk]: 0.7,
  [routes.check]: 0.7,
  [routes.contact]: 0.7,
  [routes.werkwijze]: 0.6,
  [routes.over]: 0.6,
  [routes.maatwerk]: 0.5,
  [routes.privacy]: 0.2,
  [routes.cookies]: 0.2,
  [routes.voorwaarden]: 0.2,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const hidden = new Set<string>([routes.start, routes.aanvraag]);
  const lastModified = new Date();
  const pages = Object.values(routes)
    .filter((path) => !hidden.has(path))
    .map((path) => ({
      url: `${site.url}${path === "/" ? "" : path}`,
      lastModified,
      changeFrequency: path === "/" ? "weekly" as const : "monthly" as const,
      priority: priorities[path] ?? 0.5,
    }));
  const cases = practiceCases.map((item) => ({
    url: `${site.url}${casePath(item.slug)}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...pages, ...cases];
}
