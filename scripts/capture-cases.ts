/**
 * Herhaalbare schermopnames van de vier praktijkcases.
 * Geen boeking, aanvraag of betaling. Geen ingelogde schermen.
 *
 * TODO montage: de bewerkbare merkfilm (Film B) staat niet in deze repository.
 * De opnames hier zijn de bron voor die montage. Er is geen nieuwe filmexport gemaakt.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { chromium, type Page } from "playwright";

const root = join(process.cwd(), "public/images/cases");

const targets = [
  { slug: "kerklicht", url: "https://www.kerklicht.nl", host: "kerklicht.nl" },
  { slug: "kerkje-van-persingen", url: "https://kerkjepersingen.nl", host: "kerkjepersingen.nl" },
  { slug: "buitengast", url: "https://www.buitengast.nl/nl", host: "buitengast.nl" },
  { slug: "vierdaagse-logeren", url: "https://www.vierdaagselogeren.nl/", host: "vierdaagselogeren.nl" },
] as const;

const views = [
  { name: "desktop" as const, width: 1440, height: 1000 },
  { name: "mobile" as const, width: 390, height: 844 },
];

async function dismissCookies(page: Page) {
  const pattern = /akkoord|accepteren|accept|alle cookies|toestaan|agree/i;
  const button = page.getByRole("button", { name: pattern }).first();
  if (await button.isVisible().catch(() => false)) {
    await button.click({ timeout: 2000 }).catch(() => undefined);
  }
}

async function shoot(page: Page, slug: string, url: string, host: string, view: (typeof views)[number]) {
  const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await dismissCookies(page);
  await page.waitForTimeout(400);
  const status = response?.status() ?? 0;
  const finalUrl = page.url();
  const title = await page.title();
  const hostOk = new URL(finalUrl).hostname.replace(/^www\./, "") === host;
  const titleOk = title.trim().length > 0 && !/404|niet gevonden|error/i.test(title);
  const ok = status >= 200 && status < 400 && hostOk && titleOk;
  const file = join(root, slug, `${view.name}.png`);
  if (!ok) {
    return { slug, view: view.name, url, finalUrl, status, title, file: null, ok: false, todo: "Opname mislukt. Geen nieuw beeld gepubliceerd." };
  }
  await mkdir(dirname(file), { recursive: true });
  await page.screenshot({ path: file, fullPage: false });
  return {
    slug,
    view: view.name,
    url,
    finalUrl,
    status,
    title,
    file: `public/images/cases/${slug}/${view.name}.png`,
    viewport: { width: view.width, height: view.height, deviceScaleFactor: 1 },
    capturedAt: new Date().toISOString(),
    ok: true,
  };
}

async function main() {
  const browser = await chromium.launch();
  const shots = [];
  for (const target of targets) {
    for (const view of views) {
      const context = await browser.newContext({
        viewport: { width: view.width, height: view.height },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
        locale: "nl-NL",
      });
      const page = await context.newPage();
      try {
        shots.push(await shoot(page, target.slug, target.url, target.host, view));
      } catch (error) {
        shots.push({
          slug: target.slug,
          view: view.name,
          url: target.url,
          ok: false,
          todo: error instanceof Error ? error.message : "Opname mislukt.",
        });
      }
      await context.close();
    }
  }
  await browser.close();

  const manifest = {
    montageTodo:
      "TODO: de bewerkbare merkfilm staat niet in deze repository. Gebruik deze opnames voor de montage. Er is geen filmexport bijgewerkt.",
    shots,
  };
  await mkdir(root, { recursive: true });
  await writeFile(join(root, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  const failed = shots.filter((shot) => !shot.ok);
  if (failed.length) {
    console.error(JSON.stringify(failed, null, 2));
    process.exitCode = 1;
  } else {
    console.log(`Opnames klaar: ${shots.length}`);
  }
}

main();
