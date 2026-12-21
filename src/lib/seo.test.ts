import assert from "node:assert/strict";
import test from "node:test";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { homeFaq } from "./faq";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLdGraph,
  organizationJsonLd,
  serviceJsonLd,
  websiteJsonLd,
  websitePackageJsonLd,
} from "./seo";
import { formatPrice, getProduct } from "./products";
import { pageMeta, routes, site } from "./site";

const CANONICAL_ORIGIN = "https://www.kopvast.nl";
const APEX_ORIGIN = "https://kopvast.nl";

function collectUrls(value: unknown, urls: string[] = []): string[] {
  if (typeof value === "string") {
    if (value.startsWith("http://") || value.startsWith("https://")) urls.push(value);
    return urls;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectUrls(item, urls);
    return urls;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectUrls(item, urls);
  }
  return urls;
}

function assertCanonicalHost(url: string) {
  assert.equal(url.startsWith(`${CANONICAL_ORIGIN}`), true, url);
  assert.equal(url.startsWith(`${APEX_ORIGIN}/`) || url === APEX_ORIGIN, false, url);
  assert.equal(url.startsWith(`${CANONICAL_ORIGIN}//`), false, url);
  if (url === CANONICAL_ORIGIN) return;
  assert.equal(url.startsWith(`${CANONICAL_ORIGIN}/`), true, url);
  assert.equal(url.endsWith("/") && url !== `${CANONICAL_ORIGIN}/`, false, url);
}

test("site.url is de www-host zonder trailing slash", () => {
  assert.equal(site.url, CANONICAL_ORIGIN);
});

test("pageMeta zet canonical en og:url op de www-host", () => {
  const home = pageMeta(routes.home, "Home", "Beschrijving");
  assert.equal(home.alternates?.canonical, CANONICAL_ORIGIN);
  assert.equal(home.openGraph?.url, CANONICAL_ORIGIN);

  const websites = pageMeta(routes.websites, "Website", "Beschrijving");
  assert.equal(websites.alternates?.canonical, `${CANONICAL_ORIGIN}/websites`);
  assert.equal(websites.openGraph?.url, `${CANONICAL_ORIGIN}/websites`);
});

test("sitemap, robots en JSON-LD gebruiken dezelfde www-host", () => {
  const sitemapUrls = sitemap().map((entry) => entry.url);
  assert.ok(sitemapUrls.length >= 17);
  assert.equal(sitemapUrls[0], CANONICAL_ORIGIN);
  for (const url of sitemapUrls) assertCanonicalHost(url);

  const robotsFile = robots();
  assert.equal(robotsFile.host, CANONICAL_ORIGIN);
  assert.equal(robotsFile.sitemap, `${CANONICAL_ORIGIN}/sitemap.xml`);

  const graphs = [
    jsonLdGraph(organizationJsonLd(), websiteJsonLd()),
    jsonLdGraph(websitePackageJsonLd(), faqJsonLd(homeFaq)),
    jsonLdGraph(
      breadcrumbJsonLd([{ name: "Website", path: routes.websites }]),
      serviceJsonLd({ title: "Website", text: "Vast pakket of maatwerk.", href: routes.websites }),
      websitePackageJsonLd()
    ),
  ];
  for (const graph of graphs) {
    for (const url of collectUrls(graph)) {
      if (url.startsWith("https://schema.org")) continue;
      assertCanonicalHost(url);
    }
  }
});

function assertNoMerchantProductFields(serialized: string) {
  assert.equal(serialized.includes('"Product"'), false);
  assert.equal(serialized.includes('"brand"'), false);
  assert.equal(serialized.includes("aggregateRating"), false);
  assert.equal(serialized.includes("review"), false);
  assert.equal(serialized.includes("shippingDetails"), false);
  assert.equal(serialized.includes("hasMerchantReturnPolicy"), false);
}

test("het websitepakket is een Service met Offer, geen Product", () => {
  const node = websitePackageJsonLd();
  const serialized = JSON.stringify(node);

  assert.equal(node["@type"], "Service");
  assert.equal(node.name, "Kopvast Website");
  assert.equal(node.image, `${CANONICAL_ORIGIN}/images/brand/kopvast-woordmerk-inkt.png`);
  assert.equal(node.offers["@type"], "Offer");
  assert.equal(node.offers.price, "1495");
  assert.equal(node.offers.priceCurrency, "EUR");
  assert.equal(node.offers.priceSpecification.valueAddedTaxIncluded, false);
  assert.equal(node.url, `${CANONICAL_ORIGIN}/websites#pakket`);
  assertNoMerchantProductFields(serialized);
});

test("organisatie blijft ProfessionalService met OfferCatalog, zonder Product", () => {
  const organization = organizationJsonLd();
  const serialized = JSON.stringify(organization);
  assert.equal(organization["@type"], "ProfessionalService");
  assert.equal(organization.hasOfferCatalog["@type"], "OfferCatalog");
  assert.equal(organization.logo, `${CANONICAL_ORIGIN}/images/brand/kopvast-k-op-kobalt.svg`);
  assert.equal(organization.image, `${CANONICAL_ORIGIN}/images/brand/kopvast-woordmerk-inkt.png`);
  assert.equal(organization.priceRange, formatPrice(getProduct("website_standard")?.priceExVat));
  assert.equal("address" in organization, false);
  assert.equal("telephone" in organization, false);
  assertNoMerchantProductFields(serialized);
});
