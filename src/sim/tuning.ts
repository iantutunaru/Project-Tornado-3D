// The sim's numbers (docs/design/rules.md sections 2 to 6). Every number here is a *starting guess* unless its
// comment names the batch that set it: the bite batch (tools/bite_batch.ts) tunes them, never feel (rules.md).
// Index 0 of a per-class or per-step array is size class or step 1.
import { KINDS } from './kinds.ts';

export const TICKS_PER_SECOND = 60; // TOR-T04-Q1

/** The highest size step; step 5 lifts the landmark (rules.md section 3, the size ladder). */
export const MAX_STEP = 5;

/** A box that stops the saucer: half its width, half its depth, and how far its middle stands before the model's, metres. */
export type Legs = readonly [number, number, number];

export interface Tuning {
  /** Footprint radius of each kind, metres, by kind id (TOR-T20-Q9, scale C): its model's real footprint as a share of
   * its class's geometric mean, times the class's size (0.35, 0.8, 1.6, 3.0 and 5.0 m for classes 1 to 5, each
   * class's one size before TOR-T20), then capped from class 4 down so nothing is bigger than the smallest kind of the
   * class above (the ladder). Read with `radiusOf`; tools/synty_build.py fits each model to it. */
  kindRadius: Readonly<Record<string, number>>;
  /** Each building's walls from above, half their width (its model's x) and half their depth (its z), metres, at its
   * kind's radius: the box that stops the saucer (but for a kind of `kindLegs`), turned as the building stands (TOR-T20-Q7). Read with `boxOf`;
   * tools/bundle_check.ts checks them against the built models. */
  kindBox: Readonly<Record<string, readonly [number, number]>>;
  /** A building that stands on legs under a wider top: the box round its legs stops the saucer, not its `kindBox` (TOR-T22-Q13). Half
   * the width, half the depth, and how far the box's middle stands before the model's (along its z), metres. */
  kindLegs: Readonly<Record<string, Legs>>;
  /** The saucer's disc radius as a share of the beam's (the view draws it so): what stops at a building's walls. */
  disc: number;
  /** The beam's radius at the ground at each size step, metres; the pull starts a little past it (`Pull.edge`). */
  beamRadius: readonly number[];
  /** Meter points one lift of each size class gives. */
  liftPoints: readonly number[];
  /** Meter points to go from each step to the next (the last entry is unused: step 5 is the top). */
  stepNeed: readonly number[];
  /** The saucer's pace: the share of the view's radius it crosses a second, the same at every step, so its speed in
   * metres per second is this times the step's view radius (rules.md section 2; fixed speed, no analogue control). */
  pace: number;
  /** How far around the saucer the camera shows at each step, metres; the bot sees the same (bot-ai: its seat). */
  viewRadius: readonly number[];
  /** Ticks between two wobbles of the same too-big object. */
  wobbleTicks: number;
  /** How the beam takes a thing (rules.md section 3, TOR-Q25). */
  pull: Pull;
  /** Upgrades, per upgrade level (0 to 5; rules.md section 6). */
  upgrade: {
    /** Share of the start step's meter filled at the start, per level (5 levels = one whole step). */
    startFill: number;
    /** Speed multiplier added per level. */
    speed: number;
    /** Seconds added to the clock per level. */
    time: number;
  };
}

/** The pull (TOR-Q25; TOR-T19-Q1 to Q5, Q10): a thing the saucer can lift whose centre comes inside the beam's radius plus
 * `edge` of its own radius slides to the beam's centre and rises; at the top it is taken. Its rise time is `rise`
 * times (its radius over the beam's, against `share`) squared, at most `rise`, so small things are taken in passing. A thing outside the beam sinks `fall` times faster than it rose and stays where the slide left it. */
