import type { Metadata } from "next";
import { fictionalPreviewRows } from "@/components/acquisition/scout-v3-panel";
import { fictionalFollowUp } from "@/lib/acquisition/scout-v3/examples";

export const metadata: Metadata = {
  title: "Scout V3 previews",
  robots: { index: false, follow: false },
};

export default function ScoutV3PreviewPage() {
  const rows = fictionalPreviewRows();
  const follow = fictionalFollowUp();
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Niet verzendbaar</p>
        <h1 className="text-3xl font-semibold text-ink">Scout V3, twaalf voorbeeldmails</h1>
        <p className="max-w-2xl text-sm leading-6 text-ink/70">
          Fictieve demonstraties. Geen echte prospectfeiten, geen opt-in en geen live verzending. De afzender in deze voorbeelden is niet de juridische identiteit.
        </p>
      </header>
      <div className="grid gap-4">
        {rows.map((row, index) => (
          <article key={row.angle} className="rounded-2xl border border-ink/10 bg-white p-5">
            <h2 className="text-lg font-semibold text-ink">
              {index + 1}. {row.angle} — {row.offer}
            </h2>
            {row.mail.ok ? (
              <>
                <p className="mt-3 text-sm font-semibold text-ink">{row.mail.subject}</p>
                <pre className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink">{row.mail.body}</pre>
              </>
            ) : (
              <p role="alert">{row.mail.issues.join(", ")}</p>
            )}
          </article>
        ))}
        <article className="rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="text-lg font-semibold text-ink">13. Opvolging — plan</h2>
          <p className="mt-3 text-sm font-semibold text-ink">{follow.subject}</p>
          <pre className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink">{follow.body}</pre>
        </article>
      </div>
    </div>
  );
}
