"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { runScan } from "@/app/(marketing)/websitecheck/actions";
import { ButtonLink } from "@/components/button-link";
import { buttonVariants } from "@/components/ui/button";
import { cta, routes } from "@/lib/site";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-12 w-full min-w-0 rounded-md border border-stone bg-ivory px-4 text-base text-ink outline-none placeholder:text-olive/70 focus-visible:border-copper focus-visible:ring-3 focus-visible:ring-copper/30";

const kvFieldClass =
  "h-[60px] w-full min-w-0 border-2 border-kv-inkt bg-kv-papier px-5 text-lg text-kv-inkt outline-none placeholder:text-kv-zacht focus-visible:border-kv-kobalt";
const kvButtonClass =
  "inline-flex h-[60px] shrink-0 items-center justify-center gap-2.5 bg-kv-kobalt px-7 text-lg font-semibold text-kv-papier transition-colors hover:bg-[#1630d6] disabled:opacity-60";

/** `look="kv"` gebruikt huisstijl v2 voor het formulier zelf; de resultaten volgen in fase 1 van het stappenplan. */
export function ScanForm({ compact = false, look = "classic" }: { compact?: boolean; look?: "classic" | "kv" }) {
  const kv = look === "kv";
  const [result, action, pending] = useActionState(runScan, null);

  return (
    <div className={compact ? "w-full" : "mx-auto max-w-2xl"}>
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
          className={kv ? kvFieldClass : fieldClass}
          defaultValue={result && "url" in result ? result.url.replace(/^https?:\/\//, "") : ""}
        />
        <button
          type="submit"
          disabled={pending}
          className={kv ? kvButtonClass : cn(buttonVariants({ variant: "copper", size: "lg" }), "h-12 shrink-0")}
        >
          {pending ? <LoaderCircle className="animate-spin" /> : null}
          {pending ? "Even kijken" : "Doe de websitecheck"}
          {pending ? null : <ArrowRight data-icon="inline-end" />}
        </button>
      </form>
      <p className={kv ? "mt-3 text-[0.9375rem] text-kv-zacht" : "mt-3 text-sm text-olive"}>
        We kijken alleen naar de openbare homepage. Geen oordeel over je bedrijf, geen automatische
        opvolgmail.
      </p>

      {result?.status === "invalid" || result?.status === "blocked" ? (
        <div role="alert" className="mt-8 rounded-xl border border-destructive/30 bg-ivory p-5">
          <p className="font-medium text-ink">Dit adres kunnen we niet controleren</p>
          <p className="mt-2 text-sm leading-6 text-olive">{result.message}</p>
          <p className="mt-2 text-sm leading-6 text-olive">
            Controleer het adres, of stel je vraag zonder website.
          </p>
          <div className="mt-5">
            <ButtonLink href={cta.discuss.href} variant="olive">
              Bespreek je vraag
              <ArrowRight data-icon="inline-end" />
            </ButtonLink>
          </div>
        </div>
      ) : null}

      {result?.status === "unreachable" ? (
        <div role="status" className="mt-8 rounded-xl border border-stone/70 bg-ivory p-5">
          <p className="font-medium text-ink">Deze website is nu niet bereikbaar</p>
          <p className="mt-2 text-sm leading-6 text-olive">{result.message}</p>
          <div className="mt-5">
            <ButtonLink href={cta.discuss.href} variant="olive">
              Bespreek je vraag
              <ArrowRight data-icon="inline-end" />
            </ButtonLink>
          </div>
        </div>
      ) : null}

      {result?.status === "ok" ? (
        <div className="mt-10 space-y-8">
          <div>
            <p className="text-xs tracking-[0.16em] text-stone uppercase">
              Aandachtspunten voor {result.url.replace(/^https?:\/\//, "")}
            </p>
            <h2 className="mt-2 text-3xl text-ink">Maximaal drie concrete punten</h2>
            <p className="mt-3 text-sm leading-6 text-olive">
              We scheiden feiten van observaties. Ontbrekende gegevens vullen we niet aan.
            </p>
          </div>

          {result.findings.length === 0 ? (
            <div className="rounded-xl border border-stone/70 bg-[#f7f4ec] p-5">
              <p className="font-medium text-ink">De basis ziet er verzorgd uit</p>
              <p className="mt-2 text-sm leading-6 text-olive">
                We vonden geen van de standaard zwakke plekken op de homepage. Dat zegt nog niet alles over
                merksamenhang of aanvraagkwaliteit. Daarvoor kijken we inhoudelijk verder.
              </p>
            </div>
          ) : (
            <ol className="space-y-4">
              {result.findings.map((finding, index) => (
                <li key={finding.id} className="rounded-xl border border-stone/60 bg-ivory p-5">
                  <p className="text-xs tracking-[0.14em] text-copper uppercase">
                    0{index + 1} · {finding.kind}
                  </p>
                  <h3 className="mt-2 text-2xl text-ink">{finding.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-olive">{finding.detail}</p>
                  <p className="mt-3 text-xs text-stone">{finding.evidence}</p>
                </li>
              ))}
            </ol>
          )}

          <div className="rounded-2xl bg-ink p-6 text-ivory md:p-8">
            <p className="text-xs tracking-[0.16em] text-stone uppercase">Daarna</p>
            <h3 className="font-heading mt-2 text-3xl">Wil je hier verder over praten?</h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-ivory/75">
              De check stopt bij deze aandachtspunten. Een vervolg is vrijblijvend. Er volgt geen pakket en geen
              prijs tot er een voorstel is.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <ButtonLink
                href={`${routes.contact}?dienst=website-vernieuwen&website=${encodeURIComponent(result.url)}&cta=websitecheck`}
              >
                Bespreek deze punten
                <ArrowRight data-icon="inline-end" />
              </ButtonLink>
              <ButtonLink
                href={cta.discuss.href}
                variant="outline"
                className="border-white/20 bg-transparent text-ivory hover:bg-white/10"
              >
                {cta.discuss.label}
              </ButtonLink>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
