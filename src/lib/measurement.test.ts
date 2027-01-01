import assert from "node:assert/strict";
import test from "node:test";
import { resetMeasurementStoreForTests, recordClientMeasurement, visitorKey, isMeasurementBot } from "./measurement";

test("bots tellen niet mee", () => {
  assert.equal(isMeasurementBot("Mozilla/5.0 (compatible; Googlebot/2.1)"), true);
  assert.equal(isMeasurementBot("Mozilla/5.0"), false);
});

test("bezoekerssleutel is een hash, geen IP", () => {
  const key = visitorKey("203.0.113.10", "Mozilla/5.0", "test-secret");
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.equal(key.includes("203.0.113.10"), false);
  assert.equal(visitorKey("203.0.113.10", "Mozilla/5.0", "test-secret"), key);
});

test("landing wordt één keer per sessie vastgelegd", async () => {
  const previous = process.env.KOPVAST_MEASUREMENT_STORE;
  process.env.KOPVAST_MEASUREMENT_STORE = "memory";
  resetMeasurementStoreForTests();
  try {
    const headers = new Headers({
      "user-agent": "Mozilla/5.0 Test",
      "x-forwarded-for": "203.0.113.10",
    });
    const first = await recordClientMeasurement({
      event: "landing",
      path: "/",
      search: "?utm_source=nieuwsbrief&utm_medium=email&utm_campaign=januari",
      referrer: "",
      origin: "https://www.kopvast.nl",
      requestHeaders: headers,
    });
    const second = await recordClientMeasurement({
      event: "landing",
      path: "/contact",
      search: "",
      referrer: "https://www.kopvast.nl/",
      origin: "https://www.kopvast.nl",
      requestHeaders: headers,
    });
    assert.equal(first, true);
    assert.equal(second, false);
  } finally {
    resetMeasurementStoreForTests();
    if (previous === undefined) delete process.env.KOPVAST_MEASUREMENT_STORE;
    else process.env.KOPVAST_MEASUREMENT_STORE = previous;
  }
});
