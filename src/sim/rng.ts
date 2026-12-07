// A small seeded random number generator (mulberry32), copied from Sushi Parade's src/core/rng.ts. The placement
// script and the bot use it, so the same seed always gives the same level and the same bot run.

/** A function giving numbers in [0, 1), the same sequence for the same seed. */
export type Rng = () => number;

export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
