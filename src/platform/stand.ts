// A stand for TOR-T32's frame measures on the phone. `&stand` keeps the saucer where `&stage=` put it: a finger on the glass
// steers nothing (TOR-T21 round 2's R2 stood for 2 s only, since the finger flew it), and a round's frames file names the
// saucer's spot on every frame, so a reader can show that it stood. `&walk=<s>` stands at each of the level's scan spots
// for that long, the view of the size it stands at laid over the map in a grid (the heaviest view is found by measuring it,
// not taken from level 6). `&seq=<k>` plays row k of a list of stands (`STAND_ROWS`) and goes on to row k + 1 by itself, so
// the phone lies on the table through the whole list. Nothing here touches the sim's rules: a stand only puts the saucer
// somewhere and never starts the clock. The played stand (`&played`, main.ts) is the one exception: it puts a sim the bot
// has played back to waiting for its first move, so a thing still rising at that moment hangs where it was for the whole
// stand, a picture play never shows (rounds 3 and 4 were measured so). No DOM here.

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
 * first try) are behind it. A `hold` counts from the page's ready, in a played row from the bot's stop. */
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

/** Round 3's played stands (TOR-T32-Q15): the low bot plays each level up to its biggest size in play, then the stand. */
const PLAYED = 'played';
/** Round 3's 30 s holds: the level's heaviest scan spot after the low bot's default run (seed 0), by the triangles counted
 * headless (`docs/research/t32/played_scan.mjs`, TOR-T32 chat 7), heaviest first, at the levels over 430k after level 6's
 * (which `a` and `a2` hold): level 20 581k, 18 561k, 13 453k, 19 438k. */
export const HOLDS3: readonly [level: number, x: number, z: number][] = [[20, 18, 18], [18, -16, 48], [13, 26, 26], [19, -14, 43]];
/** Level 6's heaviest scan spot after the low bot (465k, seed 0): round 3's first and last rows, the phone's heat between them. */
const AT6_PLAYED = 'level=6&stage=-15,45&played';
const playedHold = ([level, x, z]: readonly [number, number, number]): StandRow =>
  ({ name: `h${String(level).padStart(2, '0')}`, q: `level=${level}&stage=${x},${z}&${PLAYED}`, hold: HOLD });

/**
 * Round 3's list (TOR-T32-Q15, TOR-Q60), in Safari, the game's defaults: level 6's heaviest spot after the low bot played; every
 * level's scan after the low bot played up to the level's biggest size; 30 s holds at the heaviest of those spots; level 6 again.
 * Each row's bot play is also a flight that starts at once, the cards drawn during the load.
 */
export const ROUND3_ROWS: readonly StandRow[] = [
  { name: 'a', q: AT6_PLAYED, hold: HOLD },
  ...Array.from({ length: 20 }, (_, i) => ({ name: `scan${String(i + 1).padStart(2, '0')}`, q: `level=${i + 1}&${PLAYED}&walk=${WALK_S}` })),
  ...HOLDS3.map(playedHold),
  { name: 'a2', q: AT6_PLAYED, hold: HOLD },
];

/** Round 3's short list in Chrome: level 6's played stand, the holds at the three heaviest spots, level 6's again. */
export const ROUND3_CHROME_ROWS: readonly StandRow[] = [
  ROUND3_ROWS[0],
  ...HOLDS3.slice(0, 3).map(playedHold),
  ROUND3_ROWS.at(-1)!,
];

/** Round 4's 30 s holds (TOR-T32 chat 12): round 3's four heaviest spots after the low bot, seed 0, its two misses among
 * them, now drawn with the lighter models at the biggest size (TOR-T32-Q19, Q20); heaviest first by chat 11's count: level 20
 * (18, 18) 496,640 triangles and (18, 54) 488,547, level 18 (-16, 48) 481,725 and (-16, 16) 475,633. */
export const HOLDS4: readonly [name: string, level: number, x: number, z: number][] = [
  ['h20a', 20, 18, 18], ['h20b', 20, 18, 54], ['h18a', 18, -16, 48], ['h18b', 18, -16, 16],
];

