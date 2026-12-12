import { createHmac } from "node:crypto";

export type VerifiedReply = {
  id: string;
  sender: string;
  originalId: string;
  text: string;
};

export function signReply(event: VerifiedReply, secret: string, time = Math.floor(Date.now() / 1000)) {
  if (!secret || secret.length < 32) throw new Error("SCOUT_REPLY_SECRET ontbreekt");
  const body = JSON.stringify({ id: event.id, sender: event.sender, originalId: event.originalId, text: event.text });
  const signature = createHmac("sha256", secret).update(`${time}.${body}`).digest("hex");
  return {
    body,
    headers: {
      "content-type": "application/json",
      "x-scout-time": String(time),
      "x-scout-signature": signature,
    },
  };
}

export async function forwardVerifiedReply(event: VerifiedReply, env: NodeJS.ProcessEnv = process.env) {
  const target = new URL(env.SCOUT_REPLY_ENDPOINT ?? "");
  if (target.protocol !== "https:" || target.pathname !== "/api/scout/replies") throw new Error("Controleer SCOUT_REPLY_ENDPOINT");
  const signed = signReply(event, env.SCOUT_REPLY_SECRET ?? "");
  const response = await fetch(target, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    body: signed.body,
    headers: signed.headers,
  });
  if (!response.ok) throw new Error(`Reactie niet verwerkt. Controleer wachtrij en match. HTTP ${response.status}`);
  return response.json();
}
