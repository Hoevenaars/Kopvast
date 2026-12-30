import assert from "node:assert/strict";
import test from "node:test";
import {
  INDEXNOW_HOST,
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  INDEXNOW_ORIGIN,
  canonicalSitemapUrls,
  indexNowPayload,
  parseSitemapLocs,
  readCommittedKey,
  urlsForDeploy,
} from "./indexnow.mjs";

const sitemapUrls = [
  INDEXNOW_ORIGIN,
  `${INDEXNOW_ORIGIN}/websites`,
  `${INDEXNOW_ORIGIN}/merk`,
  `${INDEXNOW_ORIGIN}/werk`,
  `${INDEXNOW_ORIGIN}/werk/kerklicht`,
  `${INDEXNOW_ORIGIN}/contact`,
  "https://kopvast.nl/websites",
  "https://www.kopvast.nl/admin",
  "https://www.kopvast.nl/contact?cta=project",
];

test("sleutelbestand bevat exact de IndexNow-sleutel", () => {
  assert.equal(INDEXNOW_KEY.length, 32);
  assert.match(INDEXNOW_KEY, /^[a-f0-9]{32}$/);
  assert.equal(readCommittedKey(), INDEXNOW_KEY);
  assert.equal(INDEXNOW_KEY_LOCATION, `https://www.kopvast.nl/${INDEXNOW_KEY}.txt`);
});

test("sitemap-parser leest loc-URL's en houdt alleen de canonieke host over", () => {
  const xml = `<?xml version="1.0"?><urlset>
    <url><loc>https://www.kopvast.nl</loc></url>
    <url><loc> https://www.kopvast.nl/contact </loc></url>
    <url><loc>https://kopvast.nl/werk</loc></url>
  </urlset>`;
  assert.deepEqual(parseSitemapLocs(xml), [
    "https://www.kopvast.nl",
    "https://www.kopvast.nl/contact",
    "https://kopvast.nl/werk",
  ]);
  assert.deepEqual(canonicalSitemapUrls(sitemapUrls), [
    INDEXNOW_ORIGIN,
    `${INDEXNOW_ORIGIN}/websites`,
    `${INDEXNOW_ORIGIN}/merk`,
    `${INDEXNOW_ORIGIN}/werk`,
    `${INDEXNOW_ORIGIN}/werk/kerklicht`,
    `${INDEXNOW_ORIGIN}/contact`,
  ]);
});

test("zonder vorige deploy gaan alle canonieke sitemap-URL's mee", () => {
  assert.deepEqual(
    urlsForDeploy({ sitemapUrls, previousShaKnown: false }),
    canonicalSitemapUrls(sitemapUrls)
  );
});

test("een contactpagina-wijziging stuurt alleen /contact", () => {
  assert.deepEqual(
    urlsForDeploy({
      changedFiles: ["src/app/(marketing)/contact/page.tsx"],
      sitemapUrls,
      previousShaKnown: true,
    }),
    [`${INDEXNOW_ORIGIN}/contact`]
  );
});

test("een globale layoutwijziging stuurt alle sitemap-URL's", () => {
  assert.deepEqual(
    urlsForDeploy({
      changedFiles: ["src/components/site-header.tsx"],
      sitemapUrls,
      previousShaKnown: true,
    }),
    canonicalSitemapUrls(sitemapUrls)
  );
});

test("een werk-casewijziging stuurt /werk en de cases", () => {
  assert.deepEqual(
    urlsForDeploy({
      changedFiles: ["src/app/(marketing)/werk/[slug]/page.tsx"],
      sitemapUrls,
      previousShaKnown: true,
    }),
    [`${INDEXNOW_ORIGIN}/werk`, `${INDEXNOW_ORIGIN}/werk/kerklicht`]
  );
});

test("alleen interne wijzigingen sturen niets", () => {
  assert.deepEqual(
    urlsForDeploy({
      changedFiles: ["src/app/(workspace)/admin/page.tsx", "src/lib/scout/config.ts", "src/app/api/scan/route.ts"],
      sitemapUrls,
      previousShaKnown: true,
    }),
    []
  );
});

test("IndexNow-payload gebruikt de www-host en de sleutel-URL", () => {
  const payload = indexNowPayload([`${INDEXNOW_ORIGIN}/contact`]);
  assert.equal(payload.host, INDEXNOW_HOST);
  assert.equal(payload.key, INDEXNOW_KEY);
  assert.equal(payload.keyLocation, INDEXNOW_KEY_LOCATION);
  assert.deepEqual(payload.urlList, [`${INDEXNOW_ORIGIN}/contact`]);
});
