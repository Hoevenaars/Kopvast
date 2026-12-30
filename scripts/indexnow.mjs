import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Publieke IndexNow-sleutel. Het bestand staat in `public/` en is live op de canonieke host. */
export const INDEXNOW_KEY = "2b8e8d60ef3bf67e41d3d7005b3374a4";
export const INDEXNOW_HOST = "www.kopvast.nl";
export const INDEXNOW_ORIGIN = `https://${INDEXNOW_HOST}`;
export const INDEXNOW_KEY_LOCATION = `${INDEXNOW_ORIGIN}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_SITEMAP = `${INDEXNOW_ORIGIN}/sitemap.xml`;

const KEY_FILE = `public/${INDEXNOW_KEY}.txt`;

const PRIVATE_PREFIXES = [
  "/admin",
  "/klant",
  "/console",
  "/inloggen",
  "/voorstel",
  "/scout",
  "/domein",
  "/start",
  "/r",
  "/check",
  "/api",
  "/afmelden",
  "/aanvraag",
];

const GLOBAL_FILES = new Set([
  "src/app/layout.tsx",
  "src/app/globals.css",
  "src/app/not-found.tsx",
  "src/app/sitemap.ts",
  "src/app/robots.ts",
  "src/app/(marketing)/layout.tsx",
  "src/app/(marketing)/opengraph-image.tsx",
  "src/lib/site.ts",
  "src/lib/faq.ts",
  "src/lib/seo.ts",
  "src/lib/og-image.tsx",
  "src/lib/kv-fonts.ts",
  "src/lib/products.ts",
  "src/components/site-header.tsx",
  "src/components/site-footer.tsx",
  "src/components/page-hero.tsx",
  "src/components/cta-band.tsx",
  "src/components/json-ld.tsx",
  "src/components/button-link.tsx",
  KEY_FILE,
  "scripts/indexnow.mjs",
  ".github/workflows/indexnow.yml",
]);

const GLOBAL_PREFIXES = ["src/components/kv/", "src/fonts/", "src/app/llms.txt/"];

const PATH_RULES = [
  { test: (file) => file === "src/app/(marketing)/page.tsx", paths: ["/"] },
  { test: (file) => file.startsWith("src/app/(marketing)/websites/"), paths: ["/websites"] },
  { test: (file) => file.startsWith("src/app/(marketing)/merk/"), paths: ["/merk"] },
  { test: (file) => file.startsWith("src/app/(marketing)/automatisering/"), paths: ["/automatisering"] },
  { test: (file) => file.startsWith("src/app/(marketing)/werk/"), paths: "werk" },
  { test: (file) => file.startsWith("src/app/(marketing)/over-kopvast/"), paths: ["/over-kopvast"] },
  { test: (file) => file.startsWith("src/app/(marketing)/werkwijze/"), paths: ["/werkwijze"] },
  { test: (file) => file.startsWith("src/app/(marketing)/websitecheck/"), paths: ["/websitecheck"] },
  { test: (file) => file.startsWith("src/app/(marketing)/maatwerk/"), paths: ["/maatwerk"] },
  { test: (file) => file.startsWith("src/app/(marketing)/contact/"), paths: ["/contact"] },
  { test: (file) => file.startsWith("src/app/(marketing)/privacy/"), paths: ["/privacy"] },
  { test: (file) => file.startsWith("src/app/(marketing)/cookies/"), paths: ["/cookies"] },
  { test: (file) => file.startsWith("src/app/(marketing)/voorwaarden/"), paths: ["/voorwaarden"] },
  { test: (file) => file === "src/components/website-package.tsx", paths: ["/websites"] },
  { test: (file) => file === "src/components/hosting-overview.tsx", paths: ["/websites"] },
  { test: (file) => file === "src/components/maatwerk-block.tsx", paths: ["/websites", "/maatwerk"] },
  { test: (file) => file === "src/components/maatwerk-form.tsx", paths: ["/maatwerk"] },
  { test: (file) => file === "src/components/interest-form.tsx", paths: ["/contact"] },
  { test: (file) => file === "src/components/form-fields.tsx", paths: ["/contact", "/maatwerk", "/websitecheck"] },
  { test: (file) => file === "src/components/scan-form.tsx", paths: ["/", "/websitecheck"] },
  { test: (file) => file === "src/components/work/home-work.tsx", paths: ["/"] },
  { test: (file) => file.startsWith("src/components/work/"), paths: "werk" },
  { test: (file) => file.startsWith("public/images/work/") || file.startsWith("public/images/cases/") || file.startsWith("public/video/"), paths: "werk-home" },
  { test: (file) => file.startsWith("public/images/brand/") || file === "public/images/hero.jpg" || file === "public/images/desk.jpg", paths: "all" },
];

export function readCommittedKey() {
  return readFileSync(join(root, KEY_FILE), "utf8");
}

export function parseSitemapLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((match) => match[1].trim());
}

export function isCanonicalPublicUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.host !== INDEXNOW_HOST) return false;
  if (url.search || url.hash) return false;
  if (url.pathname !== "/" && url.pathname.endsWith("/")) return false;
  return !PRIVATE_PREFIXES.some((prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`));
}