/**
 * Round 4's list, the same in Safari and Chrome, the game's defaults: level 6's played stand (round 3's `a`, the phone's heat
 * and the rounds' noise), the holds at the four spots after the low bot played the level (its played stand), level 6
 * again. Level 20's holds are also a flight through the step-up to the biggest size (the bot stops on reaching it); at level
 * 18 the bot stops at size 4 with two goal things left and the stand puts the saucer at the biggest size.
 */
export const ROUND4_ROWS: readonly StandRow[] = [
  ROUND3_ROWS[0],
  ...HOLDS4.map(([name, level, x, z]) => ({ name, q: `level=${level}&stage=${x},${z}&${PLAYED}`, hold: HOLD })),
  ROUND3_ROWS.at(-1)!,
];

/** The list a link plays: `&rows=4` round 4's (both browsers), `&rows=3` round 3's, `&rows=3c` its Chrome list, `&rows=2`
 * round 2's, `&rows=2c` its Chrome list, else round 1's. */
export function standRows(link: URLSearchParams): readonly StandRow[] {
  const r = link.get('rows');
  return r === '4' ? ROUND4_ROWS : r === '3' ? ROUND3_ROWS : r === '3c' ? ROUND3_CHROME_ROWS : r === '2' ? ROUND2_ROWS
    : r === '2c' ? ROUND2_CHROME_ROWS : STAND_ROWS;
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
 * that keeps neighbours no further apart than `view` (the view radius of the size the saucer stands at), at least 1. Rows from the top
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

/**
 * The played stand (TOR-T32-Q15): with `&played` the test bot (`&bot=`, the low one by default) plays the level until the
 * saucer first reaches the biggest size the level reaches in play, then play stops where it stands and the saucer stands at
 * `&stage=`'s spot (its step, if any, is not read), so what the bot lifted by then is gone from the stand. The size by level:
 * the most any run reached in `docs/research/t32/steps_20seeds.txt` (20 seeds, three skills, with and without the expected
 * upgrades, TOR-T32 chat 6). `&played=<n>` asks for another size.
 */
export const PLAYED_STEP: readonly number[] = [2, 3, 3, 4, 4, 5, 4, 4, 4, 5, 3, 4, 4, 4, 5, 3, 5, 5, 5, 5];
/** Play stops this many goal things short of the win, counted by `goalInReach`, if the size was not reached by then: the level
 * never ends under the stand (two lifted on one tick end it at most). The low bot often wins short of the level's biggest size (level 4 never reached 4). */
export const PLAYED_SPARE = 2;
/** Seconds of play after which the bot stops whatever it reached (the bot reached its size in 20 to 56 s headless). */
export const PLAYED_MAX_S = 300;

/** The size a played stand plays up to at `level`: `&played=<n>` if it names a size, else the level's from `PLAYED_STEP`. */
export function playedStep(level: number, raw: string | null): number {
  const n = Number(raw);
  if (raw !== null && raw !== '' && Number.isInteger(n) && n >= 1 && n <= MAX_STEP) return n;
  return PLAYED_STEP[Math.min(PLAYED_STEP.length, Math.max(1, level)) - 1];
}

/** The goal things left that could still be lifted now, or Infinity while any goal left needs a bigger saucer: the level cannot
 * be won on the next tick then (a goal of one big thing, as level 6's barn, waits for the biggest size). */
export function goalInReach(goals: readonly { cls: number; left: number }[], step: number): number {
  let n = 0;
  for (const g of goals) {
    if (g.left <= 0) continue;
    if (g.cls > step) return Infinity;
    n += g.left;
  }
  return n;
}

/** Why the played stand's bot stops now, or null while it plays on: the size reached, the goal down to its spare, or the time up. */
export function playedStop(step: number, to: number, goalLeft: number, seconds: number): 'size' | 'goal' | 'time' | null {
  if (step >= to) return 'size';
  if (goalLeft <= PLAYED_SPARE) return 'goal';
  if (seconds >= PLAYED_MAX_S) return 'time';
  return null;
}

/** The frames file's scene for a stand: the saucer's spot and size as the sim holds them. */
export function standScene(x: number, z: number, step: number): string {
  return `stand ${Math.round(x * 100) / 100},${Math.round(z * 100) / 100},${step}`;
}
