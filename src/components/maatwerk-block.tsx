import { KvButtonLink } from "@/components/kv/button";
import { cta } from "@/lib/site";

export function MaatwerkBlock() {
  return (
    <section className="kv-container pb-24 md:pb-32">
      <div className="grid items-end gap-8 border-t-2 border-kv-inkt pt-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="kv-display text-[2.5rem] md:text-6xl">Meer nodig? Dan maken we maatwerk.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-kv-zacht">
            Het vaste websitepakket is bewust strak afgebakend. Een grotere site, webshop, reservering, klantomgeving, extra taal of koppeling krijgt een eigen aanpak, planning en prijs.
          </p>
          <p className="mt-4 text-lg text-kv-zacht">Maatwerk valt buiten de vaste pakketprijs.</p>
        </div>
        <div>
          <KvButtonLink href={cta.customIdea.href} variant="outline">
            {cta.project.label}
          </KvButtonLink>
        </div>
      </div>
    </section>
  );
}
