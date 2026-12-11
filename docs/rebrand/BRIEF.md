# Kopvast huisstijl v2: briefing

Kopvast is de studio voor merk, website en de techniek erachter, voor ondernemers in de regio Arnhem en Nijmegen. Premium in uitstraling, zonder drempel in toon. Deze briefing is de bron voor alle copy- en ontwerpkeuzes in de rebrand.

## Positionering

- **Voor wie:** lokale ondernemers in de regio Arnhem en Nijmegen. Drie situaties: nog geen website, een site die niet meer past, te veel handwerk.
- **Wat:** merk, website en de techniek erachter (koppelingen, automatisering, AI waar het tijd oplevert), uit één hand.
- **Waarom Kopvast:** topniveau zonder bureau-overhead. Geen overdracht tussen ontwerper, bouwer en automatiseerder. Vaste scope en vaste prijs vooraf.
- **Bewijs:** de site zelf. Geen template, zelfs de K is code.
- **Prijs:** het vaste pakket Kopvast Website staat zichtbaar op de site (prijs uit de catalogus), net als Kopvast Beheer.

## Vaste merkteksten (`site.brand`)

| Rol | Tekst |
| --- | --- |
| Kernboodschap | Je bedrijf is verder dan je website. |
| Onderregel | Wij ontwerpen je merk en je website, en bouwen wat er achter de schermen nodig is. |
| Merkregel | Merk, website en de techniek erachter. |
| Afsluiter | Je bedrijf is verder. Je website straks ook. |
| Hoofdactie | Bespreek je project |

## Tone of voice

- **Kort.** Gemiddeld acht woorden per zin.
- **Stellig.** Geen "misschien", "als dat past", "vrijblijvend".
- **Warm.** De ondernemer als gelijke: "je", geen vaktaal.
- **Precies.** Uitkomsten en feiten in plaats van bijvoeglijke naamwoorden.
- **Beheerst.** Geen uitroeptekens, geen superlatieven zonder bewijs.

| Oud | Nieuw |
| --- | --- |
| Scherp denken. Sterk uitvoeren. | Je bedrijf is verder dan je website. |
| Bespreek je idee | Bespreek je project |
| Vrijblijvend. Geen opdracht tot je een voorstel accepteert. | Eerst een gesprek. Dan een vaste scope en een vaste prijs. |
| Doe de websitecheck | Laat je site keuren |
| Inzicht, Richting, Realisatie, Oplevering | Kennismaken, Voorstel, Bouwen, Live |

## Pijlers en routes

| Pijler | Route | Kern |
| --- | --- | --- |
| Merk | `/merk` | Logo, huisstijl, tone of voice en middelen (offertes, presentaties, social, sjablonen) |
| Website | `/websites` | Vast pakket of maatwerk, in eigen code |
| De techniek erachter | `/automatisering` | Aanvragen, offertes en planning gekoppeld en geautomatiseerd |

`/marketingmiddelen` bestaat niet meer en stuurt permanent door naar `/merk`. De oude inhoud staat in `docs/rebrand/archief/marketingmiddelen-page.tsx.txt` en moet in fase 1 in `/merk` landen (sectie `#sjablonen`).

## Visuele identiteit

| Token | Hex | Gebruik |
| --- | --- | --- |
| `kv-papier` | #F3F1EC | Achtergrond |
| `kv-vlak` | #EBE8E2 | Kaarten en vakken |
| `kv-lijn` | #D6D2CA | Haarlijnen |
| `kv-inkt` | #0B0B0C | Tekst, sectielijnen, secundaire knoppen |
| `kv-zacht` | #55565D | Ondersteunende tekst |
| `kv-kobalt` | #1C38F9 | Accent: primaire knop, links, de K, afsluitblok |
| `kv-nacht` | #0B0C10 | Alleen voor codemomenten |
| `kv-kobalt-licht` | #7D8CFF | Kobalt op nacht |

- **Typografie:** Inter Tight (koppen 900, tekst 400 tot 600), Geist Mono (labels, bijschriften, code). Zelf gehost in `src/fonts/kopvast`.
- **Logo:** woordmerk en K-monogram in `public/images/brand`. Nagetekend uit de ontwerpbeelden; vervang door de originele bestanden zodra die er zijn.
- **De K:** als venster op echt werk (`KWindow`), als lijnanimatie en als code (`KCodeTyping`, `KCodeDrawing`).
- **Vorm:** rechte hoeken, doorlopende inktlijn boven elke sectie, veel ruimte.
- **Motion:** de K beweegt (golvende lijnen, de K die zichzelf tekent), koppen schuiven omhoog. Alles in CSS, met een rustige versie bij `prefers-reduced-motion`.

Het volledige design system (merkboek, tokens, logo's) staat ook als artifact "Kopvast" in Claude; `docs/rebrand/tokens.json` is een kopie van de tokens.

## Open punten van Nick

- [ ] Naam en foto van de maker op de site (afweging met de rol bij Kracht). Tot die tijd: geen makersectie.
- [ ] Echte foto's van KERKLICHT voor de K in de hero; nu staat er de ontwerpstudie Lindenhof.
- [ ] Originele logobestanden, of akkoord op de nagetekende versie.
- [ ] Telefoonnummer (`site.phone`).
- [ ] Meetwaarden voor "Deze site is het bewijs" (laadtijd, Lighthouse, WCAG) pas tonen na een echte meting.
