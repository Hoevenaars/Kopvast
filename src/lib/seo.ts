import type { FaqItem } from "@/lib/faq";
import { WEBSITE_LIST_PRICE_EX_VAT, getProduct } from "@/lib/products";
import { services, site } from "@/lib/site";

/**
 * Structured data (schema.org) voor de publieke site.
 * Eén bron voor naam, omschrijving en werkgebied, zodat Google en AI-zoekmachines overal dezelfde feiten zien.
 * Geen adres: Kopvast is een dienstverlener met een werkgebied.
 */

const orgId = `${site.url}/#organisatie`;
const websiteId = `${site.url}/#website`;

const areaServed = site.areaServed.map((name) => ({ "@type": "City", name }));

export function organizationJsonLd() {
  return {
    "@type": "ProfessionalService",
    "@id": orgId,
    name: site.name,
    url: site.url,
    email: site.email,
    ...(site.phone ? { telephone: site.phone } : {}),
    slogan: site.brand.kernboodschap,
    description: site.description,
    logo: `${site.url}/images/brand/kopvast-k-op-kobalt.svg`,
    areaServed,
    knowsLanguage: "nl",
    knowsAbout: ["merkidentiteit", "huisstijl", "webdesign", "websites bouwen", "procesautomatisering", "AI-automatisering"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Diensten van Kopvast",
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.text,
          url: `${site.url}${service.href}`,
          provider: { "@id": orgId },
          areaServed,
        },
      })),
    },
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url: site.url,
    inLanguage: "nl-NL",
    description: site.description,
    publisher: { "@id": orgId },
  };
}

/** Het vaste websitepakket als Product met een Offer. Prijs komt uit de catalogus. */
export function websitePackageJsonLd() {
  const product = getProduct("website_standard");
  return {
    "@type": "Product",
    name: product?.name ?? "Kopvast Website",
    description: product?.description,
    brand: { "@id": orgId },
    offers: {
      "@type": "Offer",
      price: String(product?.priceExVat ?? WEBSITE_LIST_PRICE_EX_VAT),
      priceCurrency: "EUR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(product?.priceExVat ?? WEBSITE_LIST_PRICE_EX_VAT),
        priceCurrency: "EUR",
        valueAddedTaxIncluded: false,
      },
      availability: "https://schema.org/InStock",
      seller: { "@id": orgId },
      areaServed,
      url: `${site.url}/websites#pakket`,
    },
  };
}

export function serviceJsonLd(service: { title: string; text: string; href: string }) {
  return {
    "@type": "Service",
    name: service.title,
    description: service.text,
    url: `${site.url}${service.href}`,
    provider: { "@id": orgId },
    areaServed,
  };
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${site.url}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function jsonLdGraph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}
