"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { runScan } from "@/app/(marketing)/websitecheck/actions";
import { KvButtonLink } from "@/components/kv/button";
import { cta, routes } from "@/lib/site";

const fieldClass =
  "h-[60px] w-full min-w-0 border-2 border-kv-inkt bg-kv-papier px-5 text-lg text-kv-inkt outline-none placeholder:text-kv-zacht";
const buttonClass =
  "inline-flex h-[60px] shrink-0 items-center justify-center gap-2.5 bg-kv-kobalt px-7 text-lg font-semibold text-kv-papier transition-colors hover:bg-[#1630d6] disabled:opacity-60";

export function ScanForm({ compact = false }: { compact?: boolean; look?: "classic" | "kv" }) {
  const [result, action, pending] = useActionState(runScan, null);

  return (
    <div className={compact ? "w-full" : "mx-auto w-full max-w-3xl"}>
      <form action={action} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="website-url">
          Websiteadres
        </label>
        <input
          id="website-url"
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          required
          placeholder="jouwbedrijf.nl"
          className={fieldClass}
          defaultValue={result && "url" in result ? result.url.replace(/^https?:\/\//, "") : ""}
        />
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? <LoaderCircle className="animate-spin" /> : null}
          {pending ? "Even kijken" : "Laat je site keuren"}
          {pending ? null : <ArrowRight aria-hidden className="size-5" />}
        </button>
      </form>
      <p className="mt-3 text-[0.9375rem] text-kv-zacht">
        We kijken alleen naar de openbare homepage. Geen oordeel over je bedrijf, geen automatische opvolgmail.
      </p>

      {result?.status === "rate_limited" || result?.status === "temporarily_unavailable" ? (
        <p role="alert" className="mt-8 border-2 border-kv-inkt bg-kv-vlak p-5 text-lg text-kv-inkt">{result.message}</p>
      ) : null}

      {result?.status === "invalid" || result?.status === "blocked" ? (
        <div role="alert" className="mt-8 border-2 border-kv-inkt bg-kv-vlak p-5">
          <p className="text-lg font-semibold text-kv-inkt">Dit adres kunnen we niet controleren</p>
          <p className="mt-2 text-lg leading-7 text-kv-zacht">{result.message}</p>
          <p className="mt-2 text-lg leading-7 text-kv-zacht">Controleer het adres, of stel je vraag zonder website.</p>
          <div className="mt-5">
            <KvButtonLink href={cta.discuss.href} variant="outline">
              Bespreek je vraag
            </KvButtonLink>
          </div>
        </div>
      ) : null}

      {result?.status === "unreachable" ? (
        <div role="status" className="mt-8 border-2 border-kv-inkt bg-kv-vlak p-5">
          <p className="text-lg font-semibold text-kv-inkt">Deze website is nu niet bereikbaar</p>
          <p className="mt-2 text-lg leading-7 text-kv-zacht">{result.message}</p>
          <div className="mt-5">
            <KvButtonLink href={cta.discuss.href} variant="outline">
              Bespreek je vraag
            </KvButtonLink>
          </div>
        </div>
      ) : null}

      {result?.status === "ok" ? (
        <div className="mt-10 space-y-8">
          <div>
            <p className="kv-label text-kv-zacht">Aandachtspunten voor {result.url.replace(/^https?:\/\//, "")}</p>
            <h2 className="kv-display mt-3 text-4xl">Maximaal drie concrete punten</h2>
            <p className="mt-4 text-lg leading-8 text-kv-zacht">
              We scheiden feiten van observaties. Ontbrekende gegevens vullen we niet aan.
            </p>
          </div>

          {result.findings.length === 0 ? (
            <div className="border-t-2 border-kv-inkt bg-kv-vlak p-6">
              <p className="text-lg font-semibold">De basis ziet er verzorgd uit</p>
              <p className="mt-2 text-lg leading-8 text-kv-zacht">
                We vonden geen van de standaard zwakke plekken op de homepage. Dat zegt nog niet alles over merksamenhang of de aanvraag. Daarvoor kijken we inhoudelijk verder.
              </p>
            </div>
          ) : (
            <ol className="space-y-4">
              {result.findings.map((finding, index) => (
                <li key={finding.id} className="border-t-2 border-kv-inkt bg-kv-vlak p-6">
                  <p className="kv-label text-kv-kobalt">
                    0{index + 1} · {finding.kind}
                  </p>
                  <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.02em]">{finding.title}</h3>
                  <p className="mt-2 text-lg leading-8 text-kv-zacht">{finding.detail}</p>
                  <p className="mt-3 text-base text-kv-zacht">{finding.evidence}</p>
                </li>
              ))}
            </ol>
          )}

          <div className="bg-kv-kobalt p-6 text-kv-papier md:p-8">
            <p className="kv-label text-kv-papier/80">Daarna</p>
            <h3 className="mt-2 text-3xl font-extrabold tracking-[-0.02em]">Wil je hier verder over praten?</h3>
            <p className="mt-3 max-w-xl text-lg leading-8">
              De check stopt bij deze aandachtspunten. Eerst een gesprek. Dan een voorstel met vaste scope en vaste prijs.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <KvButtonLink
                href={`${routes.contact}?dienst=website-vernieuwen&website=${encodeURIComponent(result.url)}&cta=websitecheck`}
                variant="inverse"
              >
                Bespreek deze punten
              </KvButtonLink>
              <KvButtonLink href={cta.discuss.href} variant="outline-inverse" arrow="none">
                {cta.discuss.label}
              </KvButtonLink>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
