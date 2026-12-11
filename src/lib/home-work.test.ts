import assert from "node:assert/strict";
import test from "node:test";
import { pitches } from "../components/work/buitengast-map";
import { hallSeats, pitchOccupied } from "../components/work/showcase-geometry";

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

test("de homepage-plattegrond gebruikt de echte Buitengast-plekken", () => {
  assert.equal(pitches.length, 288);
  assert.deepEqual(
    pitches.find((pitch) => pitch.code === "B8"),
    { code: "B8", row: 6, col: 16 }
  );
  assert.equal(typeof pitchOccupied(0), "boolean");
});
