import { readUnsubscribe, unsubscribeDecision } from "@/lib/acquisition/scout-v3/unsubscribe";
import { refreshClient } from "@/lib/refresh";
import { addSuppression } from "@/lib/suppression";

export const runtime = "nodejs";

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font:16px sans-serif;max-width:36rem;margin:2rem auto;padding:0 1rem"><h1>${title}</h1>${body}</body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!token || token.includes("..") || token.includes("/")) return page("Afmelden", "<p>Deze link is ongeldig.</p>", 400);
  return page(
    "Afmelden",
    `<p>Deze pagina meldt je niet af door hem alleen te openen.</p><form method="post"><button type="submit">Geen verdere mails</button></form>`,
  );
}

export async function HEAD() {
  return new Response(null, { status: 200, headers: { "cache-control": "no-store" } });
}

export async function POST(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const secret = process.env.SCOUT_V3_UNSUBSCRIBE_SECRET ?? "";
  const parsed = readUnsubscribe(token, secret);
  const decision = unsubscribeDecision({ method: "POST", tokenOk: parsed.ok, already: false });
  if (!decision.unsubscribe || !parsed.ok) return new Response("Ongeldige afmelding", { status: decision.status });
  const db = refreshClient();
  if (!db) return new Response("Afmelding is nu niet beschikbaar", { status: 503 });
  const email = parsed.email;
  const { data: existing } = await db.from("suppression_entries").select("id").ilike("email", email).maybeSingle();
  const { data: contacts } = await db.from("prospect_contacts").select("prospect_id").ilike("email", email);
  await addSuppression(db, { email, reason: "UNSUBSCRIBED", source: "scout_v3" });
  await db.from("scout_v3_optins").update({ revoked_at: new Date().toISOString() }).eq("address", email).is("revoked_at", null);
  await db.from("prospect_contacts").update({ do_not_contact: true, contact_status: "DO_NOT_CONTACT" }).ilike("email", email);
  const ids = [...new Set((contacts ?? []).map((row) => String(row.prospect_id ?? "")).filter(Boolean))];
  if (ids.length) {
    await db
      .from("prospects")
      .update({
        do_not_contact: true,
        contact_status: "DO_NOT_CONTACT",
        outreach_paused: true,
        auto_outreach_blocked: true,
        response_status: "UNSUBSCRIBED",
      })
      .in("id", ids);
  }
  const again = unsubscribeDecision({ method: "POST", tokenOk: true, already: Boolean(existing) });
  return page("Afgemeld", `<p>${again.idempotent ? "Je stond al afgemeld." : "Je ontvangt geen acquisitiemail meer van Kopvast."}</p>`);
}
