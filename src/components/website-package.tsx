import { Check } from "lucide-react";
import { excludedWebsite, includedWebsite, products } from "@/lib/site";

export function WebsitePackage({ id = "pakket" }: { id?: string }) {
  return (
    <section id={id} className="kv-container scroll-mt-28 pb-24 md:pb-32">
      <div className="grid gap-10 border-t-2 border-kv-inkt pt-6 lg:grid-cols-2">
        <div>
          <p className="kv-label text-kv-zacht">{products.website.name}</p>
          <h2 className="kv-display mt-4 text-[2.5rem] md:text-6xl">Dit hoort bij de prijs.</h2>
          <p className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-6xl font-black tracking-[-0.03em] md:text-8xl">{products.website.price}</span>
            <span className="text-lg text-kv-zacht">{products.website.cadence}</span>
          </p>
          <p className="mt-6 max-w-lg text-lg leading-8 text-kv-zacht">
            {products.website.summary} Wat erbuiten valt, staat vooraf in het voorstel.
          </p>
        </div>
        <div className="grid gap-6 self-end">
          <div className="bg-kv-vlak p-8 md:p-10">
            <h3 className="text-2xl font-extrabold tracking-[-0.02em]">Inbegrepen</h3>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {includedWebsite.map((item) => (
                <li key={item} className="flex gap-3 text-lg leading-7">
                  <Check aria-hidden className="mt-1 size-5 shrink-0 text-kv-kobalt" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t-2 border-kv-inkt pt-6">
            <h3 className="text-2xl font-extrabold tracking-[-0.02em]">Niet inbegrepen</h3>
            <ul className="mt-6 grid gap-3">
              {excludedWebsite.map((item) => (
                <li key={item} className="text-lg leading-7 text-kv-zacht">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
