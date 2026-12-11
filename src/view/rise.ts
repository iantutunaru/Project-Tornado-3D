// A rising thing sucked into the saucer (TOR-T23-Q5): it shrinks so its top never goes past the saucer's belly, and near the end it
// stretches tall and thin toward it. How far up it is stays the sim's (`Sim.rise`). Pure.

/** The belly under the saucer's height, as a share of the beam's radius: the hull reaches 0.56 of the saucer's radius down (saucer.ts,
 * SAUCER.bottom), which is half the beam's, and a little air. */
export const BELLY = 0.3;

export interface Shape {
  /** The scale up and down, and across. */
  tall: number;
  wide: number;
  /** The share of its sway and tip it keeps. */
  loose: number;
}

const smooth = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A thing `height` tall and `radius` wide, `r` (0 to 1) of the way up with its foot at `y`, tipped by `tip` radians, under a belly at
 * `belly` metres. One taller than the room over it as it leaves the ground (the windmill) closes in over the first third of its rise. */
export function suckedIn(r: number, y: number, height: number, radius: number, tip: number, belly: number): Shape {
  const s = 1 - 0.4 * smooth(0, 1, r);
  const thin = smooth(0.4, 1, r);
  let tall = s * (1 + 0.6 * thin);
  let wide = s * (1 - 0.45 * thin);
  const loose = 1 - thin;
  const a = Math.abs(tip) * loose;
  const top = tall * height * Math.cos(a) + wide * radius * Math.sin(a);
  const room = Math.max(0.05, belly - y);
  if (top > room) {
    const cut = 1 - (1 - room / top) * smooth(0, 0.3, r);
    tall *= cut;
    wide *= cut;
  }
  return { tall, wide, loose };
}
