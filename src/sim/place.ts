// The placement script (rules.md section 5; docs/research/map-rules.md, TOR-T17, TOR-T21): a level row lists patches and
// holdings; each patch's template gives its things and its footprint, farmMap.ts lays the roads and puts the footprints
// along them, and this puts the things on the ground. Same row, same layout.
// Order (sim-patterns: order is a rule): the plans in the row's order; the map; each plot's things in the map's order and
// its template's; then the things along the roads; last the yards' scarecrows into the fields. A thing that would overlap
// one placed before it is dropped, so the counts a row gets are what `place` returns (the lane things move along the roads instead, so each row gets its
// `laneThings`); the tests and `layoutErrors` check them against the goal and the growth budget (placement rule 7).
// Coordinates: x across the screen, z down it (the camera never turns, so up the screen is minus z; sight.ts).
import { farmMap, fillers, ROAD_WIDTH, roadRect, SETBACK, HOUSE_SETBACK, type Filler, type Lot, type LotRole, type Plot } from './farmMap.ts';
import { KINDS, kindIndex } from './kinds.ts';
import type { LevelRow, PatchSpec, PatchType } from './levels.ts';
import { rng, type Rng } from './rng.ts';
import type { Lane, Rect } from './roads.ts';
import { yaws } from './turn.ts';
import { MAX_STEP, TUNING, radiusOf, type Tuning } from './tuning.ts';

export interface Placed {
  /** Index into KINDS. */
  kind: number;
  x: number;
  z: number;
  /** Its turn about the vertical axis, radians (turn.ts; 0 when left out): the view draws it so, and a building's walls
   * stand so in the sim (TOR-T20-Q7). */
  yaw?: number;
}

/** A plot on the ground: its type, its footprint and the way its front faces, a unit axis vector toward its road. The
 * ground tints, the things' turns and the dressing read it. */
export interface PatchRect extends Rect {
  type: PatchType;
  fx: number;
  fz: number;
  /** The part of a field that grows something the beam cannot lift (TOR-T21-Q1, Q5), for the view to draw: corn behind
   * the row's crops; corn, wheat or bare furrows over a whole field with nothing to lift. */
  fill?: Rect & { kind: Filler };
}

export type { Lane, LaneClass } from './roads.ts';

export interface Layout {
  /** The things: each patch's, then the lane things from `laneFrom` on. */
  objects: Placed[];
  laneFrom: number;
  patches: PatchRect[];
  lanes: Lane[];
  /** The strips of trees behind and beside the farmstead (M5), for the view. */
  windbreak: Rect[];
}

/** Placement rule 7: a landmark level holds its growth budget within this of the start, metres (times the row's spread):
 * the house plots' ring before TOR-T21. */
const BUDGET_REACH = 48;
/** The ground round a template's things inside its plot, metres: the buckets at its front, the farmers at its sides. */
const MARGIN = 1;
/** The same at a field's two sides, where no thing stands past the crops. */
const FIELD_SIDE = 0.3;
/** Crops in a row across a field: what a strip (farmMap.ts, STRIP) holds at the crops' spacing (TOR-T21-Q1). */
const PER_ROW = 6;
/** Open ground between a field's last thing and the corn behind it, metres: the farmers' room. */
const AISLE = 1.4;
/** Gap between two things' footprints, metres (as before the patches). */
export const GAP = 0.4;
/** Jitter on a template's rows and lines, metres (rule 5: up to 0.3): each item moves up to this along u and v. */
export const JITTER = 0.15;
/** The things along the roads: none within this of the start, metres. */
const LANE_END = 3;

// ---- Templates: a patch type's things in local coordinates, u across its front (-w/2 to w/2), v from its front
// edge (0) to its back (d). Rows and lines sit at fixed slots; loose things (farmers, buckets, a scarecrow, crates
// round machines) are scattered in a zone, each kept clear of the patch's things placed before it.

export interface Item { kind: string; u: number; v: number }
interface Zone { u0: number; u1: number; v0: number; v1: number }
export interface Plan { w: number; d: number; items: Item[]; loose: { kind: string; n: number; zone: Zone }[] }

type Ranges = Record<string, [number, number]>;
/** A kind's footprint radius by its id, metres (tuning.ts `kindRadius`): the templates space their slots by it. */
type Size = (kind: string) => number;

const pick = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const count = (r: Rng, ranges: Ranges, kind: string, dflt: [number, number]) => {
  const [lo, hi] = ranges[kind] ?? dflt;
  return pick(r, lo, hi);
};

/** Crops in straight rows over a w by d area starting at (u0, v0). */
function cropRows(n: number, u0: number, v0: number, w: number, d: number, rows: number): Item[] {
  const out: Item[] = [];
  const per = Math.ceil(n / rows);
  for (let k = 0; k < n; k++) {
    const row = Math.floor(k / per);
    const col = k % per;
    out.push({ kind: 'crop', u: u0 + ((col + 0.5) * w) / per, v: v0 + ((row + 0.5) * d) / rows });
  }
  return out;
}

