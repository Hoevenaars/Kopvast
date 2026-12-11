/** Zaal van Kerklicht: 91 stoelen, gangpad na stoel 5 (rijen 1–3) of 6 (rijen 4–8). */
const ROW_COUNTS = [11, 10, 10, 12, 12, 12, 12, 12] as const;

export type HallSeat = {
  row: number;
  seat: number;
  x: number;
  y: number;
  gold: boolean;
  chosen: boolean;
  taken: boolean;
};

const SLOT = 16;
const AISLE = 12;

export function hallSeats(): HallSeat[] {
  const seats: HallSeat[] = [];
  ROW_COUNTS.forEach((count, index) => {
    const row = index + 1;
    const split = row <= 3 ? 5 : 6;
    for (let seat = 1; seat <= count; seat += 1) {
      const onLeft = seat <= split;
      const slot = onLeft ? 6 - split + seat - 1 : 6 + (seat - split - 1);
      const chosen = row === 2 && seat === 5;
      const taken = !chosen && (row * 5 + seat * 3) % 7 === 0;
      seats.push({
        row,
        seat,
        x: 18 + slot * SLOT + (slot >= 6 ? AISLE : 0),
        y: 18 + index * 18,
        gold: row <= 3,
        chosen,
        taken,
      });
    }
  });
  return seats;
}

/** Stabiele demo-status. Geen live bezetting. */
export function pitchOccupied(index: number) {
  return (index * 13) % 19 < 8;
}
