// How each kind looks in the grey box (TOR-T04 Goal: objects as coloured boxes and cylinders by size class). The sim
// knows only a kind's class (src/sim/kinds.ts); shapes, heights and colours are the view's. Synty models replace
// this table later; nothing else in the view knows a kind's look.
import { KINDS } from '../sim/kinds.ts';
import type { PatchType } from '../sim/levels.ts';

export type Shape = 'box' | 'cylinder';

/** One colour per size class, step 1 to 5: light to dark, warm to cool, so a bigger class reads as a new tier. */
export const CLASS_COLOR = [0xe8d75a, 0xe0903a, 0xc8483c, 0x4a78c8, 0x7a4ab0] as const;

const SHAPE: Record<string, Shape> = {
  farmer: 'cylinder', crop: 'cylinder', bucket: 'cylinder', scarecrow: 'cylinder', silo: 'cylinder',
  fence: 'box', crate: 'box', tractor: 'box', cart: 'box', shed: 'box', house: 'box', greenhouse: 'box', barn: 'box',
};

/** Height over footprint radius, per kind: people and the silo stand tall, fences and crops low. */
const HEIGHT: Record<string, number> = {
  farmer: 3.2, crop: 1.2, bucket: 1.4, fence: 1.0, crate: 1.4, scarecrow: 2.6, tractor: 1.2, cart: 1.0, shed: 1.3,
  house: 1.4, greenhouse: 1.0, barn: 1.5, silo: 4.0,
};

export interface Look {
  shape: Shape;
  /** Height over the footprint radius. */
  height: number;
  color: number;
}

export const LOOKS: readonly Look[] = KINDS.map((k) => ({
  shape: SHAPE[k.id] ?? 'box',
  height: HEIGHT[k.id] ?? 1.2,
  color: CLASS_COLOR[k.cls - 1],
}));

/** The goal's things are drawn in this colour, no class's, so they stand out from the other things of their class
 * (TOR-T04 chat 3, a grey box placeholder; the final goal marker is a look for a pick round). */
export const GOAL_COLOR = 0xffffff;
export const goalCss = `#${GOAL_COLOR.toString(16).padStart(6, '0')}`;

/** The ground's flat tints (TOR-T08-Q4): the grass, the ground past the world's edge, the lanes and one per patch type,
 * as they show on screen (the ground is drawn unlit). Colours from the user's ground references, ref-6 to ref-8
 * (TOR-T10-Q6), kept muted so the size classes' colours stay the brightest things on screen. */
export interface GroundTints {
  grass: number;
  outside: number;
  lane: number;
  patch: Record<PatchType, number>;
}

/** The sheet's palettes (TOR-T10 chat 4), one per reference and B with a stone court; the user picks one. */
export const GROUND_PALETTES: Record<'A' | 'B' | 'C' | 'D', GroundTints> = {
  // A, bright lawn (ref-6): fresh green grass, warm soil, pale paving and gravel.
  A: {
    grass: 0x7a9e36, outside: 0x4a6a20, lane: 0xc9c2b0,
    patch: { field: 0x8c6c46, fencedField: 0x7d5f3c, yard: 0xaba092, machineYard: 0x8a887a, housePlot: 0x93bb4c,
      greenhouseRow: 0xbdbab0, farmstead: 0xa49a84 },
  },
  // B, castle court (ref-7): deep green lawn, sandy gravel, a muted brick drive round the farmstead.
  B: {
    grass: 0x4d7330, outside: 0x22401c, lane: 0xd2bd8c,
    patch: { field: 0x77653f, fencedField: 0x6a5a38, yard: 0xa89e80, machineYard: 0x8a826b, housePlot: 0x6a9430,
      greenhouseRow: 0xc9b58a, farmstead: 0x96604a },
  },
  // C, cottage yard (ref-8): lush mid green, dark soil, grey-green cobbles, sandy lanes.
  C: {
    grass: 0x5e8239, outside: 0x2c5321, lane: 0xcaaf6d,
    patch: { field: 0x5a4a30, fencedField: 0x4f4129, yard: 0x75866a, machineYard: 0x999e7c, housePlot: 0x4c7428,
      greenhouseRow: 0x9e7f47, farmstead: 0x6d7e61 },
  },
  // D, B with a pale stone court: B's brick (and C's cobbles) sit at 1.1 to 1 against the red class's things.
  D: {
    grass: 0x4d7330, outside: 0x22401c, lane: 0xd2bd8c,
    patch: { field: 0x77653f, fencedField: 0x6a5a38, yard: 0xa89e80, machineYard: 0x8a826b, housePlot: 0x6a9430,
      greenhouseRow: 0xc9b58a, farmstead: 0xb0aa98 },
  },
};

/** CSS colour of a size class, for the HUD's goal chips. */
export const classCss = (cls: number): string => `#${CLASS_COLOR[cls - 1].toString(16).padStart(6, '0')}`;
