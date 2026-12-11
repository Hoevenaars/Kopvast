import Image from "next/image";
import Link from "next/link";
import { cta, routes, services, site } from "@/lib/site";

const columns = [
  {
    title: "Expertise",
    links: [
      ...services.map((service) => ({ href: service.href, label: service.title })),
      { href: `${routes.websites}#pakket`, label: "Websitepakket" },
      { href: `${routes.websites}#hosting`, label: "Hosting en beheer" },
    ],
  },
  {
    title: "Beginnen",
    links: [
      { href: cta.project.href, label: cta.project.label },
      { href: routes.check, label: "Websitecheck" },
      { href: routes.maatwerk, label: "Specifieke vraag" },
      { href: routes.werkwijze, label: "Werkwijze" },
    ],
  },
  {
    title: "Kopvast",
    links: [
      { href: routes.werk, label: "Werk" },
      { href: routes.over, label: "Over Kopvast" },
      { href: routes.contact, label: "Contact" },
      { href: "/inloggen", label: "Inloggen" },
    ],
  },
];

/** Footer huisstijl v2. Alleen gebruiken binnen een `.kv-site`-wrapper. */
export function SiteFooter() {
  return (
    <footer className="bg-kv-papier">
      <div className="kv-container pt-14 pb-10">
        <div className="flex flex-wrap justify-between gap-12 border-t-2 border-kv-inkt pt-12">
          <div className="max-w-xs">
            <Image
              src="/images/brand/kopvast-woordmerk-inkt.svg"
              alt={site.name}
              width={215}
              height={32}
              unoptimized
              className="h-7 w-auto"
            />
            <p className="mt-5 text-[0.9375rem] leading-6 text-kv-zacht">{site.brand.merkregel}</p>
            <p className="mt-2 text-[0.9375rem] leading-6 text-kv-zacht">Voor ondernemers in de {site.regionLabel}.</p>
            <p className="mt-5 text-[0.9375rem]">
              <a className="font-semibold text-kv-kobalt underline decoration-2 underline-offset-4" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </div>
          <div className="flex flex-wrap gap-x-16 gap-y-10">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="kv-label text-kv-zacht">{column.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-base text-kv-inkt underline-offset-4 hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t-2 border-kv-inkt pt-5 text-sm text-kv-zacht sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. Alle bedragen exclusief btw.</p>
          <p className="flex gap-6">
            <Link href={routes.privacy} className="hover:underline">Privacy</Link>
            <Link href={routes.voorwaarden} className="hover:underline">Voorwaarden</Link>
            <Link href={routes.cookies} className="hover:underline">Cookies</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
