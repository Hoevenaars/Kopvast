import { createHmac } from "node:crypto";
import { isIP } from "node:net";

export type PublicRateSurface = "aanvraag" | "scan";
export type PublicRateMode = "off" | "observe" | "enforce";
export type PublicRateDecision =
  | { ok: true }
  | { ok: false; status: 429 | 503; retryAfterSec: number; message: string };

export const PUBLIC_RATE_LIMITS = {
  aanvraag: { max: 10, seconds: 600 },
  scan: { max: 15, seconds: 600 },
} as const;

export function publicRateMode(value: string | undefined): PublicRateMode {
  return value === "observe" || value === "enforce" ? value : "off";
}

// On Vercel x-forwarded-for is platform-overwritten. Do not trust caller-supplied
// fallback headers. Missing/malformed addresses never share one global bucket.
export function publicRequestIp(headers: Pick<Headers, "get">): string | null {
  const raw = headers.get("x-forwarded-for")?.trim() ?? "";
  if (raw.includes(",") || !isIP(raw)) return null;
  if (raw.toLowerCase().startsWith("::ffff:") && isIP(raw.slice(7)) === 4) return raw.slice(7);
  return isIP(raw) === 6 ? new URL("http://[" + raw + "]").hostname.slice(1, -1) : raw;
}

export function publicRateKey(ip: string, surface: PublicRateSurface, secret: string, environment: string): string {
  return createHmac("sha256", secret).update("kopvast-public-rate:v1\0" + environment + "\0" + surface + "\0" + ip).digest("hex");
}

type RpcResult = { data: unknown; error: unknown };
type Input = {
  mode: PublicRateMode;
  ip: string | null;
  surface: PublicRateSurface;
  secret: string | undefined;
  environment: string;
  rpc: (key: string, surface: PublicRateSurface, max: number, seconds: number) => Promise<RpcResult>;
  observe: (event: "limited" | "unavailable") => void;
};

const unavailable = (): PublicRateDecision => ({ ok: false, status: 503, retryAfterSec: 60, message: "Tijdelijk niet beschikbaar. Probeer het over een minuut opnieuw." });

export async function evaluatePublicRate(input: Input): Promise<PublicRateDecision> {
  if (input.mode === "off") return { ok: true };
  const evaluate = async (): Promise<PublicRateDecision> => {
    if (!input.ip || !input.secret) return unavailable();
    const config = PUBLIC_RATE_LIMITS[input.surface];
    try {
      const result = await input.rpc(publicRateKey(input.ip, input.surface, input.secret, input.environment), input.surface, config.max, config.seconds);
      if (result.error || !result.data || typeof result.data !== "object") return unavailable();
      const data = result.data as { allowed?: unknown; retry_after?: unknown };
      if (data.allowed === true) return { ok: true };
      if (data.allowed !== false || typeof data.retry_after !== "number" || !Number.isFinite(data.retry_after) || data.retry_after < 1 || data.retry_after > config.seconds) return unavailable();
      const retryAfterSec = Math.ceil(data.retry_after);
      return { ok: false, status: 429, retryAfterSec, message: "Te veel verzoeken. Probeer het over " + retryAfterSec + " seconden opnieuw." };
    } catch { return unavailable(); }
  };
  const decision = await evaluate();
  if (!decision.ok) {
    input.observe(decision.status === 429 ? "limited" : "unavailable");
    if (input.mode === "observe") return { ok: true };
  }
  return decision;
}
