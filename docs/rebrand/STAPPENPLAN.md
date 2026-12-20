# Stappenplan rebrand voor Cursor

Fase 0 is klaar: huisstijl v2 staat, header, footer, paginakop, afsluitblok en homepage zijn omgezet, SEO en GEO zijn ingebouwd. Cursor doet fase 1 tot en met 4, één fase per keer, in deze volgorde. Elke fase eindigt pas als alle controlepunten groen zijn.

Start elke fase in Cursor met de prompt die erbij staat. De regels in `.cursor/rules/kopvast-rebrand.mdc` gelden altijd.

## Wat er in fase 0 is gedaan

| Onderdeel | Bestanden |
| --- | --- |
| v2-tokens, utilities en motion (naast de bestaande tokens) | `src/app/globals.css` (onderaan) |
| Zelf gehoste fonts | `src/lib/kv-fonts.ts`, `src/fonts/kopvast/` |
| Logo's | `public/images/brand/` |
| De K: vorm, venster, codeweergave, knoppen | `src/components/kv/` |
| Header, footer, paginakop, afsluitblok, 404 | `site-header.tsx`, `site-footer.tsx`, `page-hero.tsx`, `cta-band.tsx`, `src/app/not-found.tsx` |
| Homepage | `src/app/(marketing)/page.tsx` |
| Websitecheck-formulier met v2-uiterlijk (`look="kv"`) | `src/components/scan-form.tsx` |
| Merkteksten, navigatie, pijlers, werkwijze, doelgroepen | `src/lib/site.ts` |
| `/marketingmiddelen` → `/merk` (308) | `next.config.ts`, pagina verwijderd |
| Structured data, FAQ, deelafbeeldingen, robots, sitemap, `llms.txt` | `src/lib/seo.ts`, `src/lib/faq.ts`, `src/lib/og-image.tsx`, `opengraph-image.tsx` per pagina, `robots.ts`, `sitemap.ts`, `src/app/llms.txt/route.ts` |

Bekende tussenstand: de overige marketingpagina's gebruiken al de nieuwe header, footer, paginakop en het afsluitblok, maar hun eigen secties zijn nog in de oude stijl (koperen knoppen, Newsreader, olijfgroene tekst). Dat lost fase 1 op.

## Fase 1: overige marketingpagina's

**Bestanden:** alles onder `src/app/(marketing)/` behalve `page.tsx`, plus `website-package.tsx`, `hosting-overview.tsx`, `maatwerk-block.tsx`, `interest-form.tsx`, `maatwerk-form.tsx`, `form-fields.tsx`, `acquisition-start-*.tsx`, `domain-interest-form.tsx`, de resultaten in `scan-form.tsx`, `src/components/work/`.

Let op: `button-link.tsx` en `src/components/ui/*` worden ook door Admin en Scout gebruikt. Niet aanpassen; gebruik `KvButtonLink` en v2-klassen in de marketingonderdelen.

**Prompt voor Cursor:**

> Lees `.cursor/rules/kopvast-rebrand.mdc`, `docs/rebrand/BRIEF.md` en fase 1 in `docs/rebrand/STAPPENPLAN.md`. Zet alle marketingpagina's behalve de homepage om naar huisstijl v2, pagina voor pagina, met de homepage als referentie voor opbouw, typografie en knoppen. Begin met `/websites`, dan `/merk` (inclusief de inhoud van de oude marketingmiddelenpagina in een sectie `#sjablonen`, zie `docs/rebrand/archief/`), `/automatisering`, `/werk`, `/werkwijze`, `/over-kopvast`, `/contact`, `/websitecheck`, `/maatwerk`, `/aanvraag`, `/start`, `/check/[token]`, en de juridische pagina's. Behoud alle formulieren, server actions en hun gedrag exact; alleen het uiterlijk verandert. Werk de copy bij volgens de tone of voice. Voeg per pagina een kruimelpad toe met `breadcrumbJsonLd`, en `serviceJsonLd` op de drie pijlerpagina's. Draai na elke pagina de controle uit de regels.

**Controlepunten:**

- [ ] Geen `copper`, `olive`, `ivory`, `stone`, `font-heading` of `rounded-` meer in `src/app/(marketing)` en de genoemde componenten (`grep -rn` geeft niets)
- [ ] Alle formulieren werken nog: aanvraag, maatwerk, contact, websitecheck, domeinformulier (handmatig testen met `npm run dev`)
- [ ] Elke pagina: één h1, eigen `pageMeta`, kruimelpad in de structured data, eigen deelafbeelding waar die al bestond
- [ ] `/merk#sjablonen` bestaat en toont de sjablonen en merkrefresh met prijzen uit de catalogus
- [ ] Werkt op 390 px breed zonder horizontaal scrollen
- [ ] Controle uit de regels groen, diff op verboden terrein leeg

## Fase 2: voorstelpagina