// The spacing (TOR-T20-Q11): every fixed spot is worked out from the kinds' radii, so no template sets two of its things
// where they could overlap even when the jitter moves both toward each other (src/sim/templates.test.ts); place.ts
// would drop the second. A fence line keeps its look with fewer panels.

/** The least distance between two things' centres in one line of a template: their radii, the gap, and the jitter of
 * both toward each other. */
const apart = (s: Size, a: string, b: string) => s(a) + s(b) + GAP + 2 * JITTER;
/** How far the end of one line stands off the start of another along both axes, at a corner, for the two things to be
 * `apart` at the worst jitter along both (a centimetre spare for rounding). */
const corner = (s: Size, a: string, b: string) => (apart(s, a, b) - 2 * JITTER) / Math.SQRT2 + 2 * JITTER + 0.01;

/** A field's block of crops (TOR-T21-Q1): rows across the strip, dense, at its road end. */
function cropBlock(n: number, s: Size): { rows: number; w: number; d: number } {
  const cp = apart(s, 'crop', 'crop');
  const rows = Math.max(2, Math.ceil(n / PER_ROW));
  return { rows, w: PER_ROW * cp, d: rows * cp };
}

function field(r: Rng, g: Ranges, s: Size): Plan {
  const n = count(r, g, 'crop', [12, 24]);
  const { rows, w, d } = cropBlock(n, s);
  const items = cropRows(n, -w / 2, 0, w, d, rows);
  // A scarecrow among the crops where the row asks for one (TOR-T22-Q9), in the middle between the first two rows, in place
  // of the crops it would touch (between two columns of six, on the middle one of five).
  if (g.scarecrow && count(r, g, 'scarecrow', [0, 0])) {
    const it: Item = { kind: 'scarecrow', u: 0, v: d / rows };
    const room = apart(s, 'crop', 'scarecrow');
    const kept = items.filter((c) => Math.hypot(Math.max(0, Math.abs(c.u - it.u) - 2 * JITTER), Math.max(0, Math.abs(c.v - it.v) - 2 * JITTER)) >= room - 2 * JITTER);
    items.splice(0, items.length, it, ...kept);
  }
  return {
    w, d, items,
    loose: [
      // In front of the crops and behind them, never in the corn (AISLE).
      { kind: 'farmer', n: count(r, g, 'farmer', [1, 3]), zone: { u0: -w / 2 + 0.2, u1: w / 2 - 0.2, v0: -0.9, v1: d + 1 } },
      { kind: 'bucket', n: count(r, g, 'bucket', [0, 2]), zone: { u0: -w / 2, u1: w / 2, v0: -1, v1: -0.3 } },
    ],
  };
}

function fencedField(r: Rng, g: Ranges, s: Size): Plan {
  const n = count(r, g, 'crop', [12, 20]);
  const { rows, w, d } = cropBlock(n, s);
  const cp = apart(s, 'crop', 'crop');
  const fp = apart(s, 'fence', 'fence');
  // The front fences at v -0.2; the crops' first row (half a row's pitch or more inside their area) a crop and a fence
  // apart from them, and the back fences as far past the last row.
  const front = -0.2;
  const v0 = front + apart(s, 'crop', 'fence') - cp / 2;
  const back = v0 + d + apart(s, 'crop', 'fence') - cp / 2;
  const items = cropRows(n, -w / 2, v0, w, d, rows);
  // Fences along the back, then along the front with a gap in the middle (the road side, F4).
  const fences = count(r, g, 'fence', [4, 8]);
  const slots: [number, number][] = [];
  const per = Math.floor(w / fp) + 1;
  const line = Array.from({ length: per }, (_, k) => -((per - 1) * fp) / 2 + k * fp);
  for (const u of line) slots.push([u, back]);
  const fronts = [...line].sort((a, b) => Math.abs(b) - Math.abs(a) || a - b);
  for (const u of fronts.slice(0, per - 2)) slots.push([u, front]);
  for (let k = 0; k < Math.min(fences, slots.length); k++) items.push({ kind: 'fence', u: slots[k][0], v: slots[k][1] });
  return {
    w, d: back + 0.4, items,
    loose: [
      { kind: 'farmer', n: count(r, g, 'farmer', [1, 2]), zone: { u0: -w / 2 + 0.2, u1: w / 2 - 0.2, v0: -0.9, v1: 0.8 } },
      { kind: 'bucket', n: count(r, g, 'bucket', [0, 2]), zone: { u0: -1, u1: 1, v0: -1, v1: 0 } },
    ],
  };
}

