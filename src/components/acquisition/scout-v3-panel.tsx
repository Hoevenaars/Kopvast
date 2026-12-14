import { digest, ROUTES } from "@/lib/acquisition/scout-v3/core";
import { fictionalExamples, fictionalMail } from "@/lib/acquisition/scout-v3/examples";
import { isScoutV3Body } from "@/lib/acquisition/scout-v3/render";

const offers = [
  { value: "call", label: "Bellen" },
  { value: "plan", label: "Plan" },
  { value: "preview", label: "Preview" },
] as const;

export function ScoutV3Panel({
  prospectId,
  leadId,
  mailId,
  subject,
  body,
  blocks,
  followUp,
  evidence,
  message,
  liveEnabled,
  confirmAction,
  generateAction,
  approveAction,
  testAction,
  optInAction,
}: {
  prospectId: string;
  leadId?: string | null;
  mailId: string | null;
  subject: string;
  body: string;
  blocks: string[];
  followUp: string;
  evidence: { quote: string; url?: string | null; checkedAt?: string | null; verifiedBy?: string | null } | null;
  message?: string | null;
  liveEnabled: boolean;
  confirmAction: (formData: FormData) => void | Promise<void>;
  generateAction: (formData: FormData) => void | Promise<void>;
  approveAction: (formData: FormData) => void | Promise<void>;
  testAction: (formData: FormData) => void | Promise<void>;
  optInAction: (formData: FormData) => void | Promise<void>;
}) {
  const currentDigest = subject && body ? digest(subject, body) : "";
  const ready = isScoutV3Body(body);
  return (
    <section className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5" aria-labelledby="scout-v3-title">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Scout V3</p>
        <h2 id="scout-v3-title" className="mt-1 text-xl font-semibold text-ink">
          Aanleiding, concept en toestemming
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink/70">
          Een concept wordt pas een mail als een mens de bron bevestigt. Live verzending staat uit tot je die apart vrijgeeft.
        </p>
      </div>
      {message ? (
        <p role="alert" className="rounded-xl border border-ink/10 bg-ivory px-4 py-3 text-sm text-ink">
          {message}
        </p>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-3">
        <form action={confirmAction} className="space-y-3">
          <h3 className="text-sm font-semibold text-ink">Bron</h3>
          {evidence ? (
            <blockquote className="border-l-2 border-ink/20 pl-3 text-sm leading-6 text-ink">
              <p>{evidence.quote}</p>
              {evidence.url ? (
                <p className="mt-2">
                  <a className="underline" href={evidence.url}>
                    Bronlink
                  </a>
                  {evidence.checkedAt ? <span className="text-ink/60"> · {evidence.checkedAt.slice(0, 10)}</span> : null}
                  {evidence.verifiedBy ? <span className="text-ink/60"> · {evidence.verifiedBy}</span> : null}
                </p>
              ) : null}
            </blockquote>
          ) : (
            <p className="text-sm text-ink/60">Nog geen bevestigde aanleiding.</p>
          )}
          <input type="hidden" name="prospectId" value={prospectId} />
          <input type="hidden" name="leadId" value={leadId ?? ""} />
          <label className="block text-sm text-ink">
            Bronsoort
            <select name="kind" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" defaultValue="website">
              <option value="website">Website</option>
              <option value="company_profile">Bedrijfsprofiel</option>
              <option value="manual_note">Handmatige notitie</option>
              <option value="public_business_social">Openbaar zakelijk profiel</option>
              <option value="project_description">Projectomschrijving</option>
            </select>
          </label>
          <label className="block text-sm text-ink">
            Passage
            <textarea name="quote" required rows={3} className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2" />
          </label>
          <label className="block text-sm text-ink">
            Opening
            <textarea name="opening" required rows={2} className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2" />
          </label>
          <label className="block text-sm text-ink">
            Bronlink
            <input name="url" type="url" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" placeholder="https://" />
          </label>
          <label className="block text-sm text-ink">
            Notitie-id
            <input name="noteRef" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" />
          </label>
          <label className="block text-sm text-ink">
            Website
            <select name="websitePresence" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" defaultValue="unknown">
              <option value="unknown">Onbekend</option>
              <option value="confirmed">Website bevestigd</option>
              <option value="verified_none">Geen website, gecontroleerd</option>
            </select>
          </label>
          <label className="flex items-start gap-2 text-sm text-ink">
            <input type="checkbox" name="companySpecific" value="ja" className="mt-1" />
            <span>Dit feit gaat over dit bedrijf.</span>
          </label>
          <label className="flex items-start gap-2 text-sm text-ink">
            <input type="checkbox" name="vierdaagse" value="ja" className="mt-1" />
            <span>De Vierdaagse-link is aangetoond.</span>
          </label>
          <button type="submit" className="h-12 w-full rounded-xl border border-ink/15 text-sm font-semibold">
            Bevestig aanleiding
          </button>
        </form>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-ink">Concept</h3>
          <p className="text-sm text-ink/70">{ready ? subject : "Aanleiding nodig"}</p>
          <pre className="whitespace-pre-wrap rounded-xl border border-ink/10 bg-ivory p-4 text-sm leading-6 text-ink">{ready ? body : "Nog geen verzendbare tekst."}</pre>
          <form action={generateAction} className="space-y-3">
            <input type="hidden" name="prospectId" value={prospectId} />
          <input type="hidden" name="leadId" value={leadId ?? ""} />
            <input type="hidden" name="mailId" value={mailId ?? ""} />
            <label className="block text-sm text-ink">
              Invalshoek
              <select name="angle" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" defaultValue="site">
                {Object.keys(ROUTES).map((angle) => (
                  <option key={angle} value={angle}>
                    {angle}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="space-y-2">
              <legend className="text-sm text-ink">CTA</legend>
              {offers.map((offer) => (
                <label key={offer.value} className="flex items-center gap-2 text-sm text-ink">
                  <input type="radio" name="preferred" value={offer.value} defaultChecked={offer.value === "call"} />
                  {offer.label}
                </label>
              ))}
            </fieldset>
            <label className="block text-sm text-ink">
              Idee
              <textarea name="reviewedIdea" rows={3} className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2" />
            </label>
            <label className="block text-sm text-ink">
              Voornaam, alleen als je die hebt gecontroleerd
              <input name="firstName" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" />
            </label>
            <label className="flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" name="firstNameVerified" value="ja" className="mt-1" />
              <span>Voornaam gecontroleerd</span>
            </label>
            <label className="flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" name="previewApproved" value="ja" className="mt-1" />
              <span>Preview bewust gekozen</span>
            </label>
            <label className="flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" name="previewCapacity" value="ja" className="mt-1" />
              <span>Er is capaciteit voor een preview</span>
            </label>
            <label className="flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" name="fitHigh" value="ja" className="mt-1" />
              <span>Hoge fit</span>
            </label>
            <button type="submit" className="h-12 w-full rounded-xl bg-ink text-sm font-semibold text-ivory">
              Genereer concept
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-ink">Toestemming en blokkades</h3>
          <p className="text-sm text-ink/70">Opvolging: {followUp}</p>
          {blocks.length ? (
            <ul className="space-y-1 text-sm text-ink">
              {blocks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink/60">Geen openstaande blokkade in deze weergave.</p>
          )}
          <form action={optInAction} className="space-y-3">
            <input type="hidden" name="prospectId" value={prospectId} />
          <input type="hidden" name="leadId" value={leadId ?? ""} />
            <label className="block text-sm text-ink">
              Opt-in adres
              <input name="address" type="email" autoComplete="off" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" />
            </label>
            <label className="block text-sm text-ink">
              Bron van de toestemming
              <input name="sourceRef" className="mt-1 h-12 w-full rounded-xl border border-ink/15 px-3" />
            </label>
            <label className="flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" name="confirmed" value="ja" className="mt-1" />
              <span>Ik heb een actieve opt-in voor commerciële e-mail van Kopvast gezien.</span>
            </label>
            <button type="submit" className="h-12 w-full rounded-xl border border-ink/15 text-sm font-semibold">
              Leg opt-in vast
            </button>
          </form>
          <form action={approveAction} className="space-y-3">
            <input type="hidden" name="prospectId" value={prospectId} />
          <input type="hidden" name="leadId" value={leadId ?? ""} />
            <input type="hidden" name="mailId" value={mailId ?? ""} />
            <input type="hidden" name="digest" value={currentDigest} />
            <button type="submit" className="h-12 w-full rounded-xl border border-ink/15 text-sm font-semibold" disabled={!ready}>
              Goedkeuren
            </button>
          </form>
          <form action={testAction}>
            <input type="hidden" name="prospectId" value={prospectId} />
          <input type="hidden" name="leadId" value={leadId ?? ""} />
            <input type="hidden" name="mailId" value={mailId ?? ""} />
            <button type="submit" className="h-12 w-full rounded-xl border border-ink/15 text-sm font-semibold" disabled={!ready}>
              Test naar mij
            </button>
          </form>
          <button type="button" className="h-12 w-full rounded-xl bg-ink/20 text-sm font-semibold text-ink/50" disabled aria-disabled="true">
            {liveEnabled ? "Live verzenden blijft in deze review uit" : "Live verzenden staat uit"}
          </button>
        </div>
      </div>
    </section>
  );
}

export function fictionalPreviewRows() {
  return fictionalExamples.map(([angle, name, opening, idea, offer]) => {
    const mail = fictionalMail(angle, name, opening, idea, offer);
    return { angle, offer, name, mail };
  });
}
