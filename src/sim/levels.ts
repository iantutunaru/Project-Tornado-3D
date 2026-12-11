// The level table (rules.md section 5): one row a level; the placement script (place.ts) builds a row's patches into
// the things on the ground. More levels are more rows. Levels 1 to 10 as rules.md lists them (TOR-T06-Q12), their
// patches from TOR-T08's design, grouped into holdings along roads by TOR-T17's rules (docs/research/map-rules.md,
// TOR-T21); every level starts at step 1. The clocks below are from before TOR-T19 to T21; TOR-T30 refits them.
// Clocks are fitted by the bite batch (`npm run bite -- --fit`, TOR-T10-Q5) with the upgrades a player is expected to
// own (src/meta/economy.ts); a row's clock is the screen clock less the time upgrade's seconds. Refitted in TOR-T10
// chat 5 at 200 seeds (sight to the goal bar, TOR-T10-Q10, Q13) and confirmed on seeds 201 to 400. Level 10, rebuilt
// after that (TOR-T10-Q15), keeps 29 s: its low bot won 49, 34.5 and 41% on seeds 1 to 200, 201 to 400 and 401 to
// 600 (41.5% pooled, TOR-T10-Q8's point; 34.5% misses the band's 35%), and 58.5, 52 and 51% at 30 s (TOR-T10 run
// log, chat 5). Sight eased with the camera (TOR-T10-Q21, chat 7) moved two fitted clocks by a second: level 8 takes
// 24 s (the low bot 82 and 77% on seeds 1 to 200 and 201 to 400); level 4 keeps 22 s (79, 83 and 81.5% on seeds 1 to
// 600, where 23 s gave 90, 91.5 and 88.5%, 90.0% pooled, at the band's top); level 10's low bot won 47, 36 and 37.5% (40.2%
// pooled). Counts set with tools/row_search.ts.
// Goals come in one type at a time, then mixed (rules.md section 4): collect (a), mix (b), landmark (c).

import type { Grows } from './farmMap.ts';

export type GoalType = 'collect' | 'mix' | 'landmark';

/** A level's role in the difficulty's sawtooth (TOR-T06-Q2, Q13): it picks the clock's band in the bite batch. */
export type Role = 'teach' | 'build' | 'relief' | 'peak';

/** The Farm's patch types (docs/research/layout.md, "The Farm's patch library"). */
export type PatchType = 'field' | 'fencedField' | 'yard' | 'machineYard' | 'housePlot' | 'greenhouseRow' | 'farmstead';

export interface Need {
  kind: string;
  n: number;
}

export interface PatchSpec {
  type: PatchType;
  /** How many of this patch (1 when left out). */
  n?: number;
  /** Where it stands (farmMap.ts): `start` the field across the road from the start, down the screen; `up` across it up
   * the screen, in the first screen; `trail` beside the farmstead; `hamlet` along the road up from the start. Left out:
   * the farmstead up the screen, a field on the strip nearest the start. Every other patch stands in a holding. */
  at?: 'start' | 'up' | 'trail' | 'hamlet';
  /** Count ranges, [least, most], that replace the template's for these kinds. */
  with?: Record<string, [number, number]>;
}

export interface LevelRow {
  id: number;
  setting: 'farm' | 'city';
  role: Role;
  goal: { type: GoalType; needs: Need[] };
  /** The clock, seconds. */
  clock: number;
  /** The size step the saucer starts at. */
  startStep: number;
  /** The placement script's seed: the same row always gives the same layout. */
  seed: number;
  /** Half the world's width, metres: the world is a square centred on the start. */
  half: number;
  /** The roads up the screen, each by the x where it crosses the road through the start, metres; none when left out (a
   * hamlet brings its own road at x 0). Any number of them, on either side. */
  roads?: readonly number[];
  /** The start field, the patch or the farmstead up the screen, the trail, the hamlet and the row's own fields. */
  patches: PatchSpec[];
  /** The farms along the roads: each a list of patches side by side, small to big, the first toward the start; placed in
   * this order, each on the free frontage nearest the start that keeps its rings (farmMap.ts, R2). */
  holdings?: PatchSpec[][];
  /** The rings' distances times this (1 when left out): level 9's wide, sparse world. */
  spread?: number;
  /** What the fields with nothing to lift grow, by weight (TOR-T22-Q7); corn, wheat and bare alike when left out. */
  grows?: Grows;
  /** Deep woods (TOR-T22-Q8): fields behind the farms only, woods up to the roads. */
  woods?: boolean;
  /** The things along the roads, by kind (TOR-T12-Q39, Q48), spread evenly along both verges as far as the last plot
   * with things on each side (TOR-T21-Q4, place.ts); none when left out. */
  laneThings?: Record<string, number>;
}