function yard(r: Rng, g: Ranges, s: Size): Plan {
  // Fences round three sides, open to the lane (a U): three along the back, then the sides from the back, each side's
  // first a corner off the back's end; deep enough for three a side.
  const fp = apart(s, 'fence', 'fence');
  const c = corner(s, 'fence', 'fence');
  const side = fp + c;
  const d = c + 2 * fp + 1;
  const w = 2 * side;
  const items: Item[] = [];
  const slots: [number, number][] = [[-fp, d], [0, d], [fp, d]];
  for (let k = 0; k < 3; k++) slots.push([-side, d - c - k * fp], [side, d - c - k * fp]);
  const fences = count(r, g, 'fence', [4, 8]);
  for (let k = 0; k < Math.min(fences, slots.length); k++) items.push({ kind: 'fence', u: slots[k][0], v: slots[k][1] });
  // Crates stacked in a block inside, two to a row, the first row a crate and a fence off the back.
  const cr = apart(s, 'crate', 'crate');
  const crates = count(r, g, 'crate', [3, 6]);
  for (let k = 0; k < Math.min(crates, 6); k++) {
    items.push({ kind: 'crate', u: k % 2 ? cr / 2 : -cr / 2, v: d - apart(s, 'crate', 'fence') - Math.floor(k / 2) * cr });
  }
  return {
    w, d, items,
    loose: [
      { kind: 'scarecrow', n: count(r, g, 'scarecrow', [0, 1]), zone: { u0: -w / 2 + 1, u1: w / 2 - 1, v0: 0, v1: d } },
      { kind: 'bucket', n: count(r, g, 'bucket', [1, 2]), zone: { u0: -3, u1: 3, v0: -1, v1: 1 } },
      { kind: 'farmer', n: count(r, g, 'farmer', [0, 2]), zone: { u0: -3, u1: 3, v0: -1, v1: 2 } },
    ],
  };
}

function machineYard(r: Rng, g: Ranges, s: Size): Plan {
  const items: Item[] = [];
  const sheds = Math.min(3, count(r, g, 'shed', [2, 3]));
  // Tractors and carts parked in a row in front of the sheds, spaced for the biggest of them.
  const machines: string[] = [];
  for (const kind of ['tractor', 'cart']) {
    const n = count(r, g, kind, kind === 'tractor' ? [1, 2] : [0, 2]);
    for (let k = 0; k < n && machines.length < 4; k++) machines.push(kind);
  }
  const mr = Math.max(s('tractor'), ...machines.map(s));
  const mp = 2 * mr + GAP + 2 * JITTER;
  const front = [-mp / 2, mp / 2, -1.5 * mp, 1.5 * mp];
  const vm = 2.6;
  machines.forEach((kind, k) => items.push({ kind, u: front[k], v: vm }));
  // The sheds behind, a shed and the biggest machine apart from the row.
  const sp = apart(s, 'shed', 'shed');
  const sv = vm + s('shed') + mr + GAP + 2 * JITTER;
  const shedU = sheds >= 3 ? [-sp, 0, sp] : [-sp / 2, sp / 2];
  for (let k = 0; k < sheds; k++) items.push({ kind: 'shed', u: shedU[k], v: sv });
  const outer = Math.abs(front[Math.max(0, machines.length - 1)]);
  const w = Math.max(14, 2 * (outer + mr), 2 * (Math.abs(shedU[0]) + s('shed')));
  const d = Math.max(9, sv + s('shed'));
  return {
    w, d, items,
    loose: [{ kind: 'crate', n: count(r, g, 'crate', [0, 3]), zone: { u0: -w / 2, u1: w / 2, v0: vm + mr, v1: sv - s('shed') } }],
  };
}

function housePlot(r: Rng, g: Ranges, s: Size): Plan {
  const cp = apart(s, 'crop', 'crop');
  const fp = apart(s, 'fence', 'fence');
  const crops = count(r, g, 'crop', [6, 12]);
  const rows = crops > 8 ? 3 : 2;
  // Laid out from the house (at u 0), then centred: the garden beside it, a house and a crop apart from it; the garden
  // fenced along its back and outer side, a crop and a fence off its crops.
  const gw = Math.max(6, Math.ceil(crops / rows) * cp);
  const gd = 5.6;
  const gu = apart(s, 'house', 'crop') - cp / 2;
  const gv = 0.8;
  const gc = gu + gw / 2;
  const back = gv + gd - cp / 2 + apart(s, 'crop', 'fence');
  const sideU = Math.max(gc + fp / 2 + corner(s, 'fence', 'fence'), gu + gw - cp / 2 + apart(s, 'crop', 'fence'));
  const sideV = back - corner(s, 'fence', 'fence');
  const left = -s('house');
  const right = sideU + s('fence');
  const w = Math.max(16, right - left);
  const o = -(left + right) / 2;
  // The shed behind the house, a house and a shed apart.
  const hv = 3.5;
  const items: Item[] = [{ kind: 'house', u: o, v: hv }, { kind: 'shed', u: o, v: hv + apart(s, 'house', 'shed') }];
  items.push(...cropRows(crops, o + gu, gv, gw, gd, rows));
  const fences = count(r, g, 'fence', [2, 4]);
  const slots: [number, number][] = [[gc - fp / 2, back], [gc + fp / 2, back], [sideU, sideV], [sideU, sideV - fp]];
  for (let k = 0; k < Math.min(fences, 4); k++) items.push({ kind: 'fence', u: o + slots[k][0], v: slots[k][1] });
  const d = Math.max(10, hv + apart(s, 'house', 'shed') + s('shed'));
  return {
    w, d, items,
    loose: [
      { kind: 'farmer', n: count(r, g, 'farmer', [0, 1]), zone: { u0: o + gu, u1: o + gu + gw, v0: -1, v1: 0 } },
      { kind: 'bucket', n: count(r, g, 'bucket', [0, 2]), zone: { u0: o - s('house'), u1: o + s('house'), v0: hv + s('house') - 0.7, v1: d } },
    ],
  };
}