export interface Pull {
  /** The longest rise, seconds (a thing of `share` of the beam or more); 0 takes a thing at once. */
  rise: number;
  /** The share of the beam's radius from which a thing takes the longest rise: the barn's at step 5 before TOR-T20 (its
   * 5 m on the 8 m beam), so a kind of its class's mean size rises as it did when the rise was picked (TOR-T19-Q10);
   * since scale C the fence at step 2, the house at step 4 and the barn reach it (TOR-T20 chat 2). */
  share: number;
  /** Share of a thing's own radius past the beam's edge at which its pull starts (TOR-T19-Q3). */
  edge: number;
  /** How fast a thing in the beam slides to its centre, beam radii a second. */
  slide: number;
  /** How many times faster a thing outside the beam sinks than it rose (TOR-T19-Q4). */
  fall: number;
}

export const TUNING: Tuning = {
  // From the models' real footprints (the bundle's realRadius; art/sheets/TOR-T20-sheet.ts inClass, t = 1), rounded to
  // the centimetre; the fence is capped at the tractor's (TOR-T20-Q9).
  kindRadius: {
    farmer: 0.42, crop: 0.39, bucket: 0.26,
    fence: 1.16, crate: 0.54, scarecrow: 0.81,
    tractor: 1.16, cart: 1.94, shed: 1.82,
    house: 4.05, greenhouse: 2.22,
    barn: 5.03, silo: 4.97, windmill: 5.03, // the windmill at 1.64 times its model, a landmark's size (TOR-T22-Q2)
  },
  // The built models' walls (art/synty-converted/farm_kinds.glb, the props left out), rounded to the centimetre: the
  // Shelter, the farmhouse, the greenhouse, the barn and the silo pair side by side along x.
  kindBox: {
    shed: [1.47, 1.07], house: [3.14, 2.56], greenhouse: [1.3, 1.8], barn: [4.0, 3.05], silo: [4.44, 2.24],
    windmill: [3.09, 3.97],
  },
  // The windmill's tower stands at the front of its model, under the wheel; behind it is open ground under the tail, 8 m up.
  kindLegs: { windmill: [1.72, 1.72, 1.87] },
  disc: 0.5,
  beamRadius: [1.0, 1.8, 3.2, 5.5, 8.0],
  liftPoints: [1, 4, 16, 64, 256],
  stepNeed: [12, 48, 192, 576, 0], // 1.5 times the grey box's 8, 32, 128, 384 (TOR-T10-Q7)
  pace: 2 / 3, // picked by feel on the PC and the iPhone (TOR-T09-Q10): 6, 8.67, 12.67, 18.67, 25.33 m/s
  viewRadius: [9, 13, 19, 28, 38],
  wobbleTicks: 30,
  // Picked by feel on the PC from four variants, the longest rise 0.5, 1, 1 with a finish past half, and 1.5 s
  // (TOR-T19-Q10, docs/sessions/TOR-T19-r1.md); the slide is the chat-1 starting point, flown as built.
  pull: { rise: 0.5, share: 5 / 8, edge: 0.25, slide: 1.5, fall: 3 },
  upgrade: { startFill: 0.2, speed: 0.06, time: 2 },
};

/** Footprint radius of a kind (its index in KINDS), metres. */
export function radiusOf(t: Tuning, kind: number): number {
  const r = t.kindRadius[KINDS[kind].id];
  if (r === undefined) throw new Error(`No radius for kind "${KINDS[kind].id}"`);
  return r;
}

/** A building's walls: half width, half depth and how far their middle stands before the building's (`kindLegs`, else
 * `kindBox` with its middle on the building's), metres. */
export function boxOf(t: Tuning, kind: number): Legs {
  const id = KINDS[kind].id;
  const legs = t.kindLegs[id];
  if (legs) return legs;
  const b = t.kindBox[id];
  if (b === undefined) throw new Error(`No walls for kind "${id}"`);
  return [b[0], b[1], 0];
}

/** The largest footprint radius of any kind, metres: how far past the beam a search must reach. */
export function maxRadius(t: Tuning): number {
  return Math.max(...KINDS.map((_, k) => radiusOf(t, k)));
}

export interface Upgrades {
  startSize: number;
  speed: number;
  time: number;
}

export const NO_UPGRADES: Upgrades = { startSize: 0, speed: 0, time: 0 };
export const MAX_UPGRADES: Upgrades = { startSize: 5, speed: 5, time: 5 };