const Y: PatchSpec = { type: 'yard' };
const M: PatchSpec = { type: 'machineYard' };
const H: PatchSpec = { type: 'housePlot' };
const G: PatchSpec = { type: 'greenhouseRow' };
/** Levels 11 to 20: a yard with no scarecrow, since their fields ask for them (TOR-T22-Q9), and a machine yard with both
 * machines. On levels 2 to 10 place.ts moves a yard's scarecrow into the nearest field (TOR-T22-Q12). */
const YN: PatchSpec = { type: 'yard', with: { scarecrow: [0, 0] } };
const MT: PatchSpec = { type: 'machineYard', with: { tractor: [2, 2], cart: [1, 2] } };
/** Which level's land grows mostly what (TOR-T22-Q7). */
const ORCHARDS: Grows = { orchard: 4, corn: 1, wheat: 1 };
const CORNLAND: Grows = { corn: 4, wheat: 1, bare: 1 };
const WHEATLAND: Grows = { wheat: 4, corn: 1, bare: 1 };
const PLOUGHLAND: Grows = { bare: 4, corn: 1, wheat: 1 };
const FULL_MIX: Grows = { corn: 1, wheat: 1, bare: 1, orchard: 1 };

export const LEVELS: readonly LevelRow[] = [
  {
    // Teaches the drag and the lift without text: farmers in the start field, only step 1 things.
    id: 1, setting: 'farm', role: 'teach', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 5 }] },
    clock: 15, startStep: 1, seed: 101, half: 24,
    laneThings: { bucket: 1, farmer: 1 },
    patches: [
      { type: 'field', at: 'start', with: { farmer: [3, 3] } },
      { type: 'field', n: 3, with: { farmer: [2, 3] } },
    ],
  },
  {
    // The first size step: a yard up the screen, its crates too big at first.
    id: 2, setting: 'farm', role: 'teach', goal: { type: 'collect', needs: [{ kind: 'crate', n: 6 }] },
    clock: 30, startStep: 1, seed: 202, half: 30,
    laneThings: { bucket: 3, farmer: 4 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'field', n: 3 },
      { type: 'yard', at: 'up', with: { crate: [4, 6] } },
    ],
    holdings: [[Y], [Y]],
  },
  {
    // The mixed goal: crops and fences, both in the start field.
    id: 3, setting: 'farm', role: 'teach',
    goal: { type: 'mix', needs: [{ kind: 'crop', n: 12 }, { kind: 'fence', n: 8 }] },
    clock: 20, startStep: 1, seed: 303, half: 32,
    laneThings: { bucket: 3, farmer: 3 },
    patches: [
      { type: 'fencedField', at: 'start' },
      { type: 'fencedField', n: 3 },
      { type: 'field', n: 2 },
    ],
    holdings: [[Y]],
  },
  {
    // Step 3: tractors in a machine yard up the screen, too big at first.
    id: 4, setting: 'farm', role: 'build', goal: { type: 'collect', needs: [{ kind: 'tractor', n: 3 }] },
    clock: 22, startStep: 1, seed: 404, half: 46, roads: [24],
    laneThings: { bucket: 3, farmer: 4 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'field', n: 3 },
      { type: 'fencedField', n: 2 },
      { type: 'machineYard', at: 'up', with: { tractor: [2, 2] } },
    ],
    holdings: [[Y], [Y, { type: 'machineYard', with: { tractor: [2, 2] } }], [Y]],
  },
  {
    // Step 4: houses; a house plot up the screen.
    id: 5, setting: 'farm', role: 'build', goal: { type: 'collect', needs: [{ kind: 'house', n: 3 }] },
    clock: 32, startStep: 1, seed: 505, half: 56, roads: [-26],
    laneThings: { bucket: 6, farmer: 5 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'field', n: 4 },
      { type: 'housePlot', at: 'up' },
    ],
    holdings: [[Y, H], [M, H], [Y, H], [Y, M]],
  },
  {
    // Peak 1, the landmark goal: the barn up the screen in the farmstead, a trail of ever bigger patches to it.
    id: 6, setting: 'farm', role: 'peak', goal: { type: 'landmark', needs: [{ kind: 'barn', n: 1 }] },
    clock: 33, startStep: 1, seed: 606, half: 70, roads: [32],
    laneThings: { bucket: 15, farmer: 10 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'farmstead' },
      { type: 'machineYard', at: 'trail' },
      { type: 'yard', at: 'trail' },
      { type: 'field', n: 6 },
    ],
    holdings: [[Y, M, H], [Y, M, H], [Y, M, H], [Y, M, H], [H], [H], [H], [H], [H]],
  },
  {
    // Relief: farmers and sheds, both close to the start, in a smaller world.
    id: 7, setting: 'farm', role: 'relief',
    goal: { type: 'mix', needs: [{ kind: 'farmer', n: 11 }, { kind: 'shed', n: 6 }] },
    clock: 28, startStep: 1, seed: 707, half: 42, roads: [-22],
    laneThings: { bucket: 5, farmer: 7 },
    patches: [
      { type: 'field', at: 'start', with: { farmer: [3, 3] } },
      { type: 'field', n: 6, with: { farmer: [3, 3] } },
    ],
    holdings: [[Y, M], [Y, M], [Y, M], [M], [M]],
  },
  {
    // Steps 3 and 4 together: a lane hamlet of house plots, carts on its lane.
    id: 8, setting: 'farm', role: 'build',
    goal: { type: 'mix', needs: [{ kind: 'house', n: 3 }, { kind: 'cart', n: 4 }] },
    clock: 24, startStep: 1, seed: 808, half: 69, // 66 before scale C: the hamlet's third plot a side reached past it (TOR-T20-Q11)
    laneThings: { bucket: 10, farmer: 7, cart: 5 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'housePlot', n: 5, at: 'hamlet' },
      { type: 'field', n: 4 },
    ],
    holdings: [[Y, { type: 'machineYard', with: { cart: [1, 2] } }], [Y, { type: 'machineYard', with: { cart: [1, 2] } }], [Y]],
  },
  {
    // A twist on step 4: greenhouses, small farms far apart in a wide, sparse world; one row up the screen.
    id: 9, setting: 'farm', role: 'build', goal: { type: 'collect', needs: [{ kind: 'greenhouse', n: 4 }] },
    clock: 35, startStep: 1, seed: 909, half: 64, spread: 1.3, roads: [-34],
    laneThings: { bucket: 12, farmer: 14 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'greenhouseRow', at: 'up' },
      { type: 'field', n: 6 },
    ],
    holdings: [[Y, G], [M, G], [Y, M, H], [Y], [Y]],
  },
  {
    // Peak 2: the whole farm, the silo at the barn's gable end up the screen.
    id: 10, setting: 'farm', role: 'peak', goal: { type: 'landmark', needs: [{ kind: 'silo', n: 1 }] },
    clock: 29, startStep: 1, seed: 1010, half: 72, roads: [40],
    laneThings: { bucket: 11, farmer: 16 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'farmstead', with: { silo: [1, 1] } },
      { type: 'machineYard', at: 'trail' },
      { type: 'yard', at: 'trail' },
      { type: 'field', n: 6 },
    ],
    holdings: [[Y, M, H], [M, H], [Y, M, H], [M, H], [Y, G]],
  },
  // Levels 11 to 20 (TOR-T22-Q4 to Q8): more farm country in two waves, 11 and 16 relief, 15 and 20 peaks. Each has its
  // own land and its own mix on the empty fields. Their clocks are placeholders until TOR-T30 fits them.
  {
    // Relief after level 10: a small orchard farm; the first order for scarecrows.
    id: 11, setting: 'farm', role: 'relief',
    goal: { type: 'mix', needs: [{ kind: 'farmer', n: 14 }, { kind: 'scarecrow', n: 5 }] },
    clock: 35, startStep: 1, seed: 1111, half: 44, roads: [24], grows: ORCHARDS,
    laneThings: { bucket: 6, farmer: 8 },
    patches: [
      { type: 'field', at: 'start', with: { farmer: [3, 3], scarecrow: [1, 1] } },
      { type: 'field', n: 6, with: { farmer: [2, 3], scarecrow: [1, 1] } },
    ],
    holdings: [[YN], [YN], [YN], [YN], [YN], [YN]],
  },
  {
    // Step 3 alone: tractor country, machine yards along two side roads, ploughed land.
    id: 12, setting: 'farm', role: 'build',
    goal: { type: 'mix', needs: [{ kind: 'tractor', n: 6 }, { kind: 'cart', n: 4 }] },
    clock: 35, startStep: 1, seed: 1212, half: 54, roads: [-28, 28], grows: PLOUGHLAND,
    laneThings: { bucket: 8, farmer: 8, cart: 2 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'machineYard', at: 'up', with: { tractor: [2, 2], cart: [1, 1] } },
      { type: 'field', n: 5, with: { scarecrow: [0, 1] } },
      { type: 'fencedField', n: 2 },
    ],
    holdings: [[YN, MT], [YN, MT], [YN, MT], [YN], [M]],
  },
  {
    // The village: houses on both sides of one road, a farm road either side of it.
    id: 13, setting: 'farm', role: 'build', goal: { type: 'collect', needs: [{ kind: 'house', n: 5 }] },
    clock: 40, startStep: 1, seed: 1313, half: 76, roads: [-44, 44], grows: FULL_MIX,
    laneThings: { bucket: 12, farmer: 16, cart: 3 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'housePlot', n: 6, at: 'hamlet' },
      { type: 'field', n: 6, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN, M], [YN, M], [YN], [YN], [M], [M], [YN], [YN]],
  },
  {
    // The greenhouse estate: rows of glass with yards between, in corn.
    id: 14, setting: 'farm', role: 'build',
    goal: { type: 'mix', needs: [{ kind: 'greenhouse', n: 6 }, { kind: 'crate', n: 10 }] },
    clock: 40, startStep: 1, seed: 1414, half: 60, roads: [34], grows: CORNLAND,
    laneThings: { bucket: 10, farmer: 12 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'greenhouseRow', at: 'up' },
      { type: 'field', n: 5, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN, G], [YN, G], [M, G], [YN, M], [YN], [G]],
  },
  {
    // Peak 3: the windmill by the road in a sea of wheat, the one new thing of the ten.
    id: 15, setting: 'farm', role: 'peak', goal: { type: 'landmark', needs: [{ kind: 'windmill', n: 1 }] },
    clock: 40, startStep: 1, seed: 1515, half: 74, roads: [42], grows: WHEATLAND,
    laneThings: { bucket: 14, farmer: 16, cart: 6 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'farmstead', with: { windmill: [1, 1] } },
      { type: 'machineYard', at: 'trail', with: { shed: [3, 3], tractor: [2, 2] } },
      { type: 'yard', at: 'trail', with: { scarecrow: [0, 0] } },
      { type: 'field', n: 7, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN, MT], [YN, MT, H], [M, H], [YN, M, H], [M, H], [YN, H], [H]],
  },
  {
    // Relief: the pumpkin harvest, level 3's goal grown big, on the smallest map of the ten.
    id: 16, setting: 'farm', role: 'relief',
    goal: { type: 'mix', needs: [{ kind: 'crop', n: 60 }, { kind: 'fence', n: 14 }] },
    clock: 35, startStep: 1, seed: 1616, half: 40, grows: WHEATLAND,
    laneThings: { bucket: 6, farmer: 8 },
    patches: [
      { type: 'fencedField', at: 'start' },
      { type: 'fencedField', n: 5 },
      { type: 'field', n: 5, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN], [YN], [YN]],
  },
  {
    // A few farms far apart in deep woods, a house up the screen.
    id: 17, setting: 'farm', role: 'build',
    goal: { type: 'mix', needs: [{ kind: 'house', n: 4 }, { kind: 'shed', n: 8 }] },
    clock: 45, startStep: 1, seed: 1717, half: 76, spread: 1.3, roads: [-30], woods: true,
    laneThings: { bucket: 14, farmer: 14 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'housePlot', at: 'up' },
      { type: 'field', n: 6, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN, M, H], [YN, M, H], [M, H], [YN, M], [YN, H]],
  },
  {
    // The bigger village: houses along both roads, orchards behind them.
    id: 18, setting: 'farm', role: 'build',
    goal: { type: 'mix', needs: [{ kind: 'house', n: 7 }, { kind: 'farmer', n: 20 }] },
    clock: 45, startStep: 1, seed: 1818, half: 76, grows: ORCHARDS,
    laneThings: { bucket: 14, farmer: 20, cart: 4 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'housePlot', n: 6, at: 'hamlet' },
      { type: 'field', n: 7, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN, H], [YN, H], [YN, M], [M, H], [H]],
  },
  {
    // The big estate: glass and machines along two side roads, in corn.
    id: 19, setting: 'farm', role: 'build',
    goal: { type: 'mix', needs: [{ kind: 'greenhouse', n: 7 }, { kind: 'tractor', n: 7 }] },
    clock: 45, startStep: 1, seed: 1919, half: 68, roads: [-36, 36], grows: CORNLAND,
    laneThings: { bucket: 12, farmer: 14, cart: 2 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'greenhouseRow', at: 'up' },
      { type: 'field', n: 6, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN, MT, G], [YN, MT, G], [MT, G], [YN, MT], [YN, G], [M]],
  },
  {
    // Peak 4, the finale: the biggest map, farms on three roads; the barn and the silos, both at the last size step.
    id: 20, setting: 'farm', role: 'peak',
    goal: { type: 'landmark', needs: [{ kind: 'barn', n: 1 }, { kind: 'silo', n: 1 }] },
    clock: 45, startStep: 1, seed: 2020, half: 84, roads: [-46, 46], grows: FULL_MIX,
    laneThings: { bucket: 18, farmer: 20, cart: 3 },
    patches: [
      { type: 'field', at: 'start' },
      { type: 'farmstead', with: { silo: [1, 1], house: [0, 0] } },
      { type: 'machineYard', at: 'trail' },
      { type: 'yard', at: 'trail', with: { scarecrow: [0, 0] } },
      { type: 'field', n: 8, with: { scarecrow: [0, 1] } },
    ],
    holdings: [[YN, M, H], [M, H], [YN, M, H], [M, H], [YN, M, H], [YN, G], [M, H], [H]],
  },
];