function greenhouseRow(r: Rng, g: Ranges, s: Size): Plan {
  const items: Item[] = [];
  const gh = Math.min(3, count(r, g, 'greenhouse', [2, 3]));
  // Crops in columns between the greenhouses (and beside them with two), each column a greenhouse and a crop apart
  // from its neighbours; the rows a crop's pitch apart.
  const gs = 2 * apart(s, 'greenhouse', 'crop');
  const cp = apart(s, 'crop', 'crop');
  const ghU = gh >= 3 ? [-gs, 0, gs] : [-gs / 2, gs / 2];
  const cols = gh >= 3 ? [-gs / 2, gs / 2] : [0, -gs, gs];
  const crops = count(r, g, 'crop', [6, 12]);
  const rows = Math.min(6, Math.ceil(crops / cols.length));
  const d = Math.max(9, 1.5 + (rows - 1) * cp + 1);
  for (let k = 0; k < gh; k++) items.push({ kind: 'greenhouse', u: ghU[k], v: d / 2 });
  for (let k = 0; k < crops; k++) {
    const c = k % cols.length;
    const row = Math.floor(k / cols.length);
    if (row < 6) items.push({ kind: 'crop', u: cols[c], v: 1.5 + row * cp });
  }
  const w = 2 * Math.max(gs + s('greenhouse'), gs + s('crop'), 10);
  return {
    w, d, items,
    loose: [
      { kind: 'farmer', n: count(r, g, 'farmer', [1, 2]), zone: { u0: -w / 2 + 1, u1: w / 2 - 1, v0: -1, v1: 0.5 } },
      { kind: 'cart', n: count(r, g, 'cart', [0, 1]), zone: { u0: -w / 2 + 1, u1: w / 2 - 1, v0: -2.5, v1: -1.8 } },
    ],
  };
}

/** The windmill's farm (TOR-T22-Q2): the windmill by the road in place of the barn, since its wheel stands high on thin
 * legs: at the barn's distance the goal bar would cut the first screen about 2.5 m up it, here above its wheel. The
 * farmhouse behind it, a shed each side, the loose things in the court between. */
function windmillYard(r: Rng, g: Ranges, s: Size): Plan {
  const d = 21;
  const mv = s('windmill') + 2 * JITTER;
  const hu = -6;
  const hv = d - s('house');
  const su = 12;
  const sv = 7;
  const items: Item[] = [{ kind: 'windmill', u: 0, v: mv }, { kind: 'house', u: hu, v: hv }];
  const sheds = count(r, g, 'shed', [1, 2]);
  for (let k = 0; k < Math.min(2, sheds); k++) items.push({ kind: 'shed', u: k ? su : -su, v: sv });
  const court = { u0: 0, u1: 10, v0: 2 * mv + 0.5, v1: d - 1 };
  return {
    w: 30, d, items,
    loose: [
      { kind: 'crate', n: count(r, g, 'crate', [3, 5]), zone: court },
      { kind: 'cart', n: count(r, g, 'cart', [1, 1]), zone: court },
      { kind: 'tractor', n: count(r, g, 'tractor', [0, 0]), zone: court },
      { kind: 'farmer', n: count(r, g, 'farmer', [1, 2]), zone: court },
    ],
  };
}

