import type { Sender } from "./core";

export function senderFromEnv(env: Record<string, string | undefined> = process.env): Sender | null {
  const legalName = env.SCOUT_V3_LEGAL_NAME?.trim() ?? "";
  const replyAddress = env.SCOUT_V3_REPLY_TO?.trim() ?? "";
  const postalOrNumber = env.SCOUT_V3_CONTACT?.trim() ?? "";
  if (!legalName || !replyAddress || !postalOrNumber) return null;
  if (/[\r\n<>]/.test(legalName + replyAddress + postalOrNumber)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyAddress)) return null;
  return { verified: true, legalName, replyAddress, postalOrNumber };
}

export function liveConfig(env: Record<string, string | undefined> = process.env) {
  const sender = senderFromEnv(env);
  return {
    liveEnabled: env.SCOUT_V3_LIVE === "1",
    providerVerified: Boolean(env.RESEND_API_KEY && env.RESEND_FROM_EMAIL && sender),
    replyIngressHealthy: (env.SCOUT_REPLY_SECRET?.length ?? 0) >= 32 && Boolean(env.RESEND_WEBHOOK_SECRET),
    sender,
  };
}

export function testRecipients(env: Record<string, string | undefined> = process.env) {
  return (env.SCOUT_V3_TEST_ADDRESS || env.EMAIL_TEST_ADDRESS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item));
}

export function isWhitelistedTestRecipient(address: string, env: Record<string, string | undefined> = process.env) {
  return testRecipients(env).includes(address.trim().toLowerCase());
}
