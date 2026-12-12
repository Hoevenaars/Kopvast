import Link from "next/link";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { refreshClient } from "@/lib/refresh";
import { workspaceRoutes } from "@/lib/product";
import { angles, matchingAngle } from "@/lib/acquisition/angles";
import {
  isSuppressedAddress,
  nextDraft,
  pickSendableContact,
  rank,
  report,
  references,
  type ResultRow,
  type SendContact,
} from "@/lib/acquisition/strategy";

const money = (n: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n / 100);
const allowed = ["CONSENTED", "EXISTING_CUSTOMER", "OTHER_VALID_BASIS"];

async function recordDeal(data: FormData) {
  "use server";
  if (!(await requireSession("admin"))) throw new Error("Geen toegang");
  const db = refreshClient();
  const id = String(data.get("id"));
  const amount = Number(data.get("amount"));
  const chance = Number(data.get("chance"));
  const stage = String(data.get("stage"));
  if (!db || !Number.isFinite(amount) || amount < 0 || amount > 1e8 || !Number.isInteger(chance) || chance < 0 || chance > 100 || !["open", "won", "lost"].includes(stage)) throw new Error("Controleer de invoer");
  const check = await db.from("email_messages").select("id").eq("prospect_id", id).eq("kind", "acquisition_outreach").eq("email_mode", "LIVE").not("sent_at", "is", null).limit(1);
  if (!check.data?.length) throw new Error("Geen acquisitie gevonden");
  const result = await db.from("scout_v2_deals").upsert({ prospect_key: id, stage, amount_cents: Math.round(amount * 100), probability: chance });
  if (result.error) throw new Error("Kon de opdracht niet bewaren");
  revalidatePath(workspaceRoutes.adminAcquisition);
}

function contactList(value: unknown): SendContact[] {
  if (Array.isArray(value)) return value as SendContact[];
  if (value && typeof value === "object") return [value as SendContact];
  return [];
}

