import type { Metadata } from "next";
import { PageIntro } from "@/components/workspace/page-frame";
import { listAanvragen } from "@/lib/aanvragen";
import { bronLabel } from "@/lib/aanvragen-model";
import { formatNlDateTime } from "@/lib/acquisition-constants";
import { measurementReport, type ReportLead } from "@/lib/attribution";
import { interestSubjects, summarizeRequests } from "@/lib/interest";
import { loadMeasurementEvents } from "@/lib/measurement";

export const metadata: Metadata = { title: "Analytics", robots: { index: false, follow: false } };

function subjectLabel(value: string) {
  return interestSubjects.find((item) => item.value === value)?.label ?? value;
}

export default async function AdminAnalyticsPage() {
  const { items, configured } = await listAanvragen();
  const summary = summarizeRequests(items);
  const events = await loadMeasurementEvents().catch(() => null);
  const leads: ReportLead[] = items.map((item) => ({
    id: item.id,
    createdAt: item.created_at,
    attribution: item.attribution,
    attributionCapture: item.attribution_capture,
    clickLinked: Boolean(item.acquisition_click_id),
    legacySource: typeof item.payload?.utm_source === "string" ? item.payload.utm_source : null,
    legacyMedium: typeof item.payload?.utm_medium === "string" ? item.payload.utm_medium : null,
    legacyCampaign: typeof item.payload?.utm_campaign === "string" ? item.payload.utm_campaign : null,
    manual: item.source === "MANUAL" || item.attribution_capture === "manual",
  }));
  const report = measurementReport({ events, leads, from: null, to: null });

  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        eyebrow="Analytics"
        title="Aanvragen"
        text="Toestemmingsvrije bezoekersmeting zonder cookies. Unieke bezoekers zijn een benadering, geen exacte personen. Conversie is aanvraag gedeeld door landingen."
      />
      {configured ? (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Bezoekers (benadering)", report.eventsAvailable ? report.visitorsApprox : "—"],
              ["Landingen", report.eventsAvailable ? report.sessions : "—"],
              ["Aanvragen", summary.total],
              ["Conversie bezoek → aanvraag", report.eventsAvailable ? report.funnel.conversion : "—"],
            ].map(([label, value]) => (
              <article key={label} className="rounded-2xl border border-ink/10 bg-white p-5">
                <p className="text-sm text-ink/45">{label}</p>
                <p className="mt-4 text-3xl font-semibold">{value}</p>
              </article>
            ))}
          </section>
          <section className="grid gap-3 sm:grid-cols-3">
            {[
              ["Aanvragen", summary.total],
              ["Met voorstel", summary.proposals],
              ["Voorstel geaccepteerd", summary.accepted],
            ].map(([label, value]) => (
              <article key={label} className="rounded-2xl border border-ink/10 bg-white p-5">
                <p className="text-sm text-ink/45">{label}</p>
                <p className="mt-4 text-3xl font-semibold">{value}</p>
              </article>
            ))}
          </section>
          <section className="rounded-2xl border border-ink/10 bg-white p-5">
            <h2 className="text-sm font-semibold">Funnel</h2>
            <p className="mt-2 text-sm text-ink/55">Landing → formulier gestart → aanvraag verzonden.</p>
            {report.eventsAvailable ? (
              <dl className="mt-4 grid gap-3 sm:grid-cols-3">
                <FunnelItem label="Landing" value={report.funnel.landings} />
                <FunnelItem label="Formulier gestart" value={report.funnel.formStarted} />
                <FunnelItem label="Aanvraag verzonden" value={report.funnel.submitted} />
              </dl>
            ) : (
              <p className="mt-4 text-sm text-ink/55">
                De meet-tabel is in deze omgeving nog niet beschikbaar. Pas de migratie toe om bezoekers en funnel te zien.
              </p>
            )}
          </section>
          <section className="grid gap-6 lg:grid-cols-2">
            <CountList title="Per dienst" rows={Object.entries(summary.bySubject)} labelFor={subjectLabel} />
            <CountList title="Per bron" rows={Object.entries(summary.bySource)} labelFor={bronLabel} />
          </section>
          <section className="grid gap-6 lg:grid-cols-2">
            <SourceTable title="First touch" rows={report.firstTouch} available={report.eventsAvailable} />
            <SourceTable title="Last touch" rows={report.lastTouch} available={report.eventsAvailable} />
          </section>
          <section className="rounded-2xl border border-ink/10 bg-white p-5">
            <h2 className="text-sm font-semibold">Attributiedekking</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <FunnelItem label="Gemeten" value={report.coverage.recorded} />
              <FunnelItem label="Niet beschikbaar" value={report.coverage.unavailable} />
              <FunnelItem label="Technisch mislukt" value={report.coverage.rejected} />
              <FunnelItem label="Handmatig" value={report.coverage.manual} />
              <FunnelItem label="Onbekend" value={report.coverage.unknown} />
              <div>
                <dt className="text-sm text-ink/45">Dekking</dt>
                <dd className="mt-1 text-2xl font-semibold">{report.coverage.coveragePct}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-ink/40">Peildatum {formatNlDateTime(new Date().toISOString())}. Paginaweergaven: {report.eventsAvailable ? report.pageViews : "—"}.</p>
          </section>
        </>
      ) : (
        <p className="max-w-xl text-sm leading-6 text-ink/60">
          De aanvraagadministratie is in deze omgeving niet gekoppeld. Er worden geen cijfers getoond.
        </p>
      )}
    </div>
  );
}

function FunnelItem({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-sm text-ink/45">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold">{value}</dd>
    </div>
  );
}

function CountList({
  title,
  rows,
  labelFor,
}: {
  title: string;
  rows: Array<[string, number]>;
  labelFor: (value: string) => string;
}) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white">
      <h2 className="border-b border-ink/8 px-5 py-4 text-sm font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="px-5 py-4 text-sm text-ink/45">Nog geen aanvragen.</p>
      ) : (
        <ul className="divide-y divide-ink/6">
          {rows.map(([key, count]) => (
            <li key={key} className="flex items-center justify-between px-5 py-3 text-sm">
              <span>{labelFor(key)}</span>
              <span className="font-semibold">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SourceTable({
  title,
  rows,
  available,
}: {
  title: string;
  rows: Array<{ source: string; medium: string; campaign: string; sessions: number; leads: number; conversion: string }>;
  available: boolean;
}) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white">
      <h2 className="border-b border-ink/8 px-5 py-4 text-sm font-semibold">{title}</h2>
      {!available ? (
        <p className="px-5 py-4 text-sm text-ink/45">Sessies zijn nog niet gemeten.</p>
      ) : rows.length === 0 ? (
        <p className="px-5 py-4 text-sm text-ink/45">Nog geen herkomst.</p>
      ) : (
        <ul className="divide-y divide-ink/6">
          {rows.map((row) => (
            <li key={`${row.source}-${row.medium}-${row.campaign}`} className="px-5 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span>
                  {row.source}
                  {row.campaign !== "—" ? ` · ${row.campaign}` : ""}
                </span>
                <span className="font-semibold">{row.conversion}</span>
              </div>
              <p className="mt-1 text-ink/45">
                {row.sessions} sessies · {row.leads} aanvragen · {row.medium}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
