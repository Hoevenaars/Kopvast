"use client";

import { useActionState, useState } from "react";
import { acceptProposalAction, askQuestionAction } from "@/app/(proposal)/voorstel/[token]/actions";
import { areaClass, fieldClass, Field } from "@/components/kv/fields";
import { FormBusyOverlay, SubmitButton } from "@/components/workspace/form-busy";
import { formatEuro } from "@/lib/proposals";

function OnboardingNext({ href, message }: { href?: string | null; message: string }) {
  return (
    <div className="space-y-4 border border-ink/10 bg-white p-5">
      <p className="text-sm text-kv-inkt">{message}</p>
      {href ? (
        <a
          href={href}
          className="inline-flex h-11 items-center bg-kv-kobalt px-5 text-sm text-kv-papier"
        >
          Verder naar onboarding
        </a>
      ) : null}
    </div>
  );
}

export function ProposalResponse({
  token,
  organization,
  number,
  amountCents,
  name,
  email,
  accepted,
  current,
  nextHref,
}: {
  token: string;
  organization: string;
  number: string;
  amountCents: number;
  name: string;
  email: string;
  accepted: boolean;
  current: boolean;
  nextHref?: string | null;
}) {
  const [mode, setMode] = useState<"idle" | "accept" | "question">(accepted ? "idle" : "idle");
  const [acceptState, acceptAction] = useActionState(acceptProposalAction, null);
  const [questionState, questionAction] = useActionState(askQuestionAction, null);
  const state = acceptState ?? questionState;

  if (!current) {
    return (
      <p className="border border-kv-lijn bg-white p-5 text-sm text-kv-zacht">
        Dit is een eerdere versie. Alleen het actuele voorstel kan worden geaccepteerd. Vraag Kopvast om de laatste link.
      </p>
    );
  }

  if (accepted || acceptState?.ok) {
    return (
      <OnboardingNext
        href={acceptState?.next ?? nextHref}
        message={
          acceptState?.message ||
          "Akkoord ontvangen. Ga verder in Mijn Kopvast om onboarding te starten."
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {state ? <p className={state.ok ? "text-sm text-kv-zacht" : "text-sm text-destructive"}>{state.message}</p> : null}
      {questionState?.ok ? (
        <p className="border border-ink/10 bg-white p-5 text-sm text-kv-inkt">{questionState.message}</p>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setMode("accept")}
              className="inline-flex min-h-[52px] items-center justify-center bg-kv-kobalt px-6 text-base font-semibold text-kv-papier"
            >
              Akkoord, laten we starten
            </button>
            <button
              type="button"
              onClick={() => setMode("question")}
              className="inline-flex min-h-[52px] items-center justify-center border-2 border-kv-inkt px-6 text-base font-semibold text-kv-inkt"
            >
              Ik heb nog een vraag
            </button>
          </div>

          {mode === "accept" ? (
            <form action={acceptAction} className="relative space-y-4 border border-kv-lijn bg-white p-5">
              <FormBusyOverlay />
              <input type="hidden" name="token" value={token} />
              <p className="text-sm text-kv-zacht">
                {organization} · {number} · {formatEuro(amountCents)} excl. btw
              </p>
              <Field id="name" label="Naam">
                <input id="name" name="name" defaultValue={name} required className={fieldClass} />
              </Field>
              <Field id="email" label="E-mail">
                <input id="email" name="email" type="email" defaultValue={email} required className={fieldClass} />
              </Field>
              <label className="flex items-start gap-3 text-sm leading-6 text-kv-zacht">
                <input type="checkbox" name="accepted_terms" className="mt-1" required />
                Ik ga akkoord met de voorwaarden van dit voorstel.
              </label>
              <SubmitButton className="inline-flex min-h-[52px] items-center bg-kv-kobalt px-6 text-base font-semibold text-kv-papier">
                Bevestig akkoord
              </SubmitButton>
            </form>
          ) : null}

          {mode === "question" ? (
            <form action={questionAction} className="relative space-y-4 border border-kv-lijn bg-white p-5">
              <FormBusyOverlay />
              <input type="hidden" name="token" value={token} />
              <Field id="question" label="Je vraag">
                <textarea id="question" name="question" required minLength={8} className={areaClass} />
              </Field>
              <p className="text-xs text-kv-zacht">We koppelen dit aan {email}.</p>
              <SubmitButton className="inline-flex h-11 items-center bg-kv-inkt px-5 text-sm text-kv-papier">
                Verstuur vraag
              </SubmitButton>
            </form>
          ) : null}
        </>
      )}
    </div>
  );
}
