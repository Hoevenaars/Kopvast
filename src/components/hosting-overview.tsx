import { commercialPriceLabel, publicRecurringProducts } from "@/lib/products";

export function HostingOverview() {
  const plans = publicRecurringProducts();

  return (
    <section id="hosting" className="kv-container scroll-mt-28 pb-24 md:pb-32">
      <div className="border-t-2 border-kv-inkt pt-6">
        <p className="kv-label text-kv-zacht">Hosting en beheer</p>
        <h2 className="kv-display mt-4 max-w-4xl text-[2.5rem] md:text-6xl">Na livegang, als je dat afspreekt.</h2>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-kv-zacht">
          Hosting en beheer zitten niet in de websiteprijs. Ze starten wanneer ze in het voorstel staan en de site live gaat. Een concept bekijken start geen abonnement.
        </p>
      </div>
      <ul className="mt-14 grid gap-6 lg:grid-cols-3">
        {plans.map((product) => (
          <li key={product.id} className="flex flex-col border-t-2 border-kv-inkt bg-kv-vlak p-8">
            <h3 className="text-2xl font-extrabold tracking-[-0.02em]">{product.name}</h3>
            <p className="mt-4 text-2xl font-black tracking-[-0.03em]">{commercialPriceLabel(product)}</p>
            {product.description ? <p className="mt-4 text-lg leading-7 text-kv-zacht">{product.description}</p> : null}
            <ul className="mt-6 space-y-2">
              {(product.includes ?? []).map((item) => (
                <li key={item} className="text-lg leading-7">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className="mt-10 max-w-3xl space-y-4 text-lg leading-8 text-kv-zacht">
        <p>
          Hosting houdt de site bereikbaar. Hosting Plus voegt uitgebreidere monitoring, een periodieke technische controle en kleine technische ondersteuning toe. Beheer is hosting plus onderhoud, backups en twee kleine wijzigingen per maand.
        </p>
        <p>
          Geen onbeperkte support. Looptijd en opzegging staan in het voorstel. Beheer is maandelijks opzegbaar, met een opzegtermijn van een maand, zoals in de voorwaarden staat.
        </p>
      </div>
    </section>
  );
}