**Bestanden:** `src/app/(proposal)/layout.tsx`, `src/app/(proposal)/voorstel/[token]/*`, `src/components/proposal-document.tsx`.

Let op: `proposal-document.tsx` wordt ook gebruikt in de Admin-preview (`admin/voorstellen/[id]/preview`). Dat is gewenst: de preview moet tonen wat de klant ziet. Zorg dat die previewpagina de `.kv-site`-wrapper en `kvFontClasses` krijgt, en wijzig verder niets in Admin.

**Prompt voor Cursor:**

> Lees de regels en fase 2 in het stappenplan. Zet de voorstelpagina die klanten openen om naar huisstijl v2: wrapper `.kv-site` met `kvFontClasses` in `(proposal)/layout.tsx`, het document in v2-typografie, en de akkoordknop als enige `primary`. Prijzen, regels, akkoordflow en server actions blijven exact gelijk. Geef alleen de previewpagina in Admin dezelfde wrapper, zodat de preview klopt.

**Controlepunten:**

- [ ] Een voorstel openen, akkoord geven en afwijzen werkt zoals voorheen (test met een testvoorstel)
- [ ] De Admin-preview toont hetzelfde als de klantpagina
- [ ] `noindex` blijft staan op `/voorstel`
- [ ] Controle uit de regels groen

## Fase 3: e-mails

**Bestanden:** `src/emails/**` (react-email).

E-mailclients laden geen webfonts betrouwbaar en geen CSS-variabelen. Gebruik daarom vaste hexwaarden uit de tokens en een veilige fontstack (`"Inter Tight", "Helvetica Neue", Arial, sans-serif`). Het logo als PNG, niet als SVG (Outlook en Gmail tonen SVG niet): exporteer `public/images/brand/kopvast-woordmerk-inkt.svg` naar PNG op 2× en zet die in `public/images/brand/`.

**Prompt voor Cursor:**

> Lees de regels en fase 3. Zet `src/emails/_components/email-shell.tsx` en alle e-mails om naar huisstijl v2: papieren achtergrond, inkt voor tekst, kobalt voor de ene knop, het woordmerk als PNG. Vervang `site.tagline` in de e-mails door `site.brand.merkregel`, maar let op `acquisition-unreachable.tsx`, waar de tagline in de logica wordt vergeleken: pas die vergelijking mee aan. Teksten en logica blijven verder gelijk. Controleer elke mail met `npm run email`.

**Controlepunten:**

- [ ] Alle mails renderen in `npm run email` zonder fouten
- [ ] Testmail via Admin → Instellingen ziet er goed uit in Gmail en Outlook (op een testadres)
- [ ] `npm test` groen, ook `acquisition.test.ts`
- [ ] Geen wijzigingen in verzendlogica (`src/lib/email.tsx` alleen als het echt moet, met uitleg)

## Fase 4: Mijn Kopvast (klantomgeving)

**Bestanden:** `src/app/(workspace)/klant/**`.

Let op: Mijn Kopvast deelt componenten met de Admin Console (`components/workspace/shell.tsx`, `page-frame.tsx`, `status-badge.tsx`, formulieren, `kopvast-app-shell.tsx`). Wijzig die gedeelde bestanden niet. Maak voor de klantomgeving v2-varianten (bijvoorbeeld `components/workspace/klant/shell.tsx`) en laat alleen de klantpagina's die gebruiken.

**Prompt voor Cursor:**

> Lees de regels en fase 4. Zet Mijn Kopvast (`/klant`) om naar huisstijl v2 zonder de Admin Console te raken. Gedeelde componenten uit `components/workspace` pas je niet aan: maak v2-varianten onder `components/workspace/klant/` en gebruik die alleen in `src/app/(workspace)/klant`. Geef `klant/layout.tsx` de `.kv-site`-wrapper met `kvFontClasses`. Auth, sessies, uploads en server actions blijven exact gelijk.

**Controlepunten:**

- [ ] Inloggen als testklant: alle pagina's onder `/klant` werken (website, merk, media, wijzigingen, goedkeuringen, onboarding, instellingen, support)
- [ ] Admin ziet er exact hetzelfde uit als voor deze fase (vergelijk screenshots van `/admin` en `/admin/klanten`)
- [ ] `git diff --stat -- 'src/app/(workspace)/admin' src/components/workspace/*.tsx src/components/kopvast-app-shell.tsx` is leeg
- [ ] Controle uit de regels groen

## Na de laatste fase

- [ ] Search Console en Bing Webmaster Tools: sitemap `https://www.kopvast.nl/sitemap.xml` indienen
- [ ] Google Bedrijfsprofiel als servicegebied-bedrijf (Arnhem, Nijmegen), zonder adres
- [ ] Structured data testen met de Rich Results Test van Google op `/`, `/websites` en één pijlerpagina
- [ ] `https://www.kopvast.nl/llms.txt` openen en controleren of alles klopt
- [ ] Deelafbeeldingen testen door een link in WhatsApp of LinkedIn te plakken
