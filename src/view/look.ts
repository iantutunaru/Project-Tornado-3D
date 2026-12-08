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

/** The ground's palette (TOR-T10-Q9): palette D of the sheet (art/sheets/TOR-T10-ground-tints.png), the castle court's
 * deep green lawn and sandy gravel (ref-7), with a dark slate court (TOR-T10-Q14, art/sheets/TOR-T10-court.png): on
 * rendered pixels the goal's lit wall stands 5.0 to 6.3:1 on it where D's pale stone gave 1.1 to 1.4:1. */
export const GROUND: GroundTints = {
  grass: 0x4d7330, outside: 0x22401c, lane: 0xd2bd8c,
  patch: { field: 0x77653f, fencedField: 0x6a5a38, yard: 0xa89e80, machineYard: 0x8a826b, housePlot: 0x6a9430,
    greenhouseRow: 0xc9b58a, farmstead: 0x3e403b },
};

/** CSS colour of a size class, for the HUD's goal chips. */
export const classCss = (cls: number): string => `#${CLASS_COLOR[cls - 1].toString(16).padStart(6, '0')}`;