function farmstead(r: Rng, g: Ranges, s: Size): Plan {
  if (g.windmill) return windmillYard(r, g, s);
  // The open court (TOR-T08-Q2, its spacing replaced by TOR-T10-Q13): the house on the lane side, off the middle on
  // the side away from the silo so it hides none of the barn's front wall (their drawn half widths, 0.8 of each radius,
  // apart at the worst jitter; 7 m before scale C, TOR-T20-Q11); the barn across the yard, 11.5 m deep, so
  // its wall shows below the goal bar from the start (TOR-T10-Q10); sheds along the sides by the house, the silo at the
  // barn's gable end where the row has one.
  const silo = count(r, g, 'silo', [0, 0]);
  const d = 21;
  // With a silo the barn and the silo stand either side of the middle, 11 m apart, so the goal among them can show
  // whole (TOR-T10-Q15): at scale C their radii and the gap are 10.4 m, and each thing's jitter can close it by 0.3 m.
  const houseU = -Math.max(7, 0.8 * (s('house') + s('barn')) + 2 * JITTER);
  const hv = 3.5;
  const items: Item[] = [{ kind: 'barn', u: silo ? -5.5 : 0, v: 15 }];
  // No house where the row asks for none (level 20): with both landmarks a goal it would hide one of them.
  if (g.house?.[1] !== 0) items.unshift({ kind: 'house', u: houseU, v: hv });
  if (silo) items.push({ kind: 'silo', u: 5.5, v: 15 });
  // The sheds at v 7, 12 m out or far enough past the house to be a house and a shed apart at the worst jitter; they
  // are 10.3 m or more from the silo, where its and a shed's radius and the gap are 7.2 m.
  const sv = 7;
  const need = apart(s, 'house', 'shed') - 2 * JITTER;
  const shedU = Math.max(12, -houseU + Math.sqrt(Math.max(0, need * need - (sv - hv - 2 * JITTER) ** 2)) + 2 * JITTER + 0.01);
  const w = Math.max(silo ? 34 : 30, 2 * (shedU + s('shed')));
  const sheds = count(r, g, 'shed', [1, 2]);
  for (let k = 0; k < Math.min(2, sheds); k++) items.push({ kind: 'shed', u: k ? shedU : -shedU, v: sv });
  // The yard's loose things between the house (to v 7.6 at scale C) and the barn (from v 10), mostly off to its
  // sides; a spot that overlaps the house is drawn again.
  return {
    w, d, items,
    loose: [
      { kind: 'crate', n: count(r, g, 'crate', [3, 5]), zone: { u0: -9, u1: 9, v0: 7, v1: 9.5 } },
      { kind: 'cart', n: count(r, g, 'cart', [1, 1]), zone: { u0: -9, u1: 9, v0: 7, v1: 9.5 } },
      { kind: 'tractor', n: count(r, g, 'tractor', [0, 0]), zone: { u0: -9, u1: 9, v0: 7, v1: 9.5 } },
      { kind: 'farmer', n: count(r, g, 'farmer', [1, 2]), zone: { u0: -9, u1: 9, v0: 6.5, v1: 11 } },
    ],
  };
}

const TEMPLATE: Record<PatchType, (r: Rng, g: Ranges, s: Size) => Plan> = {
  field, fencedField, yard, machineYard, housePlot, greenhouseRow, farmstead,
};

/** The kinds' sizes a tuning gives, as the templates read them. */
const sizes = (tuning: Tuning): Size => (kind) => radiusOf(tuning, kindIndex(kind));

/** A patch type's plan from its own seed (the tests read the templates through this). */
export function planOf(type: PatchType, seed: number, ranges: Ranges = {}, tuning: Tuning = TUNING): Plan {
  return TEMPLATE[type](rng(seed), ranges, sizes(tuning));
}

// ---- Placement.

const isField = (t: PatchType) => t === 'field' || t === 'fencedField';

/** The plot a plan asks for, as farmMap.ts places it: a field's is its least, its strip runs deeper. */
function lotOf(spec: PatchSpec, plan: Plan, role: LotRole, holding?: number): Lot {
  return { type: spec.type, role, holding, w: plan.w + 2 * (isField(spec.type) ? FIELD_SIDE : MARGIN), d: plan.d + 2 * MARGIN };
}

/** World point of a plan's local point: v runs back from MARGIN behind the plot's front, u to the front's right. */
function toWorld(p: PatchRect, u: number, v: number): [number, number] {
  const [x, z] = frontOf(p);
  return [x - p.fz * u - p.fx * (MARGIN + v), z + p.fx * u - p.fz * (MARGIN + v)];
}

/** The middle of a plot's front, on its edge. */
export function frontOf(p: PatchRect): [number, number] {
  return [p.fx ? (p.fx > 0 ? p.x1 : p.x0) : (p.x0 + p.x1) / 2, p.fz ? (p.fz > 0 ? p.z1 : p.z0) : (p.z0 + p.z1) / 2];
}

/** The corn behind a field's crops: the strip from AISLE past its plan to its back; none on a strip too short. */
function cornBehind(p: PatchRect, plan: Plan): (Rect & { kind: Filler }) | undefined {
  const from = MARGIN + plan.d + AISLE;
  const deep = p.fz ? p.z1 - p.z0 : p.x1 - p.x0;
  if (deep - from < 2) return undefined;
  return {
    kind: 'corn',
    x0: p.fx < 0 ? p.x0 + from : p.x0, x1: p.fx > 0 ? p.x1 - from : p.x1,
    z0: p.fz < 0 ? p.z0 + from : p.z0, z1: p.fz > 0 ? p.z1 - from : p.z1,
  };
}

