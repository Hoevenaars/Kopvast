import { headers } from "next/headers";
import { refreshClient } from "@/lib/refresh";
import { evaluatePublicRate, publicRateMode, publicRequestIp, type PublicRateSurface } from "./public-rate-limit-core";

export async function guardPublicRequest(surface: PublicRateSurface, requestHeaders?: Headers) {
  const mode = publicRateMode(process.env.KOPVAST_PUBLIC_RATE_MODE);
  // Off keeps all existing behavior unchanged until the migration is verified.
  if (mode === "off") return { ok: true } as const;
  const environment = process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "development";
  let ip: string | null = null;
  try { ip = publicRequestIp(requestHeaders ?? await headers()); } catch { /* fail safely */ }
  return evaluatePublicRate({
    mode,
    ip,
    surface,
    environment,
    secret: process.env.WEBSITE_REFRESH_SERVICE_ROLE_KEY,
    rpc: async (key, action, max, seconds) => {
      const db = refreshClient();
      if (!db) return { data: null, error: "unavailable" };
      return db.rpc("kopvast_public_rate_take", { p_key: key, p_surface: action, p_max: max, p_seconds: seconds });
    },
    observe: (event) => console.warn("[kopvast-public-rate]", { surface, mode, event }),
  });
}
