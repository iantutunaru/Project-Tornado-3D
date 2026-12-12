// A stand for TOR-T32's frame measures on the phone. `&stand` keeps the saucer where `&stage=` put it: a finger on the glass
// steers nothing (TOR-T21 round 2's R2 stood for 2 s only, since the finger flew it), and a round's frames file names the
// saucer's spot on every frame, so a reader can show that it stood. `&walk=<s>` stands at each of the level's scan spots
// for that long, the biggest saucer's view laid over the map in a grid (the heaviest view is found by measuring it, not
// taken from level 6). `&seq=<k>` plays row k of a list of stands (`STAND_ROWS`) and goes on to row k + 1 by itself, so
// the phone lies on the table through the whole list. Nothing here touches the sim's rules: a stand only puts the saucer
// somewhere and never starts the clock. No DOM here.

import { MAX_STEP } from '../sim/tuning.ts';

export interface StandRow {
  /** Names the round's file (`<round>-<name>`). */
  name: string;
  /** The row's own link parameters, added to the link's. */
  q: string;
  /** Seconds to stand before the next row; a walk row ends when its spots are done. */
  hold?: number;
}

/** Seconds a stand waits after the level is ready before it counts: the load's slow seconds (35, 37 fps in TOR-T21 round 2's
 * first try) are behind it. A `hold` counts from the page's ready. */
export const SETTLE_S = 5;
/** Seconds at each spot of a walk; the first `SPOT_SETTLE_S` of it a reader leaves out. */
export const WALK_S = 3;
export const SPOT_SETTLE_S = 0.5;
/** The share of the map's half the scan's grid spans: the saucer's middle stays this far in from the wall. */
export const SCAN_SPAN = 0.85;

/** The stand in the heaviest view measured so far (TOR-T21 round 2: level 6, the biggest saucer at (-20, 30)). */
const AT6 = 'level=6&stage=-20,30,5';
/** 36 s: 30 s counted after the settle, and 1 s to spare. */
const HOLD = 36;
/** The game as it shipped before round 2's methods became its default (TOR-T32-Q12): round 1's and round 2's rows name it, so
 * they measure what they measured then. */
const BEFORE = 'cull=off&faces=both';

/**
 * Round 1's list (TOR-T32): the look as it ships at level 6's stand, then the same stand with one part left out each,
 * the look as it ships again (the noise, A, B, A), every level's scan, and the look as it ships a third time (the phone's
 * heat over the round). Every row with `BEFORE`: the game as it shipped then.
 */
export const STAND_ROWS: readonly StandRow[] = ([
  { name: 'a', q: AT6, hold: HOLD },
  { name: 'ratio', q: `${AT6}&ratio=1.5`, hold: HOLD },
  { name: 'aa', q: `${AT6}&aa=0`, hold: HOLD },
  { name: 'ground', q: `${AT6}&hide=ground`, hold: HOLD },
  { name: 'scenery', q: `${AT6}&hide=scenery`, hold: HOLD },
  { name: 'things', q: `${AT6}&hide=things`, hold: HOLD },
  { name: 'moving', q: `${AT6}&hide=moving`, hold: HOLD },
  { name: 'cast', q: `${AT6}&cast=0`, hold: HOLD },
  { name: 'see', q: `${AT6}&see=0`, hold: HOLD },
  { name: 'a2', q: AT6, hold: HOLD },
  ...Array.from({ length: 20 }, (_, i) => ({ name: `scan${String(i + 1).padStart(2, '0')}`, q: `level=${i + 1}&stage=0,0,${MAX_STEP}&walk=${WALK_S}` })),
  { name: 'a3', q: AT6, hold: HOLD },
] as StandRow[]).map((r) => ({ ...r, q: `${r.q}&${BEFORE}` }));

/** Both of round 2's methods (TOR-T32-Q2, Q8, Q9): the things off screen not sent, by the list, and the back faces off. */
const BOTH = 'cull=list&faces=front';
/** Round 1's slowest scan spot of each level that had one under 58 (TOR-T32-Q11; round 1's Results, `docs/research/t32/spots.json`). */
const SLOWEST: readonly [level: number, x: number, z: number][] = [
  [6, 15, -15], [8, -15, 44], [10, 15, -15], [13, 48, 16], [14, 0, 34], [15, 16, 47], [17, -16, 16], [18, 16, -48], [19, -43, 43],
  [20, 18, 18],
];
const holdAt = ([level, x, z]: readonly [number, number, number]): StandRow =>
  ({ name: `h${String(level).padStart(2, '0')}`, q: `level=${level}&stage=${x},${z},${MAX_STEP}&${BOTH}`, hold: HOLD });

