import assert from "node:assert/strict";
import test from "node:test";
import { practiceCases } from "./site";

test("de projectfilm zit op Kerklicht en laat de andere cases stil", () => {
  const filmed = practiceCases.filter((item) => item.showcase);
  assert.deepEqual(
    filmed.map((item) => item.slug),
    ["kerklicht"]
  );
  const showcase = filmed[0]?.showcase;
  assert.ok(showcase);
  assert.equal(showcase.sources.length, 4);
  const times = showcase.chapters.map((chapter) => chapter.time);
  assert.deepEqual(times, [...times].sort((a, b) => a - b));
  assert.equal(times[0], 0);
  assert.ok(times.at(-1)! < 16);
  assert.match(showcase.caption, /fictieve gegevens/);
});
