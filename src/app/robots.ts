import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const privatePaths = [
  "/admin",
  "/klant",
  "/console",
  "/inloggen",
  "/voorstel",
  "/scout",
  "/domein",
  "/start",
  "/r",
  "/check",
  "/api",
  "/afmelden",
];

/**
 * AI-zoekmachines expliciet toestaan op de publieke site (GEO), zodat Kopvast in AI-antwoorden kan verschijnen.
 * Privé-onderdelen blijven voor iedereen dicht.
 */
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      { userAgent: aiCrawlers, allow: ["/", "/llms.txt"], disallow: privatePaths },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