export function validateRow(row: LevelRow): string[] {
  const errs: string[] = [];
  for (const p of [...row.patches, ...(row.holdings ?? []).flat()]) {
    if (!TEMPLATE[p.type]) errs.push(`unknown patch "${p.type}"`);
    for (const id of Object.keys(p.with ?? {})) {
      try { kindIndex(id); } catch { errs.push(`unknown kind "${id}"`); }
    }
  }
  for (const id of Object.keys(row.laneThings ?? {})) {
    try { kindIndex(id); } catch { errs.push(`unknown lane kind "${id}"`); }
  }
  if (row.patches.filter((p) => p.at === 'start').length !== 1) errs.push('a row needs one start patch');
  for (const p of row.patches) {
    if (p.at === 'start' ? !isField(p.type) : !p.at && !isField(p.type) && p.type !== 'farmstead') {
      errs.push(p.at ? `a ${p.type} at the start` : `a ${p.type} in no holding`);
    }
  }
  for (const h of row.holdings ?? []) {
    if (!h.length) errs.push('an empty holding');
    for (const p of h) if (p.at || isField(p.type) || p.type === 'farmstead') errs.push(`a ${p.at ?? p.type} in a holding`);
  }
  const ups = row.patches.filter((p) => p.at === 'up' || p.type === 'farmstead').length;
  if (ups > 1 || (ups && row.patches.some((p) => p.at === 'hamlet'))) errs.push('one thing only stands up the screen: a patch, the farmstead or the hamlet');
  if (row.patches.some((p) => p.at === 'trail') && !row.patches.some((p) => p.type === 'farmstead')) errs.push('a trail patch needs a farmstead');
  for (const x of row.roads ?? []) if (Math.abs(x) > row.half - ROAD_WIDTH.branch) errs.push(`a road at x ${x}, past the world's edge`);
  for (const need of row.goal.needs) {
    try { kindIndex(need.kind); } catch { errs.push(`unknown goal kind "${need.kind}"`); }
  }
  if (row.goal.type === 'landmark' && row.goal.needs.some((n) => KINDS[kindIndex(n.kind)].cls !== 5)) {
    errs.push('a landmark goal needs a size class 5 kind');
  }
  return errs;
}

export function layout(row: LevelRow, tuning: Tuning = TUNING): Layout {
  const errs = validateRow(row);
  if (errs.length) throw new Error(`Level ${row.id}: ${errs.join('; ')}`);
  const r = rng(row.seed);
  const edge = row.half - 1;
  const size = sizes(tuning);

  // Each patch with its plan, drawn in the row's order so a row's plans never depend on where they land.
  const plans: Plan[] = [];
  const lots: Lot[] = [];
  const plan = (spec: PatchSpec, role: LotRole, holding?: number) => {
    for (let k = 0; k < (spec.n ?? 1); k++) {
      const p = TEMPLATE[spec.type](r, spec.with ?? {}, size);
      plans.push(p);
      lots.push(lotOf(spec, p, role, holding));
    }
  };
  for (const spec of row.patches) plan(spec, spec.at ?? (spec.type === 'farmstead' ? 'farmstead' : 'field'));
  (row.holdings ?? []).forEach((h, k) => { for (const spec of h) plan(spec, 'holding', k + 1); });
  let map;
  try {
    map = farmMap({ half: row.half, roads: row.roads, spread: row.spread, woods: row.woods, lots }, r);
  } catch (e) { throw new Error(`Level ${row.id}: ${(e as Error).message}`); }
  // The fields with nothing to lift, from a stream of their own: what grows on them moves no thing.
  const grows = fillers(map.plots, rng((row.seed ^ 0xf111e5) >>> 0), row.grows);
  const patches = map.plots.map((p, i): PatchRect => {
    const { type, x0, z0, x1, z1, fx, fz } = p;
    const rect = { type, x0, z0, x1, z1, fx, fz };
    const kind = grows[i];
    const fill = kind ? { kind, x0, z0, x1, z1 } : isField(type) ? cornBehind(rect, plans[p.lot]) : undefined;
    return fill ? { ...rect, fill } : rect;
  });

  // The things: each plot's in the map's order, kept clear of all placed before.
  const out: Placed[] = [];
  const rad: number[] = [];
  const free = (x: number, z: number, radius: number) => {
    if (Math.abs(x) > edge - radius || Math.abs(z) > edge - radius) return false;
    if (Math.hypot(x, z) < radius + 0.6) return false;
    for (let i = 0; i < out.length; i++) {
      const dx = out[i].x - x;
      const dz = out[i].z - z;
      const min = rad[i] + radius + GAP;
      if (dx * dx + dz * dz < min * min) return false;
    }
    return true;
  };
  const add = (kind: string, x: number, z: number): boolean => {
    const k = kindIndex(kind);
    const radius = radiusOf(tuning, k);
    if (!free(x, z, radius)) return false;
    out.push({ kind: k, x, z });
    rad.push(radius);
    return true;
  };
  map.plots.forEach(({ lot }, i) => {
    if (lot < 0) return;
    const p = patches[i];
    for (const it of plans[lot].items) {
      const [x, z] = toWorld(p, it.u + (r() - 0.5) * 2 * JITTER, it.v + (r() - 0.5) * 2 * JITTER);
      add(it.kind, x, z);
    }
    for (const l of plans[lot].loose) {
      for (let k = 0; k < l.n; k++) {
        for (let t = 0; t < 40; t++) {
          const u = l.zone.u0 + r() * (l.zone.u1 - l.zone.u0);
          const v = l.zone.v0 + r() * (l.zone.v1 - l.zone.v0);
          const [x, z] = toWorld(p, u, v);
          if (add(l.kind, x, z)) break;
        }
      }
    }
  });

  let laneFrom = out.length;
  laneThings(row, map.lanes, map.plots, tuning, add);
  // Last of all, so nothing else moves: the yards' scarecrows into the fields, the crops they stand on gone.
  const beds = map.plots.flatMap(({ lot, type }, i) => (lot >= 0 && type === 'field' && lots[lot].role !== 'start' ? [{ rect: patches[i], plan: plans[lot] }] : []));
  const gone = crowsToFields(out, beds, patches.filter((p) => p.type === 'field'), tuning);
  for (const i of gone) { out.splice(i, 1); if (i < laneFrom) laneFrom--; }
  const turn = yaws(out.map((o) => o.kind), out.map((o) => o.x), out.map((o) => o.z), { patches, lanes: map.lanes });
  out.forEach((o, i) => { o.yaw = turn[i]; });
  return { objects: out, laneFrom, patches, lanes: map.lanes, windbreak: map.windbreak };
}

