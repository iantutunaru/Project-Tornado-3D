// The view's colours. The kinds are drawn as Synty models since TOR-T12 (src/view/models.ts, the bundle of
// tools/synty_build.py); the grey box's boxes and cylinders by size class are gone. The class colours stay for the
// HUD's goal chips.
import type { PatchType } from '../sim/levels.ts';

/** One colour per size class, step 1 to 5: light to dark, warm to cool, so a bigger class reads as a new tier. */
export const CLASS_COLOR = [0xe8d75a, 0xe0903a, 0xc8483c, 0x4a78c8, 0x7a4ab0] as const;

/** The goal's colour: the HUD chip's dot, and the ring on the ground under each goal thing, a stand-in until sheet 3
 * picks the goal marker (TOR-T12-Q6; the grey box drew the goal's things white, TOR-T04 chat 3). */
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
