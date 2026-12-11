import { KvButtonLink } from "@/components/kv/button";
import { cta, routes } from "@/lib/site";

/** Afsluitende actie huisstijl v2: kobalt vlak met de gesprek-knop. */
export function CtaBand({
  title,
  primary = cta.project,
  secondary = { href: routes.check, label: "Laat je site keuren" },
}: {
  /** Laat leeg voor de vaste afsluiter van het merk. */
  title?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="bg-kv-kobalt text-kv-papier">
      <div className="kv-container py-20 md:py-28">
        <h2 className="kv-display max-w-4xl text-[2.5rem] md:text-7xl">
          {title ?? (
            <>
              <span className="block">Je bedrijf is verder.</span>
              <span className="block">Je website straks ook.</span>
            </>
          )}
        </h2>
        <p className="mt-7 max-w-xl text-lg leading-8 md:text-xl">
          Eerst een gesprek. Dan een voorstel met vaste scope en vaste prijs.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <KvButtonLink href={primary.href} variant="inverse">
            {primary.label}
          </KvButtonLink>
          {secondary ? (
            <KvButtonLink href={secondary.href} variant="outline-inverse" arrow="none">
              {secondary.label}
            </KvButtonLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