/** Moves each scarecrow that stands in no field into the nearest of `beds` with none (TOR-T22-Q9, Q12): among its crops
 * between two rows, the spot nearest the middle of the front that only crops stand on. One with no such field stays
 * where it is. Returns the crops it took the place of, as indices into `out`, the last first. */
function crowsToFields(out: Placed[], beds: readonly { rect: PatchRect; plan: Plan }[], fields: readonly Rect[], tuning: Tuning): number[] {
  const crow = kindIndex('scarecrow');
  const crop = kindIndex('crop');
  const holds = (q: Rect, o: { x: number; z: number }) => o.x > q.x0 && o.x < q.x1 && o.z > q.z0 && o.z < q.z1;
  const gone = new Set<number>();
  const free = beds.filter((b) => !out.some((o) => o.kind === crow && holds(b.rect, o)));
  for (const o of out.filter((t) => t.kind === crow && !fields.some((q) => holds(q, t)))) {
    const from = (b: { rect: PatchRect }) => Math.hypot((b.rect.x0 + b.rect.x1) / 2 - o.x, (b.rect.z0 + b.rect.z1) / 2 - o.z);
    free.sort((a, b) => from(a) - from(b));
    for (const bed of free) {
      const spot = crowSpots(bed.plan, tuning).map(([u, v]) => toWorld(bed.rect, u, v))
        .find(([x, z]) => touched(out, x, z, tuning).every((i) => out[i] === o || out[i].kind === crop));
      if (!spot) continue;
      for (const i of touched(out, spot[0], spot[1], tuning)) if (out[i] !== o) gone.add(i);
      [o.x, o.z] = spot;
      free.splice(free.indexOf(bed), 1);
      break;
    }
  }
  return [...gone].sort((a, b) => b - a);
}

/** The spots for a scarecrow among a field's crops, the nearest to the middle of its front first. */
function crowSpots(plan: Plan, tuning: Tuning): [number, number][] {
  const { rows, d } = cropBlock(plan.items.filter((it) => it.kind === 'crop').length, sizes(tuning));
  const col = plan.w / PER_ROW;
  const out: [number, number][] = [];
  for (let k = 1; k < rows; k++) for (let c = 1; c < PER_ROW; c++) out.push([(c - PER_ROW / 2) * col, (k * d) / rows]);
  return out.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
}

/** The things a scarecrow at a point would stand nearer than the gap to. */
function touched(out: readonly Placed[], x: number, z: number, tuning: Tuning): number[] {
  const rad = radiusOf(tuning, kindIndex('scarecrow'));
  return out.flatMap((o, i) => (Math.hypot(o.x - x, o.z - z) < rad + radiusOf(tuning, o.kind) + GAP ? [i] : []));
}

/** Every so far along a road is a spot for a lane thing, metres. */
const SPOT = 0.5;

/** How far along a road the last plots with things to lift on it reach, either way from the road through the start (or
 * from the start on that road itself); null for a road none of them fronts. */
export function roadReach(l: Lane, plots: readonly Pick<Plot, 'type' | 'lot' | 'fx' | 'fz' | 'x0' | 'x1' | 'z0' | 'z1'>[]): [number, number] | null {
  const across = l.z0 === l.z1;
  const mine = plots.filter((p) => {
    if (p.lot < 0 || (p.fz !== 0) !== across) return false;
    const front = across ? (p.fz > 0 ? p.z1 : p.z0) : (p.fx > 0 ? p.x1 : p.x0);
    const set = ROAD_WIDTH[l.cls] / 2 + (p.type === 'housePlot' ? HOUSE_SETBACK : SETBACK);
    return Math.abs((across ? l.z0 : l.x0) - (across ? p.fz : p.fx) * set - front) < 0.01;
  });
  if (!mine.length) return null;
  return [Math.min(0, ...mine.map((p) => across ? p.x0 : p.z0)), Math.max(0, ...mine.map((p) => across ? p.x1 : p.z1))];
}

/** The lane things (TOR-T21-Q4): spread evenly along both verges of each road as far as its plots with things reach,
 * each kind spread evenly among them; a thing wider than the verge (a cart) stands on the road instead. A spot taken by
 * a thing placed before moves the thing along the road, then to any free spot. */