export async function ScoutBoard() {
  const db = refreshClient();
  if (!db || !(await requireSession("admin"))) return null;
  const [leads, mails, replies, deals, suppressions, unmatched] = await Promise.all([
    db.from("prospects").select("id,company_name,domain,opportunity_score,product_fit,legal_note,response_status,contact_status,do_not_contact,auto_outreach_blocked,outreach_paused,status,last_contacted_at,auto_follow_up_sent_at,notes,prospect_contacts(email,contact_status,do_not_contact,legal_note,consent_source,email_verification_status)").eq("is_archived", false).order("created_at", { ascending: false }).limit(500),
    db.from("email_messages").select("prospect_id,body_text,status,email_mode,sent_at").eq("kind", "acquisition_outreach").order("created_at", { ascending: false }).limit(1000),
    db.from("scout_v2_replies").select("prospect_key,action").order("created_at", { ascending: false }).limit(1000),
    db.from("scout_v2_deals").select("*").limit(1000),
    db.from("suppression_entries").select("email,domain").limit(5000),
    db.from("scout_v2_unmatched").select("event_id,action").limit(200),
  ]);
  if (!leads.data || !mails.data || !replies.data || !deals.data || !suppressions.data || !unmatched.data) {
    return <p>Scout V2 kan de gegevens niet laden. Controleer de migratie en de databaseverbinding.</p>;
  }
  if (suppressions.data.length >= 5000) {
    return <p>De blokkadelijst is te groot voor deze selectie. Er is niets klaargezet om te versturen.</p>;
  }
  const results: ResultRow[] = [];
  const rows = leads.data.map((p) => {
    const messages = mails.data.filter((m) => m.prospect_id === p.id);
    const sent = messages.find((m) => m.sent_at && m.email_mode === "LIVE");
    const mail = sent ?? messages.find((m) => m.status === "draft");
    const body = String(mail?.body_text ?? "");
    const angle = matchingAngle(body);
    const contacts = contactList(p.prospect_contacts);
    const contact = pickSendableContact(contacts);
    const email = String(contact?.email ?? "");
    const reply = replies.data.find((r) => r.prospect_key === String(p.id));
    const deal = deals.data.find((d) => d.prospect_key === String(p.id));
    const suppressed = email ? isSuppressedAddress(email, String(p.domain ?? ""), suppressions.data) : false;
    const action = p.do_not_contact || ["NOT_INTERESTED", "UNSUBSCRIBED"].includes(p.response_status) ? "stop" : reply?.action ?? (p.response_status === "POSITIVE" ? "proposal" : p.response_status === "QUESTION" ? "example" : p.auto_follow_up_sent_at ? "parked" : "");
    if (sent) {
      const parts = body.replace(/^KOPVAST\s*/i, "").split(/\n{2,}/);
      const ref = Object.values(references).find((name) => name && body.includes(name));
      results.push({
        angle: angle ? angles[angle].label : "Overig",
        opening: angle && body.includes(angles[angle].opening) ? angles[angle].opening : "Eigen opening · " + (parts[1] ?? "").slice(0, 65),
        reference: ref ?? "Geen",
        positive: ["POSITIVE", "MEETING"].includes(p.response_status),
        meeting: p.response_status === "MEETING",
        stage: deal?.stage ?? "",
        amount: Number(deal?.amount_cents ?? 0),
        chance: Number(deal?.probability ?? 0),
      });
    }
    return {
      id: String(p.id),
      company: String(p.company_name ?? p.domain ?? ""),
      domain: String(p.domain ?? ""),
      email,
      score: p.opportunity_score,
      angle,
      blocked: Boolean(p.do_not_contact || p.auto_outreach_blocked || p.outreach_paused || suppressed || reply || ["CLOSED", "REJECTED", "CONVERTED", "ARCHIVED"].includes(p.status) || (p.response_status && p.response_status !== "NO_RESPONSE")),
      basis: Boolean(allowed.includes(p.contact_status) && contact && allowed.includes(contact.contact_status ?? "") && (contact.legal_note || contact.consent_source || p.legal_note)),
      strong: /#geenfit\b/i.test(p.notes ?? ""),
      fit: p.product_fit,
      contacted: Boolean(sent || p.last_contacted_at),
      sent,
      action,
      deal,
    };
  });
  const picks = rank(rows);
  return (
    <section className="space-y-4 border-y-2 border-ink py-5">
      <h2 className="text-xl font-bold">Vandaag beoordelen · {picks.length} van 10</h2>
      <p className="text-sm">De laatste 500 actieve prospects en 1.000 eerste mails. Controleer bron en contactgrond per bedrijf. Een tip is geen verzendtoestemming. Live-verzending en automatische opvolging staan uit.</p>
      {unmatched.data.length ? (
        <p className="text-sm">Ongekoppelde reacties: {unmatched.data.length}. Verwerk een afmelding handmatig. Er gaat geen automatische opvolging uit.</p>
      ) : null}
      {picks.map((p) => (
        <Link className="block border-b py-2" key={p.id} href={workspaceRoutes.adminAcquisition + "/" + p.id}>
          <strong>{p.company}</strong> · {p.angle && angles[p.angle].label} · {p.score ?? "geen scan"}
          <br />
          {p.angle && angles[p.angle].question}
        </Link>
      ))}
      <details>
        <summary>Reacties en opdrachtwaarde · {results.length} benaderde bedrijven</summary>
        <p className="py-2 text-sm">Conversie telt de huidige status, niet een historische funnel. De opdrachtwaarde is het bedrag excl. btw dat je zelf invult. Gewogen open waarde is dat bedrag maal de kans die je zelf invult. Alleen een gewonnen opdracht telt volledig. Testmails tellen niet mee.</p>
        {rows.filter((p) => p.sent).map((p) => (
          <details className="py-2" key={p.id}>
            <summary>{p.company} · {({ proposal: "Voorstel klaarzetten", example: "Voorbeeld tonen", review: "Controleer antwoord", stop: "Gestopt", decline: "Afgewezen", parked: "Geparkeerd na opvolging" } as Record<string, string>)[String(p.action)] ?? "Verzonden"}</summary>
            <p className="whitespace-pre-line py-2">{nextDraft(String(p.action), p.angle)}</p>
            <Link href={workspaceRoutes.adminAcquisition + "/" + p.id}>Open dossier</Link>
            <form action={recordDeal} className="flex flex-wrap gap-3 py-3">
              <input type="hidden" name="id" value={p.id} />
              <label>Excl. btw € <input required name="amount" type="number" step="0.01" min="0" defaultValue={p.deal ? p.deal.amount_cents / 100 : ""} /></label>
              <label>Kans % <input required name="chance" type="number" min="0" max="100" defaultValue={p.deal?.probability ?? ""} /></label>
              <select name="stage" aria-label="Opdrachtstatus" defaultValue={p.deal?.stage ?? "open"}><option value="open">Open</option><option value="won">Gewonnen</option><option value="lost">Verloren</option></select>
              <button className="underline">Bewaar</button>
            </form>
          </details>
        ))}
      </details>
      {(["angle", "opening", "reference"] as const).map((dim) => (
        <details key={dim}>
          <summary>Resultaat per {{ angle: "doelgroep", opening: "openingszin", reference: "referentie" }[dim]}</summary>
          {report(results, dim).map(([label, g]) => (
            <p className="border-b py-3 text-sm" key={label}>
              <strong>{label}</strong>
              <br />
              {g.sent} benaderd · {g.positive} positief incl. {g.meetings} gesprekken · {g.won} gewonnen · {g.won ? (g.sent / g.won).toFixed(1) : "—"} per opdracht
              <br />
              Gewogen open {money(g.pipeline)} · Gewonnen {money(g.revenue)}
            </p>
          ))}
        </details>
      ))}
    </section>
  );
}