export function canonicalSitemapUrls(urls) {
  return [...new Set(urls.filter(isCanonicalPublicUrl))];
}

function werkUrls(sitemapUrls) {
  return sitemapUrls.filter((url) => {
    const path = new URL(url).pathname;
    return path === "/werk" || path.startsWith("/werk/");
  });
}

function isGlobalChange(file) {
  return GLOBAL_FILES.has(file) || GLOBAL_PREFIXES.some((prefix) => file.startsWith(prefix));
}

function isPublicFacing(file) {
  if (isGlobalChange(file)) return true;
  if (PATH_RULES.some((rule) => rule.test(file))) return true;
  if (file.startsWith("src/app/(marketing)/")) {
    return !file.includes("/aanvraag/") && !file.includes("/start/") && !file.includes("/check/");
  }
  if (file.startsWith("public/") && file !== KEY_FILE) return true;
  return false;
}

/**
 * Kies sitemap-URL's die bij deze deploy horen.
 * Zonder vorige productiestand, of bij een globale wijziging, gaan alle sitemap-URL's mee.
 * Alleen interne paden (admin, scout, API) leveren een lege lijst op.
 */
export function urlsForDeploy({ changedFiles, sitemapUrls, previousShaKnown }) {
  const urls = canonicalSitemapUrls(sitemapUrls);
  if (!previousShaKnown || !changedFiles) return urls;
  if (changedFiles.some(isGlobalChange)) return urls;

  const selected = new Set();
  let unmappedPublic = false;

  for (const file of changedFiles) {
    if (!isPublicFacing(file)) continue;
    const rule = PATH_RULES.find((item) => item.test(file));
    if (!rule) {
      unmappedPublic = true;
      continue;
    }
    if (rule.paths === "all") return urls;
    if (rule.paths === "werk") {
      for (const url of werkUrls(urls)) selected.add(url);
      continue;
    }
    if (rule.paths === "werk-home") {
      selected.add(INDEXNOW_ORIGIN);
      for (const url of werkUrls(urls)) selected.add(url);
      continue;
    }
    for (const path of rule.paths) {
      selected.add(path === "/" ? INDEXNOW_ORIGIN : `${INDEXNOW_ORIGIN}${path}`);
    }
  }

  if (unmappedPublic) return urls;
  return urls.filter((url) => selected.has(url));
}

export function indexNowPayload(urlList) {
  return {
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_LOCATION,
    urlList,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchText(url, { attempts = 8, delayMs = 5000, allowRedirect = false } = {}) {
  let lastError = "onbekende fout";
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: allowRedirect ? "follow" : "manual",
        headers: { "user-agent": "KopvastIndexNow/1.0 (+https://www.kopvast.nl)" },
      });
      const body = await response.text();
      if (response.status === 200) return { response, body };
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    console.log(`[indexnow] ${url} nog niet klaar (${lastError}), poging ${attempt}/${attempts}`);
    if (attempt < attempts) await sleep(delayMs);
  }
  throw new Error(`${url} niet bereikbaar: ${lastError}`);
}