/**
 * Round 2's list (TOR-T32-Q2 to Q11), in Safari: level 6's stand as it shipped then, with each method alone and with both, and
 * as it shipped again (A, B, A); every level's scan with both methods on; 30 s holds with both on at the slowest spots of
 * round 1; the look as it shipped a third time. Row 0's frames head says whether the GPU timer answers (TOR-T32-Q7). Round 2
 * also ran `chunk` and `chunkfront` after `list` and `front` (their files are in docs/sessions/frames); the chunk way's code
 * went after it (TOR-T32-Q12), so those two rows went from the list.
 */
export const ROUND2_ROWS: readonly StandRow[] = [
  { name: 'a', q: `${AT6}&${BEFORE}`, hold: HOLD },
  { name: 'list', q: `${AT6}&cull=list&faces=both`, hold: HOLD },
  { name: 'front', q: `${AT6}&cull=off&faces=front`, hold: HOLD },
  { name: 'listfront', q: `${AT6}&${BOTH}`, hold: HOLD },
  { name: 'a2', q: `${AT6}&${BEFORE}`, hold: HOLD },
  ...Array.from({ length: 20 }, (_, i) => ({ name: `scan${String(i + 1).padStart(2, '0')}`, q: `level=${i + 1}&stage=0,0,${MAX_STEP}&walk=${WALK_S}&${BOTH}` })),
  ...SLOWEST.map(holdAt),
  { name: 'a3', q: `${AT6}&${BEFORE}`, hold: HOLD },
];

/** Round 2's short list in Chrome (TOR-T32-Q10): level 6's stand as it shipped then and with both methods, the holds at round
 * 1's three slowest spots (levels 13 and 6, and level 20 of the three at 55), and the look as it shipped again. */
export const ROUND2_CHROME_ROWS: readonly StandRow[] = [
  { name: 'a', q: `${AT6}&${BEFORE}`, hold: HOLD },
  { name: 'listfront', q: `${AT6}&${BOTH}`, hold: HOLD },
  ...SLOWEST.filter(([level]) => level === 13 || level === 6 || level === 20).map(holdAt),
  { name: 'a2', q: `${AT6}&${BEFORE}`, hold: HOLD },
];

/** The list a link plays: `&rows=2` round 2's, `&rows=2c` its Chrome list, else round 1's. */
export function standRows(link: URLSearchParams): readonly StandRow[] {
  const r = link.get('rows');
  return r === '2' ? ROUND2_ROWS : r === '2c' ? ROUND2_CHROME_ROWS : STAND_ROWS;
}

/**
 * The link's parameters with row `seq`'s added (a row's value wins over the link's) and the round named after the row;
 * the parameters as they are when there is no `seq` or no such row.
 */
export function standParams(link: URLSearchParams, rows: readonly StandRow[] = standRows(link)): URLSearchParams {
  const out = new URLSearchParams(link);
  const k = seqIndex(link, rows);
  if (k < 0) return out;
  for (const [key, value] of new URLSearchParams(rows[k].q)) out.set(key, value);
  out.set('stand', '');
  const round = link.get('round');
  if (round) out.set('round', `${round}-${rows[k].name}`);
  return out;
}

/** Row `seq` of the link, or -1. */
export function seqIndex(link: URLSearchParams, rows: readonly StandRow[] = standRows(link)): number {
  const raw = link.get('seq');
  if (raw === null || !/^\d+$/.test(raw)) return -1;
  const k = Number(raw);
  return k < rows.length ? k : -1;
}

/** The search string of the next row's page (the same link with `seq` one on), or null after the last row. */
export function nextSeq(search: string, list?: readonly StandRow[]): string | null {
  const link = new URLSearchParams(search);
  const rows = list ?? standRows(link);
  const k = seqIndex(link, rows);
  if (k < 0 || k + 1 >= rows.length) return null;
  link.set('seq', String(k + 1));
  return `?${link.toString()}`;
}

/** Seconds a walk of `walk` seconds a spot stands at each, or NaN for anything that is not a number of seconds from 1 to 60. */
export function readWalk(raw: string | null): number {
  const s = Number(raw);
  return raw !== null && raw !== '' && Number.isFinite(s) && s >= 1 && s <= 60 ? s : NaN;
}

/**
 * The scan's spots on a map of half width `half`: a k by k grid over the middle `SCAN_SPAN` of the map, k the fewest
 * that keeps neighbours no further apart than `view` (the biggest saucer's view radius), at least 1. Rows from the top
 * of the screen (-z) down, each from left to right; whole metres.
 */
export function scanSpots(half: number, view: number): [number, number][] {
  const span = 2 * half * SCAN_SPAN;
  const k = Math.max(1, Math.ceil(span / view));
  const at = (i: number) => Math.round(-span / 2 + ((i + 0.5) * span) / k);
  const out: [number, number][] = [];
  for (let r = 0; r < k; r++) for (let c = 0; c < k; c++) out.push([at(c), at(r)]);
  return out;
}

/** The frames file's scene for a stand: the saucer's spot and size as the sim holds them. */
export function standScene(x: number, z: number, step: number): string {
  return `stand ${Math.round(x * 100) / 100},${Math.round(z * 100) / 100},${step}`;
}
