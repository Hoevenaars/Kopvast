import { createHmac, timingSafeEqual } from "node:crypto";

type TokenPayload = { e: string; exp: number };

function b64url(value: Buffer | string) {
  return Buffer.from(value).toString("base64url");
}

export function signUnsubscribe(email: string, secret: string, now = Date.now(), ttlMs = 400 * 86400000) {
  const payload: TokenPayload = { e: email.trim().toLowerCase(), exp: now + ttlMs };
  const body = b64url(JSON.stringify(payload));
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function readUnsubscribe(token: string, secret: string, now = Date.now()): { ok: true; email: string } | { ok: false } {
  if (secret.length < 32) return { ok: false };
  const [body, sig] = token.split(".");
  if (!body || !sig || token.split(".").length !== 2) return { ok: false };
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false };
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<TokenPayload>;
    if (!payload.e || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.e) || !payload.exp || payload.exp < now) return { ok: false };
    if (payload.e.includes("?") || payload.e.includes("&")) return { ok: false };
    return { ok: true, email: payload.e };
  } catch {
    return { ok: false };
  }
}

export function unsubscribeDecision(input: { method: string; tokenOk: boolean; already: boolean }) {
  if (input.method !== "POST") return { unsubscribe: false, status: 200 as const };
  if (!input.tokenOk) return { unsubscribe: false, status: 400 as const };
  return { unsubscribe: true, status: 200 as const, idempotent: input.already };
}

export function unsubscribeUrl(origin: string, token: string) {
  const base = origin.replace(/\/$/, "");
  if (!base.startsWith("https://") || base.includes("?")) return null;
  return `${base}/afmelden/${token}`;
}

export function oneClickHeaders(url: string) {
  return {
    "List-Unsubscribe": `<${url}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}
