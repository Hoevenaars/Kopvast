import type { ReactNode } from "react";
import { Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteMeasurement } from "@/components/site-measurement";
import { kvFontClasses } from "@/lib/kv-fonts";
import { jsonLdGraph, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`kv-site ${kvFontClasses} flex min-h-full flex-1 flex-col`}>
      <JsonLd data={jsonLdGraph(organizationJsonLd(), websiteJsonLd())} />
      <Suspense fallback={null}>
        <SiteMeasurement />
      </Suspense>
      <SiteHeader />
      <main id="inhoud" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
