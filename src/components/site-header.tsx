"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { KvButtonLink } from "@/components/kv/button";
import { cta, nav, routes, site } from "@/lib/site";
import { cn } from "@/lib/utils";

const mobileExtra = [
  { href: routes.check, label: "Websitecheck" },
  { href: routes.over, label: "Over Kopvast" },
  { href: routes.contact, label: "Contact" },
];

/** Header huisstijl v2. Alleen gebruiken binnen een `.kv-site`-wrapper. */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 bg-kv-papier/95 backdrop-blur-md">
      <a href="#inhoud" className="skip-link">
        Ga naar inhoud
      </a>
      <div className="kv-container">
        <div className="flex min-h-[4.5rem] items-center justify-between gap-6 border-b-2 border-kv-inkt py-3 md:min-h-[5.5rem]">
          <Link href={routes.home} className="flex shrink-0 items-center" onClick={() => setOpen(false)} aria-label={`${site.name}, naar home`}>
            <Image
              src="/images/brand/kopvast-woordmerk-inkt.svg"
              alt={site.name}
              width={215}
              height={32}
              priority
              unoptimized
              className="h-6 w-auto md:h-8"
            />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Hoofdmenu">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "text-[1.0625rem] font-medium whitespace-nowrap text-kv-inkt underline-offset-[6px] hover:underline",
                  isActive(item.href) && "underline decoration-2"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <KvButtonLink href={cta.project.href} variant="outline" className="hidden min-h-12 px-5 text-base sm:inline-flex md:min-h-12 md:text-base">
              {cta.project.label}
            </KvButtonLink>
            <button
              type="button"
              className="inline-flex size-12 items-center justify-center text-kv-inkt lg:hidden"
              aria-expanded={open}
              aria-controls="mobiel-menu"
              aria-label={open ? "Menu sluiten" : "Menu openen"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="border-b-2 border-kv-inkt bg-kv-papier lg:hidden">
          <nav id="mobiel-menu" className="kv-container flex flex-col py-4" aria-label="Mobiel menu">
            {[...nav, ...mobileExtra].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="py-3 text-2xl font-extrabold tracking-[-0.02em]"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <KvButtonLink href={cta.project.href} className="mt-4 self-start">
              {cta.project.label}
            </KvButtonLink>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
