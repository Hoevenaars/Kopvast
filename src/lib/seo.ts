import type { FaqItem } from "@/lib/faq";
import { WEBSITE_LIST_PRICE_EX_VAT, formatPrice, getProduct } from "@/lib/products";
import { services, site } from "@/lib/site";

/**
 * Structured data (schema.org) voor de publieke site.
 * Eén bron voor naam, omschrijving en werkgebied, zodat Google en AI-zoekmachines overal dezelfde feiten zien.
 * Geen adres: Kopvast is een dienstverlener met een werkgebied.
 */

const orgId = `${site.url}/#organisatie`;
const websiteId = `${site.url}/#website`;
const brandLogo = `${site.url}/images/brand/kopvast-k-op-kobalt.svg`;
const brandImage = `${site.url}/images/brand/kopvast-woordmerk-inkt.png`;

const areaServed = site.areaServed.map((name) => ({ "@type": "City", name }));

function websitePackagePrice() {
  return getProduct("website_standard")?.priceExVat ?? WEBSITE_LIST_PRICE_EX_VAT;
}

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
    logo: brandLogo,
    image: brandImage,
    priceRange: formatPrice(websitePackagePrice()),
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

/**
 * Het vaste websitepakket als Service met een Offer.
 * Geen Product: Kopvast levert een dienst, geen webshopartikel. Prijs komt uit de catalogus.
 */
export function websitePackageJsonLd() {
  const product = getProduct("website_standard");
  const price = String(websitePackagePrice());
  const url = `${site.url}/websites#pakket`;
  return {
    "@type": "Service",
    "@id": url,
    name: product?.name ?? "Kopvast Website",
    description: product?.description,
    serviceType: "Website laten maken",
    url,
    image: brandImage,
    provider: { "@id": orgId },
    areaServed,
    offers: {
      "@type": "Offer",
      price,
      priceCurrency: "EUR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price,
        priceCurrency: "EUR",
        valueAddedTaxIncluded: false,
      },
      seller: { "@id": orgId },
      areaServed,
      url,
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
