import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { kvFontClasses } from "@/lib/kv-fonts";
import { site } from "@/lib/site";

export default function ProposalLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`kv-site ${kvFontClasses} flex min-h-full flex-col`}>
      <header className="border-b-2 border-kv-inkt">
        <div className="kv-container flex h-20 max-w-3xl items-center justify-between gap-4">
          <Link href="/" className="flex items-center" aria-label={`${site.name}, naar home`}>
            <Image
              src="/images/brand/kopvast-woordmerk-inkt.svg"
              alt={site.name}
              width={215}
              height={32}
              priority
              unoptimized
              className="h-6 w-auto"
            />
          </Link>
          <p className="kv-label text-kv-zacht">{site.brand.merkregel}</p>
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
