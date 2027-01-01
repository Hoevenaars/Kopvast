"use client";

import { useActionState, useState } from "react";
import { submitDomainInterest } from "@/app/(domain)/domein/actions";
import { Field, areaClass, fieldClass } from "@/components/kv/fields";
import { intentLabel, type DomainIntent } from "@/lib/domain-landing";
import { cn } from "@/lib/utils";

const intentButton =
  "inline-flex min-h-[52px] w-full items-center justify-center border-2 border-kv-inkt px-5 text-base font-semibold text-kv-inkt";

export function DomainInterestForm({ domain }: { domain: string | null }) {
  const [state, action, pending] = useActionState(submitDomainInterest, null);
  const [intent, setIntent] = useState<DomainIntent | null>(null);
  const [editableDomain, setEditableDomain] = useState(domain ?? "");

  if (state?.ok) {
    const shown = domain || editableDomain;
    return (
      <div className="border border-kv-lijn bg-[#f7f4ec] p-8">
        <p className="text-xs tracking-[0.16em] text-kv-zacht uppercase">Bevestiging</p>
        <h2 className="mt-3 font-extrabold tracking-[-0.02em] text-3xl text-kv-inkt">Bedankt</h2>
        <p className="mt-4 max-w-lg text-sm leading-6 text-kv-zacht">
          We hebben je aanvraag{shown ? ` voor ` : " ontvangen."}
          {shown ? <strong className="font-medium text-kv-inkt">{shown}</strong> : null}
          {shown ? " ontvangen." : null}
        </p>
        <p className="mt-3 max-w-lg text-sm leading-6 text-kv-zacht">We nemen contact met je op.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setIntent("price")}
          className={cn(intentButton, intent === "price" && "bg-kv-inkt text-kv-papier")}
        >
          Prijs aanvragen
        </button>
        <button
          type="button"
          onClick={() => setIntent("bid")}
          className={cn(intentButton, intent === "bid" && "bg-kv-inkt text-kv-papier")}
        >
          Doe een bod
        </button>
      </div>

      {intent ? (
        <form action={action} data-kv-lead-form="" className="space-y-5 border border-kv-lijn bg-kv-papier p-6 md:p-8">
          <input type="hidden" name="intent" value={intent} />
          {domain ? <input type="hidden" name="domain" value={domain} /> : null}

          <p className="text-sm text-kv-zacht">
            {intent === "bid"
              ? "Vul je gegevens in en geef aan wat je wilt bieden."
              : "Vul je gegevens in. We nemen contact met je op over de prijs."}
          </p>

          <Field id="name" label="Naam">
            <input id="name" name="name" required autoComplete="name" className={fieldClass} />
          </Field>
          <Field id="email" label="E-mailadres">
            <input id="email" name="email" type="email" required autoComplete="email" className={fieldClass} />
          </Field>
          {domain ? (
            <Field id="domain-display" label="Domeinnaam">
              <input
                id="domain-display"
                value={domain}
                readOnly
                className={cn(fieldClass, "bg-[#f7f4ec] text-kv-inkt/80")}
              />
            </Field>
          ) : (
            <Field id="domain" label="Domeinnaam">
              <input
                id="domain"
                name="domain"
                required
                value={editableDomain}
                onChange={(event) => setEditableDomain(event.target.value)}
                placeholder="voorbeeld.nl"
                className={fieldClass}
              />
            </Field>
          )}

          {intent === "bid" ? (
            <Field id="bidAmount" label="Mijn bod">
              <div className="space-y-2">
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-kv-zacht">
                    €
                  </span>
                  <input
                    id="bidAmount"
                    name="bidAmount"
                    inputMode="decimal"
                    placeholder="0"
                    className={cn(fieldClass, "pl-8")}
                  />
                </div>
                <p className="text-xs text-kv-zacht">Bedrag in euro. Je hoeft nog geen definitief bod te doen.</p>
              </div>
            </Field>
          ) : null}

          <Field id="message" label="Toelichting (optioneel)">
            <textarea id="message" name="message" className={areaClass} />
          </Field>

          <label className="flex items-start gap-3 text-sm leading-6 text-kv-zacht">
            <input
              type="checkbox"
              name="wantsWebsite"
              className="mt-1 size-4 shrink-0 border border-kv-lijn accent-kv-kobalt"
            />
            <span>Ik wil ook weten wat Kopvast voor de website kan betekenen</span>
          </label>

          {state && !state.ok ? <p role="alert" className="text-sm text-[#9f2d1f]">{state.message}</p> : null}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-[52px] w-full items-center justify-center bg-kv-kobalt px-6 text-base font-semibold text-kv-papier disabled:opacity-60 sm:w-auto"
          >
            {pending ? "Versturen…" : `Verstuur ${intentLabel(intent).toLowerCase()}`}
          </button>
        </form>
      ) : null}
    </div>
  );
}
