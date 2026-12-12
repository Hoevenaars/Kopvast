import assert from "node:assert/strict";
import test from "node:test";
import { practiceCases } from "./site";

test("projectfilms zitten op Kerklicht en Vierdaagse Logeren", () => {
  const filmed = practiceCases.filter((item) => item.showcase);
  assert.deepEqual(
    filmed.map((item) => item.slug),
    ["kerklicht", "vierdaagse-logeren"]
  );

  const kerklicht = filmed[0]?.showcase;
  assert.ok(kerklicht);
  assert.equal(kerklicht.sources.length, 4);
  const kerklichtTimes = kerklicht.chapters.map((chapter) => chapter.time);
  assert.deepEqual(kerklichtTimes, [...kerklichtTimes].sort((a, b) => a - b));
  assert.equal(kerklichtTimes[0], 0);
  assert.ok(kerklichtTimes.at(-1)! < 16);
  assert.match(kerklicht.caption, /fictieve gegevens/);
  assert.ok(kerklicht.sources.every((source) => source.src.includes("/kerklicht/")));

  const vierdaagse = filmed[1]?.showcase;
  assert.ok(vierdaagse);
  assert.equal(vierdaagse.width, 1440);
  assert.equal(vierdaagse.height, 810);
  assert.deepEqual(
    vierdaagse.sources.map((source) => source.src),
    ["/video/showcases/vierdaagse-logeren/desktop.mp4"]
  );
  assert.deepEqual(
    vierdaagse.chapters.map((chapter) => [chapter.time, chapter.label]),
    [
      [0, "Leadformulier"],
      [3, "Accommodaties"],
      [5.6, "Matching"],
      [9.1, "Aanbiedersreactie"],
      [12.3, "Dashboard"],
    ]
  );
  assert.ok(vierdaagse.chapters.at(-1)!.time < 16);
  assert.match(vierdaagse.caption, /conceptplatform/);
  assert.match(vierdaagse.caption, /fictieve demogegevens/);
});