function laneThings(row: LevelRow, lanes: readonly Lane[], plots: readonly Plot[], tuning: Tuning,
  add: (kind: string, x: number, z: number) => boolean): void {
  const verge: [number, number][] = [];
  const road: [number, number][] = [];
  for (const l of lanes) {
    const reach = roadReach(l, plots);
    if (!reach) continue;
    const across = l.z0 === l.z1;
    const others = lanes.filter((o) => o !== l).map(roadRect);
    const off = ROAD_WIDTH[l.cls] / 2 + SETBACK / 2;
    for (const [to, out] of [[-off, verge], [off, verge], [0, road]] as const) {
      for (let t = reach[0]; t <= reach[1]; t += SPOT) {
        const x = across ? t : l.x0 + to;
        const z = across ? l.z0 + to : t;
        if (Math.hypot(x, z) < LANE_END || others.some((q) => x > q.x0 - SETBACK && x < q.x1 + SETBACK && z > q.z0 - SETBACK && z < q.z1 + SETBACK)) continue;
        out.push([x, z]);
      }
    }
  }
  const wide = (kind: string) => radiusOf(tuning, kindIndex(kind)) > SETBACK;
  for (const [spots, mine] of [[road, wide], [verge, (k: string) => !wide(k)]] as const) {
    const seq = Object.entries(row.laneThings ?? {}).filter(([kind]) => mine(kind))
      .flatMap(([kind, n]) => Array.from({ length: n }, (_, k) => ({ kind, at: (k + 0.5) / n })))
      .sort((a, b) => a.at - b.at || a.kind.localeCompare(b.kind)).map((t) => t.kind);
    seq.forEach((kind, k) => {
      const at = Math.floor(((k + 0.5) * spots.length) / seq.length);
      for (let o = 0; o < spots.length; o++) {
        for (const i of o ? [at + o, at - o] : [at]) if (i >= 0 && i < spots.length && add(kind, spots[i][0], spots[i][1])) return;
      }
    });
  }
}

/** A row's layout, checked to place its goal: the page builds the sim from its things and the view's ground tints
 * from its patches and lanes (TOR-T08-Q4), one layout for both. */
export function levelLayout(row: LevelRow, tuning: Tuning = TUNING): Layout {
  const L = layout(row, tuning);
  for (const need of row.goal.needs) {
    const have = L.objects.filter((o) => o.kind === kindIndex(need.kind)).length;
    if (have < need.n) throw new Error(`Level ${row.id}: goal needs ${need.n} ${need.kind}, the layout places ${have}`);
  }
  // laneThings() gives up on a thing with no free spot: a row whose lanes cannot hold its lane things fails here
  // instead of losing them unnoticed (TOR-T12 chat 27, the fresh read).
  for (const [kind, n] of Object.entries(row.laneThings ?? {})) {
    const have = L.objects.slice(L.laneFrom).filter((o) => o.kind === kindIndex(kind)).length;
    if (have < n) throw new Error(`Level ${row.id}: ${n} lane things of kind ${kind}, the lanes hold ${have}`);
  }
  return L;
}

/** The things a row places (the sim's input). */
export function place(row: LevelRow, tuning: Tuning = TUNING): Placed[] {
  return levelLayout(row, tuning).objects;
}

/** Placement rule 7, enough to grow: a landmark level places at least twice the growth budget besides the landmark,
 * at least half of it within the rings' outer edge; another level places at least twice the meter points its goal's
 * biggest step needs from the start step, in things below that step. Returns what fails, empty when none. */
export function layoutErrors(row: LevelRow, objs: Placed[], tuning: Tuning = TUNING): string[] {
  const errs: string[] = [];
  const pts = (o: Placed) => tuning.liftPoints[KINDS[o.kind].cls - 1];
  const start = Math.max(1, row.startStep);
  const goalStep = Math.max(...row.goal.needs.map((n) => KINDS[kindIndex(n.kind)].cls));
  let need = 0;
  for (let s = start; s < Math.min(goalStep, MAX_STEP + 1); s++) need += tuning.stepNeed[s - 1];
  if (row.goal.type === 'landmark') {
    const goalKinds = new Set(row.goal.needs.map((n) => kindIndex(n.kind)));
    const rest = objs.filter((o) => !goalKinds.has(o.kind));
    const total = rest.reduce((a, o) => a + pts(o), 0);
    const inner = rest.filter((o) => Math.hypot(o.x, o.z) <= BUDGET_REACH * (row.spread ?? 1)).reduce((a, o) => a + pts(o), 0);
    if (total < 2 * need) errs.push(`level ${row.id}: ${total} points besides the landmark, under twice the ${need} budget`);
    if (inner < need) errs.push(`level ${row.id}: ${inner} points within the rings, under the ${need} budget`);
  } else {
    const below = objs.filter((o) => KINDS[o.kind].cls < goalStep).reduce((a, o) => a + pts(o), 0);
    if (below < 2 * need) errs.push(`level ${row.id}: ${below} points below step ${goalStep}, under twice the ${need} it needs`);
  }
  return errs;
}
