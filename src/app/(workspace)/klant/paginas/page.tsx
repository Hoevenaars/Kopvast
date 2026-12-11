import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/workspace/klant/page-intro";
import { EmptyState } from "@/components/workspace/klant/page-intro";
import { requireSession } from "@/lib/auth";
import { loadCustomerPages } from "@/lib/customer-brand";
import { workspaceRoutes } from "@/lib/product";

export const metadata: Metadata = { title: "Pagina's", robots: { index: false, follow: false } };

export default async function CustomerPagesPage() {
  const session = await requireSession("customer");
  if (!session?.organizationId) redirect(workspaceRoutes.login);
  const pages = await loadCustomerPages(session.organizationId);

  return (
    <div className="space-y-8">
      <PageIntro
        eyebrow="Pagina's"
        title="Pagina's"
        text="Geen vrije pagebuilder. De onderdelen staan vast: jij levert de inhoud in onboarding en vraagt tekstwijzigingen aan via wijzigingen."
        action={
          <Link
            href={workspaceRoutes.consoleRequests}
            className="inline-flex min-h-11 items-center justify-center bg-kv-kobalt px-4 py-3 text-sm font-semibold text-kv-papier"
          >
            Tekst wijzigen
          </Link>
        }
      />
      {pages.outline ? (
        <section className="border-t-2 border-kv-inkt bg-kv-vlak p-5">
          <h2 className="font-semibold">Afgesproken pagina&apos;s</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink/70">{pages.outline}</p>
          <Link href={workspaceRoutes.consoleOnboarding} className="mt-4 inline-block text-sm underline underline-offset-4">
            Aanpassen in onboarding
          </Link>
        </section>
      ) : (
        <EmptyState
          title="Nog geen pagina-overzicht"
          text="Zet in onboarding welke pagina&apos;s de site moet hebben. Tekst op de live site wijzig je via een verzoek."
        />
      )}
    </div>
  );
}
