import type { ReactNode } from "react";

/** Paginakop huisstijl v2: label, grote kop, korte intro. Eén h1 per pagina. */
export function PageHero({
  eyebrow,
  title,
  text,
  actions,
}: {
  eyebrow: string;
  title: string;
  text: string;
  actions?: ReactNode;
}) {
  return (
    <section className="bg-kv-papier">
      <div className="kv-container py-16 md:py-24">
        <p className="kv-label text-kv-zacht">{eyebrow}</p>
        <h1 className="kv-display mt-5 max-w-5xl text-[2.75rem] md:text-7xl">{title}</h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 md:text-xl">{text}</p>
        {actions ? <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{actions}</div> : null}
      </div>
    </section>
  );
}