async function githubJson(path) {
  const repo = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN;
  if (!repo || !token) return null;
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "user-agent": "KopvastIndexNow/1.0",
      "x-github-api-version": "2022-11-28",
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub ${path} gaf HTTP ${response.status}`);
  }
  return response.json();
}

export async function previousProductionSha(currentSha) {
  const deployments = await githubJson("/repos/" + process.env.GITHUB_REPOSITORY + "/deployments?environment=Production&per_page=20");
  if (!deployments) return null;
  for (const deployment of deployments) {
    if (!deployment?.sha || deployment.sha === currentSha) continue;
    const statuses = await githubJson(`/repos/${process.env.GITHUB_REPOSITORY}/deployments/${deployment.id}/statuses?per_page=10`);
    if (Array.isArray(statuses) && statuses.some((status) => status.state === "success")) {
      return deployment.sha;
    }
  }
  return null;
}

export function changedFilesBetween(fromSha, toSha) {
  const output = execFileSync("git", ["diff", "--name-only", fromSha, toSha], {
    cwd: root,
    encoding: "utf8",
  });
  return output.split("\n").map((line) => line.trim()).filter(Boolean);
}

export async function submitIndexNow({ urlList, fetchImpl = fetch } = {}) {
  const payload = indexNowPayload(urlList);
  const response = await fetchImpl(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const body = await response.text();
  return { status: response.status, body, payload };
}

export async function runIndexNowSubmit() {
  const committedKey = readCommittedKey();
  if (committedKey !== INDEXNOW_KEY) {
    throw new Error("IndexNow-sleutelbestand komt niet overeen met de sleutel in scripts/indexnow.mjs");
  }

  const keyFile = await fetchText(INDEXNOW_KEY_LOCATION);
  const liveKey = keyFile.body.trim();
  const contentType = keyFile.response.headers.get("content-type") || "";
  if (liveKey !== INDEXNOW_KEY) {
    throw new Error(`Sleutelbestand op ${INDEXNOW_KEY_LOCATION} bevat niet de verwachte sleutel`);
  }
  if (!contentType.toLowerCase().includes("text/plain")) {
    throw new Error(`Sleutelbestand heeft content-type ${contentType || "(leeg)"}, verwacht text/plain`);
  }
  console.log(`[indexnow] sleutelbestand live: ${INDEXNOW_KEY_LOCATION}`);

  const sitemap = await fetchText(INDEXNOW_SITEMAP, { allowRedirect: true });
  const sitemapUrls = canonicalSitemapUrls(parseSitemapLocs(sitemap.body));
  if (!sitemapUrls.length) {
    throw new Error("Sitemap bevat geen canonieke www-URL's");
  }

  const currentSha = process.env.INDEXNOW_SHA || process.env.GITHUB_SHA || "";
  let previousSha = null;
  let changedFiles = null;
  try {
    previousSha = currentSha ? await previousProductionSha(currentSha) : null;
    if (previousSha && currentSha) {
      changedFiles = changedFilesBetween(previousSha, currentSha);
      console.log(`[indexnow] vergelijk ${previousSha.slice(0, 7)}..${currentSha.slice(0, 7)} (${changedFiles.length} bestanden)`);
    } else {
      console.log("[indexnow] geen vorige productiedeploy gevonden; alle sitemap-URL's gaan mee");
    }
  } catch (error) {
    console.log(`[indexnow] diff overgeslagen: ${error instanceof Error ? error.message : String(error)}`);
    previousSha = null;
    changedFiles = null;
  }

  const urlList = urlsForDeploy({
    changedFiles,
    sitemapUrls,
    previousShaKnown: Boolean(previousSha && changedFiles),
  });

  if (!urlList.length) {
    console.log("[indexnow] geen nieuwe of gewijzigde publieke URL's in deze deploy");
    return;
  }

  console.log(`[indexnow] ${urlList.length} URL's naar IndexNow:`);
  for (const url of urlList) console.log(`[indexnow]   ${url}`);

  const result = await submitIndexNow({ urlList });
  console.log(`[indexnow] antwoord ${result.status}${result.body ? `: ${result.body}` : ""}`);
  if (result.status !== 200 && result.status !== 202) {
    throw new Error(`IndexNow gaf HTTP ${result.status}`);
  }
}
