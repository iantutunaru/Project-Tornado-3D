// The race's own seeded random stream (mulberry32, the same steps as src/sim/rng.ts, copied because the race imports
// nothing outside src/race/, criterion 19). The stream's state is one 32-bit number kept in the race's saved state,
// so a reload goes on with the same draws and never rerolls a turn (TOR-T05-Q9).

/** One draw: the number in [0, 1) and the stream's next state. */
export function draw(state: number): { value: number; next: number } {
  const next = (state + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, next };
}

/** Mixes numbers into one 32-bit seed (a murmur3-style finaliser per part), so each rival of each race gets its own
 * stream from the race's opening time, its number and the rival's index. */
export function mixSeed(...parts: number[]): number {
  let h = 0x9e3779b9;
  for (const p of parts) {
    let k = Math.floor(p) >>> 0;
    k = Math.imul(k ^ (k >>> 16), 0x85ebca6b);
    k = Math.imul(k ^ (k >>> 13), 0xc2b2ae35);
    h = Math.imul((h ^ k ^ (k >>> 16)) >>> 0, 0x27d4eb2d) >>> 0;
    // Floor division keeps the high part of numbers past 32 bits (a time in milliseconds) in the mix.
    h = (h ^ (Math.floor(p / 4294967296) >>> 0)) >>> 0;
  }
  return h >>> 0;
}
