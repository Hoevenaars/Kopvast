import assert from "node:assert/strict";
import test from "node:test";
import { pitches } from "../components/work/buitengast-map";
import { reelSlides, REEL_DWELL_MS } from "../components/work/project-reel-data";
import { hallSeats, pitchOccupied } from "../components/work/showcase-geometry";
import { practiceCases } from "./site";

test("de homepage-zaal telt 91 stoelen en kiest rij 2 stoel 5", () => {
  const seats = hallSeats();
  assert.equal(seats.length, 91);
  assert.equal(seats.filter((seat) => seat.gold).length, 31);
  assert.deepEqual(
    seats.find((seat) => seat.chosen),
    seats.find((seat) => seat.row === 2 && seat.seat === 5)
  );
  const row4 = seats.filter((seat) => seat.row === 4);
  assert.equal(row4.length, 12);
  assert.ok(row4[5]!.x < row4[6]!.x);
});

test("de homepage-carrousel toont de vier projecten met caselink", () => {
  const slides = reelSlides();
  assert.equal(REEL_DWELL_MS, 8000);
  assert.deepEqual(
    slides.map((slide) => slide.slug),
    practiceCases.map((item) => item.slug)
  );
  assert.deepEqual(
    slides.map((slide) => slide.line),
    [
      "Van merkbeleving tot ticketcontrole.",
      "Van verhuuraanvraag tot geautomatiseerde facturatie.",
      "Van interactieve plattegrond tot reservering.",
      "Van zoekvraag tot accommodatieaanbod.",
    ]
  );
  assert.deepEqual(
    slides.map((slide) => slide.href),
    slides.map((slide) => `/werk/${slide.slug}`)
  );
  assert.deepEqual(
    slides.filter((slide) => slide.film).map((slide) => slide.slug),
    ["kerklicht", "kerkje-van-persingen", "buitengast", "vierdaagse-logeren"]
  );
  const kerklicht = slides.find((slide) => slide.slug === "kerklicht");
  assert.ok(kerklicht?.film?.sources.every((source) => source.src.includes("/kerklicht/")));
  assert.equal(kerklicht?.steps, undefined);
  const kerkje = slides.find((slide) => slide.slug === "kerkje-van-persingen");
  assert.ok(kerkje);
  assert.equal(kerkje.steps, undefined);
  assert.equal(kerkje.film?.poster, "/video/showcases/kerkje-van-persingen/carousel-poster.webp");
  assert.equal(kerkje.film?.width, 1440);
  assert.equal(kerkje.film?.height, 810);
  assert.deepEqual(
    kerkje.film?.sources.map((source) => source.src),
    ["/video/showcases/kerkje-van-persingen/carousel.mp4", "/video/showcases/kerkje-van-persingen/carousel.mp4"]
  );
  const buitengast = slides.find((slide) => slide.slug === "buitengast");
  assert.ok(buitengast);
  assert.equal(buitengast.map, false);
  assert.equal(buitengast.film?.width, 1440);
  assert.equal(buitengast.film?.height, 810);
  assert.equal(buitengast.film?.poster, "/video/showcases/buitengast/carousel-poster.webp");
  assert.deepEqual(
    buitengast.film?.sources.map((source) => source.src),
    ["/video/showcases/buitengast/carousel.mp4", "/video/showcases/buitengast/carousel.mp4"]
  );
  const vierdaagse = slides.find((slide) => slide.slug === "vierdaagse-logeren");
  assert.ok(vierdaagse);
  assert.equal(vierdaagse.steps, undefined);
  assert.equal(vierdaagse.film?.poster, "/video/showcases/vierdaagse-logeren/carousel-poster.webp");
  assert.equal(vierdaagse.film?.width, 1440);
  assert.equal(vierdaagse.film?.height, 810);
  assert.deepEqual(
    vierdaagse.film?.sources.map((source) => source.src),
    ["/video/showcases/vierdaagse-logeren/carousel.mp4", "/video/showcases/vierdaagse-logeren/carousel.mp4"]
  );
  assert.equal(slides.filter((slide) => slide.map).length, 0);
  assert.ok(slides.every((slide) => slide.image.endsWith(".webp")));
});

test("de homepage-plattegrond gebruikt de echte Buitengast-plekken", () => {
  assert.equal(pitches.length, 288);
  assert.deepEqual(
    pitches.find((pitch) => pitch.code === "B8"),
    { code: "B8", row: 6, col: 16 }
  );
  assert.equal(typeof pitchOccupied(0), "boolean");
});
