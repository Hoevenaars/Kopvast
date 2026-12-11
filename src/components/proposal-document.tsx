import { products } from "@/lib/site";
import { termsSections } from "@/lib/terms";

export type ProposalDocumentSnapshot = {
  number: string;
  version: number;
  title: string;
  intro: string;
  aanleiding: string;
  scopeSummary: string;
  planning: string;
  validity: string;
  terms: string;
  organization: string;
  recipientName: string;
  lines: Array<{
    id: string;
    kind: string;
    title: string;
    description: string;
    quantity: number;
    unitPriceCents: number;
    amountCents: number;
  }>;
  totals: {
    subtotalCents: number;
    vatCents: number;
    totalCents: number;
    recurringMonthlyCents: number;
    recurringVatCents: number;
    vatRate: number;
  };
};

function euro(cents: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);
}

export function ProposalDocument({
  snapshot,
  banner,
}: {
  snapshot: ProposalDocumentSnapshot;
  banner?: string | null;
}) {
  const scope = snapshot.lines.filter((line) => line.kind === "scope");
  const recurring = snapshot.lines.filter((line) => line.kind === "recurring");
  const sections = termsSections();

  return (
    <article className="space-y-10">
      {banner ? (
        <p className="border-2 border-kv-kobalt bg-kv-vlak px-4 py-3 text-sm text-kv-inkt">{banner}</p>
      ) : null}
      <header className="space-y-3">
        <p className="text-xs tracking-[0.22em] text-kv-zacht uppercase">Kopvast</p>
        <h1 className="font-extrabold tracking-[-0.02em] text-4xl leading-[1.12] text-kv-inkt md:text-5xl">{snapshot.title}</h1>
        <p className="text-sm text-kv-zacht">
          {snapshot.number} · v{snapshot.version} · {snapshot.organization}
        </p>
      </header>

      {snapshot.intro ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Intro</h2>
          <p className="whitespace-pre-wrap text-base leading-7 text-kv-inkt">{snapshot.intro}</p>
        </section>
      ) : null}

      {snapshot.aanleiding ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Aanleiding</h2>
          <p className="whitespace-pre-wrap text-base leading-7 text-kv-zacht">{snapshot.aanleiding}</p>
        </section>
      ) : null}

      {snapshot.scopeSummary ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Wat maken we</h2>
          <p className="whitespace-pre-wrap text-base leading-7 text-kv-inkt">{snapshot.scopeSummary}</p>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Scope</h2>
        <ul className="divide-y divide-kv-lijn border border-kv-lijn bg-white">
          {scope.map((line) => (
            <li key={line.id} className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_auto]">
              <div>
                <p className="text-sm font-medium text-kv-inkt">{line.title}</p>
                {line.description ? <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-kv-zacht">{line.description}</p> : null}
                <p className="mt-1 text-xs text-kv-zacht">
                  {line.quantity} × {euro(line.unitPriceCents)}
                </p>
              </div>
              <p className="text-sm font-medium text-kv-inkt">{euro(line.amountCents)}</p>
            </li>
          ))}
        </ul>
      </section>

      {snapshot.planning ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Planning</h2>
          <p className="whitespace-pre-wrap text-base leading-7 text-kv-zacht">{snapshot.planning}</p>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Investering</h2>
        <div className="border border-kv-lijn bg-white px-5 py-4 text-sm">
          <Row label="Subtotaal excl. btw" value={euro(snapshot.totals.subtotalCents)} />
          <Row label={`Btw ${Math.round(snapshot.totals.vatRate * 100)}%`} value={euro(snapshot.totals.vatCents)} />
          <Row label="Totaal incl. btw" value={euro(snapshot.totals.totalCents)} strong />
        </div>
      </section>

      {recurring.length ? (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Beheer</h2>
          <ul className="divide-y divide-kv-lijn border border-kv-lijn bg-white">
            {recurring.map((line) => (
              <li key={line.id} className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-sm font-medium text-kv-inkt">{line.title}</p>
                  {line.description ? <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-kv-zacht">{line.description}</p> : null}
                </div>
                <p className="text-sm font-medium text-kv-inkt">{euro(line.amountCents)} / maand excl. btw</p>
              </li>
            ))}
          </ul>
          <p className="text-sm text-kv-zacht">
            Maandelijks {euro(snapshot.totals.recurringMonthlyCents)} excl. btw, {euro(snapshot.totals.recurringVatCents)}{" "}
            btw. {products.beheer.name} start na livegang.
          </p>
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold tracking-[0.14em] text-kv-zacht uppercase">Voorwaarden en geldigheid</h2>
        {snapshot.validity ? <p className="text-base leading-7 text-kv-inkt">{snapshot.validity}</p> : null}
        <div className="space-y-4 border border-kv-lijn bg-[#f7f4ec] p-5 text-sm leading-6 text-kv-zacht">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="font-medium text-kv-inkt">{section.title}</p>
              <p className="mt-1">{section.body}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-kv-lijn py-2 last:border-0">
      <span className={strong ? "font-medium text-kv-inkt" : "text-kv-zacht"}>{label}</span>
      <span className={strong ? "font-medium text-kv-inkt" : "text-kv-inkt"}>{value}</span>
    </div>
  );
}
