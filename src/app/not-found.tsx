import { KvButtonLink } from "@/components/kv/button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { kvFontClasses } from "@/lib/kv-fonts";
import { routes } from "@/lib/site";

export default function NotFound() {
  return (
    <div className={`kv-site ${kvFontClasses} flex min-h-full flex-1 flex-col`}>
      <SiteHeader />
      <main id="inhoud" className="flex-1">
        <section className="kv-container py-24 md:py-32">
          <p className="kv-label text-kv-zacht">404</p>
          <h1 className="kv-display mt-5 max-w-3xl text-5xl md:text-7xl">Deze pagina bestaat niet.</h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-kv-zacht">
            De link is kapot of de pagina is verplaatst. Ga terug naar home of bekijk het websitepakket.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <KvButtonLink href={routes.home}>Naar home</KvButtonLink>
            <KvButtonLink href={`${routes.websites}#pakket`} variant="outline" arrow="none">
              Websitepakket
            </KvButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
