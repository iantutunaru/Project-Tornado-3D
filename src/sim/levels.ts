// The level table (rules.md section 5; TOR-T04-Q7: the Farm's 10 levels in the grey box, the city's wait for pick
// round 1). One row a level; the placement script (place.ts) turns a row into objects. More levels are more rows.
// Clocks are fitted by the bite batch (`npm run bite -- --fit`, 200 seeds, TOR-T04 run log, chat 2): levels 1 to 3 at
// 1.4 times the middle bot's slowest win, levels 4 and 5 at its 90th percentile, from level 6 at its 72nd. Counts
// and world sizes are starting guesses, except the layouts the batch picked: levels 6, 8 and 9's seeds and level
// 9's half width (chat 2).
// Goals come in one type at a time, then mixed (rules.md section 4): collect (a), mix (b), landmark (c).

export type GoalType = 'collect' | 'mix' | 'landmark';

export interface Need {
  kind: string;
  n: number;
}

export interface LevelRow {
  id: number;
  setting: 'farm' | 'city';
  goal: { type: GoalType; needs: Need[] };
  /** The clock, seconds. */
  clock: number;
  /** The size step the saucer starts at. */
  startStep: number;
  /** The placement script's seed: the same row always gives the same layout. */
  seed: number;
  /** Half the world's width, metres: the world is a square centred on the start. */
  half: number;
  /** How many of each kind the placement script puts down. */
  counts: Record<string, number>;
  /** Kinds placed in the outer part of the world only (FAR_FROM_START of the half width out), so the goal's things
   * have to be looked for. */
  far?: string[];
}

export const LEVELS: readonly LevelRow[] = [
  {
    // Teaches without text: beam up 5 farmers, a generous clock, only step 1 things near the start (rules.md 5).
    id: 1, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 5 }] },
    clock: 40, startStep: 1, seed: 101, half: 22, far: ['farmer'],
    counts: { farmer: 9, crop: 40, bucket: 10 },
  },
  {
    id: 2, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'crate', n: 6 }] },
    clock: 30, startStep: 1, seed: 202, half: 28, far: ['crate'],
    counts: { farmer: 18, crop: 56, bucket: 12, crate: 12, fence: 16 },
  },
  {
    id: 3, setting: 'farm', goal: { type: 'mix', needs: [{ kind: 'crop', n: 12 }, { kind: 'fence', n: 8 }] },
    clock: 40, startStep: 1, seed: 303, half: 32, far: ['fence'],
    counts: { farmer: 18, crop: 64, bucket: 12, crate: 14, fence: 16, scarecrow: 4, cart: 4 },
  },
  {
    id: 4, setting: 'farm', goal: { type: 'landmark', needs: [{ kind: 'barn', n: 1 }] },
    clock: 44, startStep: 1, seed: 404, half: 56,
    counts: { farmer: 30, crop: 96, bucket: 20, crate: 22, fence: 30, scarecrow: 8, tractor: 7, cart: 7,
      shed: 7, house: 6, greenhouse: 3, barn: 1 },
  },
  {
    id: 5, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'tractor', n: 4 }] },
    clock: 31, startStep: 1, seed: 505, half: 44, far: ['tractor'],
    counts: { farmer: 26, crop: 80, bucket: 16, crate: 20, fence: 26, scarecrow: 6, tractor: 6, cart: 6, shed: 5 },
  },
  {
    id: 6, setting: 'farm', goal: { type: 'mix', needs: [{ kind: 'farmer', n: 10 }, { kind: 'shed', n: 3 }] },
    clock: 57, startStep: 1, seed: 616, half: 46, far: ['shed'],
    counts: { farmer: 26, crop: 84, bucket: 16, crate: 20, fence: 26, scarecrow: 6, tractor: 6, cart: 6, shed: 5 },
  },
  {
    id: 7, setting: 'farm', goal: { type: 'landmark', needs: [{ kind: 'silo', n: 1 }] },
    clock: 47, startStep: 1, seed: 707, half: 58,
    counts: { farmer: 32, crop: 100, bucket: 20, crate: 22, fence: 30, scarecrow: 8, tractor: 7, cart: 7,
      shed: 7, house: 5, greenhouse: 5, silo: 1 },
  },
  {
    id: 8, setting: 'farm', goal: { type: 'mix', needs: [{ kind: 'house', n: 3 }, { kind: 'cart', n: 4 }] },
    clock: 50, startStep: 1, seed: 818, half: 54, far: ['house'],
    counts: { farmer: 30, crop: 96, bucket: 20, crate: 22, fence: 30, scarecrow: 8, tractor: 7, cart: 6,
      shed: 7, house: 5, greenhouse: 3 },
  },
  {
    id: 9, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'greenhouse', n: 4 }] },
    clock: 50, startStep: 1, seed: 919, half: 64, far: ['greenhouse'],
    counts: { farmer: 30, crop: 96, bucket: 20, crate: 22, fence: 30, scarecrow: 8, tractor: 7, cart: 7,
      shed: 7, house: 4, greenhouse: 6 },
  },
  {
    id: 10, setting: 'farm', goal: { type: 'landmark', needs: [{ kind: 'barn', n: 1 }] },
    clock: 46, startStep: 1, seed: 1010, half: 62,
    counts: { farmer: 34, crop: 110, bucket: 22, crate: 24, fence: 34, scarecrow: 8, tractor: 8, cart: 8,
      shed: 8, house: 6, greenhouse: 5, silo: 1, barn: 1 },
  },
];
