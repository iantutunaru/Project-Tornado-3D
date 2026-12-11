// A rising thing sucked into the saucer (TOR-T23-Q5): its top is drawn up to the saucer's belly and never past it, while its foot lags
// behind, so it ends tall and thin under the hull; the camera looks down on the saucer, and what is close under it is hidden by it.
// How far through its rise it is stays the sim's (`Sim.rise`). Pure.

/** The belly under the saucer's height, as a share of the beam's radius: the hull reaches 0.56 of the saucer's radius down (saucer.ts,
 * SAUCER.bottom), which is half the beam's, and a little air. */
export const BELLY = 0.3;
/** How high the saucer flies at steps 1 to 5, metres (the scene's, and the rise's tests). */
export const SAUCER_HEIGHT = [3.2, 4.2, 6, 9, 13];

/** Whether what hung in the beam at a level's end still falls (TOR-T23-Q8): only while the level stays won or failed; the ad's
 * "+15 s" puts a failed level back to ready, and the rise is drawn from the sim again (the read of TOR-T23's diff). */
export function stillFalling(phase: string): boolean {
  return phase === 'won' || phase === 'failed';
}
/** How high its foot is at the end, as a share of the saucer's height: low enough to be seen past the hull. */
const FOOT = 0.45;
/** The most it is stretched, and what is left of its width: less for a thing so tall that it ends shorter than it was. */
const TALLEST = 1.9;
const THIN = 0.38;

export interface Shape {
  /** The height of its foot, metres. */
  y: number;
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

/** A thing `height` tall and `radius` wide, `r` (0 to 1) of the way through its rise, tipped by `tip` radians, under a saucer at `hgt`
 * metres with its belly at `belly`. One taller than the room over it as it leaves the ground (the windmill) closes in over the first
 * third of its rise. */
export function suckedIn(r: number, height: number, radius: number, tip: number, hgt: number, belly: number): Shape {
  const y = FOOT * hgt * r * r;
  const room = Math.max(0.05, belly - y);
  const thin = smooth(0.15, 1, r);
  const end = Math.min(TALLEST, room / height);
  let tall = 1 + (end - 1) * thin;
  let wide = 1 + (Math.min(THIN, 0.6 * end) - 1) * thin;
  const loose = 1 - thin;
  const a = Math.abs(tip) * loose;
  const top = tall * height * Math.cos(a) + wide * radius * Math.sin(a);
  if (top > room) {
    const cut = 1 - (1 - room / top) * smooth(0, 0.3, r);
    tall *= cut;
    wide *= cut;
  }
  return { y, tall, wide, loose };
}

/** The take after it, `p` (0 to 1) of the way: what is left of its height and of its width. A small thing, taken before it was stretched,
 * is stretched here (`tall`: the stretch it has). */
export function swallowed(p: number, tall: number): { tall: number; wide: number } {
  const more = Math.max(0, TALLEST - tall) * Math.sin(p * Math.PI);
  return { tall: (1 - p) * (1 + more), wide: (1 - p) * (1 - 0.5 * Math.min(1, more)) };
}
