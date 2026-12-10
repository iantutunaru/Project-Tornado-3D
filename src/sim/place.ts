// The placement script (rules.md section 5; TOR-T06-Q5, Q10; the patch design, docs/research/layout.md, "The patch
// design", TOR-T08-Q1 to Q6): a level row lists patches, and this turns them and the row's seed into the things on the
// ground, the patches' footprints and the lanes between them. Same row, same layout.
// Order (sim-patterns: order is a rule): the start patch, the farmstead, patches up the screen, the hamlet, the trail,
// then the rest by ring and table order; each patch's things in its template's order; then the lanes' things. A patch's
// thing that would overlap one placed before it is dropped, so the counts a row gets are what `place` returns (the lane
// things move along the roads instead, so each row gets its `laneThings`); the tests and
// `layoutErrors` check them against the goal and the growth budget (placement rule 7).
// Coordinates: x across the screen, z down it (the camera never turns, so up the screen is minus z; sight.ts).
import { KINDS, kindIndex } from './kinds.ts';
import type { LevelRow, PatchSpec, PatchType } from './levels.ts';
import { rng, type Rng } from './rng.ts';
import { routeLanes, type Door, type Lane } from './roads.ts';
import { inSight } from './sight.ts';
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

/** A patch on the ground: its type and its footprint, an axis-aligned rectangle (all patches share one orientation,
 * F1), for the ground tints and the spacing between patches. */
export interface PatchRect {
  type: PatchType;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

export type { Lane, LaneClass } from './roads.ts';

export interface Layout {
  /** The things: each patch's, then the lane things from `laneFrom` on. */
  objects: Placed[];
  laneFrom: number;
  patches: PatchRect[];
  lanes: Lane[];
}

/** Placement rule 2: a patch type's ring, metres from the start to its centre (times the row's spread). */
const RING: Record<PatchType, [number, number]> = {
  field: [0, 14], fencedField: [0, 14], yard: [8, 22], machineYard: [16, 34], housePlot: [24, 48],
  greenhouseRow: [24, 48], farmstead: [13, 15],
};
/** Placement rule 5: open ground between two patches' footprints, metres. */
const PATCH_GAP = 2;
/** Gap between two things' footprints, metres (as before the patches). */
export const GAP = 0.4;
/** Jitter on a template's rows and lines, metres (rule 5: up to 0.3): each item moves up to this along u and v. */
export const JITTER = 0.15;
/** Rule 6: the farmstead within this many degrees of straight up the screen. */
const UP_ANGLE = 20;
/** Lane things: none within this of the start or a plot's door, metres. */
const LANE_END = 3;
const TRIES = 300;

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

function field(r: Rng, g: Ranges, s: Size): Plan {
  const n = count(r, g, 'crop', [12, 24]);
  const rows = pick(r, 2, 4);
  const cp = apart(s, 'crop', 'crop');
  // Long and narrow, 2 to 3 times as long as wide (F3), wide enough for the crops at their spacing.
  const d = Math.max(rows * cp, 3 + r() * 2);
  const w = Math.max(Math.ceil(n / rows) * cp, Math.min(10, d * (2 + r())));
  const items = cropRows(n, -w / 2, 0, w, d, rows);
  return {
    w, d, items,
    loose: [
      { kind: 'farmer', n: count(r, g, 'farmer', [1, 3]), zone: { u0: -w / 2 - 1, u1: w / 2 + 1, v0: d * 0.3, v1: d + 1 } },
      { kind: 'bucket', n: count(r, g, 'bucket', [0, 2]), zone: { u0: -w / 2, u1: w / 2, v0: -1, v1: -0.3 } },
    ],
  };
}

function fencedField(r: Rng, g: Ranges, s: Size): Plan {
  const n = count(r, g, 'crop', [12, 20]);
  const rows = pick(r, 2, 4);
  const cp = apart(s, 'crop', 'crop');
  const fp = apart(s, 'fence', 'fence');
  const d = Math.max(rows * cp, 4);
  const w = Math.max(Math.ceil(n / rows) * cp, 8.5);
  // The front fences at v -0.2; the crops' first row (half a row's pitch or more inside their area) a crop and a fence
  // apart from them, and the back fences as far past the last row.
  const front = -0.2;
  const v0 = front + apart(s, 'crop', 'fence') - cp / 2;
  const back = v0 + d + apart(s, 'crop', 'fence') - cp / 2;
  const items = cropRows(n, -w / 2, v0, w, d, rows);
  // Fences along the back, then along the front with a gap in the middle (the lane side, F4).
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
      { kind: 'farmer', n: count(r, g, 'farmer', [1, 2]), zone: { u0: -w / 2 - 1.5, u1: w / 2 + 1.5, v0: v0 - 0.2, v1: v0 + d + 0.3 } },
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
      { kind: 'scarecrow', n: count(r, g, 'scarecrow', [0, 1]), zone: { u0: -w / 2 - 1.5, u1: w / 2 + 1.5, v0: d + 0.5, v1: d + 1.5 } },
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

function farmstead(r: Rng, g: Ranges, s: Size): Plan {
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
  const items: Item[] = [{ kind: 'house', u: houseU, v: hv }, { kind: 'barn', u: silo ? -5.5 : 0, v: 15 }];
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

/** A patch put down: its plan, centre and the way its front faces (a unit axis vector). */
interface Put { spec: PatchSpec; plan: Plan; cx: number; cz: number; fx: number; fz: number; rect: PatchRect }

/** The axis vector from a point toward the start (the lane side), the longer component kept. */
function facing(cx: number, cz: number): [number, number] {
  if (Math.abs(cx) > Math.abs(cz)) return [cx > 0 ? -1 : 1, 0];
  return [0, cz > 0 ? -1 : 1];
}

function rectOf(type: PatchType, plan: Plan, cx: number, cz: number, fx: number): PatchRect {
  // A 1 m margin round the plan holds the things at its edges (buckets at the front, farmers at the sides).
  const across = plan.w / 2 + 1;
  const deep = plan.d / 2 + 1;
  const hx = fx !== 0 ? deep : across;
  const hz = fx !== 0 ? across : deep;
  return { type, x0: cx - hx, z0: cz - hz, x1: cx + hx, z1: cz + hz };
}

/** World point of a plan's local point: the front edge faces (fx, fz); u runs to the front's right. */
function toWorld(p: Put, u: number, v: number): [number, number] {
  const rx = -p.fz;
  const rz = p.fx;
  const back = p.plan.d / 2 - v;
  return [p.cx + rx * u + p.fx * back, p.cz + rz * u + p.fz * back];
}

export function validateRow(row: LevelRow): string[] {
  const errs: string[] = [];
  for (const p of row.patches) {
    if (!TEMPLATE[p.type]) errs.push(`unknown patch "${p.type}"`);
    for (const id of Object.keys(p.with ?? {})) {
      try { kindIndex(id); } catch { errs.push(`unknown kind "${id}"`); }
    }
  }
  for (const id of Object.keys(row.laneThings ?? {})) {
    try { kindIndex(id); } catch { errs.push(`unknown lane kind "${id}"`); }
  }
  if (row.patches.filter((p) => p.at === 'start').length !== 1) errs.push('a row needs one start patch');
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
  const spread = row.spread ?? 1;
  const puts: Put[] = [];
  const view1 = tuning.viewRadius[Math.max(1, row.startStep) - 1];
  const size = sizes(tuning);

  const clear = (rect: PatchRect) => {
    if (rect.x0 < -edge || rect.x1 > edge || rect.z0 < -edge || rect.z1 > edge) return false;
    for (const p of puts) {
      const o = p.rect;
      if (rect.x0 < o.x1 + PATCH_GAP && rect.x1 > o.x0 - PATCH_GAP && rect.z0 < o.z1 + PATCH_GAP && rect.z1 > o.z0 - PATCH_GAP) return false;
    }
    // The saucer starts on open ground, never inside a patch other than at the start patch's edge (rule 3).
    return !(rect.x0 < 0.5 && rect.x1 > -0.5 && rect.z0 < 0.5 && rect.z1 > -0.5);
  };
  const tryPut = (spec: PatchSpec, plan: Plan, cx: number, cz: number, f?: [number, number]): Put | null => {
    const [fx, fz] = f ?? facing(cx, cz);
    const rect = rectOf(spec.type, plan, cx, cz, fx);
    if (!clear(rect)) return null;
    const p = { spec, plan, cx, cz, fx, fz, rect };
    puts.push(p);
    return p;
  };
  const fail = (spec: PatchSpec) => { throw new Error(`Level ${row.id}: no room for a ${spec.type}`); };

  // Each patch instance with its plan, drawn in table order so a row's plans never depend on where they land.
  const order: { spec: PatchSpec; plan: Plan; k: number }[] = [];
  row.patches.forEach((spec) => {
    for (let k = 0; k < (spec.n ?? 1); k++) order.push({ spec, plan: TEMPLATE[spec.type](r, spec.with ?? {}, size), k });
  });
  const rank = (s: PatchSpec) => s.at === 'start' ? 0 : s.type === 'farmstead' ? 1 : s.at === 'up' ? 2 : s.at === 'hamlet' ? 3
    : s.at === 'trail' ? 4 : 5;
  const sorted = order.map((o, i) => ({ ...o, i }))
    .sort((a, b) => rank(a.spec) - rank(b.spec) || RING[a.spec.type][0] - RING[b.spec.type][0] || a.i - b.i);

  let trailSide = -1;
  let hamletAxis: [number, number] | null = null;
  const hamletNext = [6 * spread, 6 * spread];
  const lanes: Lane[] = [];
  for (const { spec, plan } of sorted) {
    if (spec.at === 'start') {
      // The saucer at the up edge of the start field, its front (the lane side) facing up the screen.
      tryPut(spec, plan, 0, plan.d / 2 + 1.5, [0, -1]) ?? fail(spec);
      continue;
    }
    if (spec.type === 'farmstead') {
      // Rule 6: up the screen within 20 degrees of straight up, the barn (and the silo) in sight from the start. The
      // nearest spot that fits, so the landmark stands as far below the goal bar as the start field lets it (TOR-T10-Q13).
      let done = false;
      for (let t = 0; t < TRIES && !done; t++) {
        const a = ((r() * 2 - 1) * UP_ANGLE * Math.PI) / 180;
        const dist = RING.farmstead[0] + (t / TRIES) * (RING.farmstead[1] - RING.farmstead[0]);
        const cx = Math.sin(a) * dist;
        const cz = -Math.cos(a) * dist;
        const probe: Put = { spec, plan, cx, cz, fx: 0, fz: 1, rect: rectOf(spec.type, plan, cx, cz, 0) };
        // The goal's whole width across the screen, the other big things their centres (TOR-T10-Q15).
        const big = plan.items.filter((it) => KINDS[kindIndex(it.kind)].cls === MAX_STEP);
        const goal = new Set(row.goal.needs.map((n) => n.kind));
        if (!big.every((it) => {
          const [x, z] = toWorld(probe, it.u, it.v);
          const w = goal.has(it.kind) ? radiusOf(tuning, kindIndex(it.kind)) : 0;
          return inSight(x - w, z, view1 - 0.5) && inSight(x + w, z, view1 - 0.5);
        })) continue;
        done = tryPut(spec, plan, cx, cz, [0, 1]) !== null;
      }
      if (!done) fail(spec);
      continue;
    }
    if (spec.at === 'up') {
      // Rule 4 and TOR-T06-Q6: up the screen, the patch's middle well inside the first screen (a 20 m greenhouse row
      // is wider than the screen, so not the whole patch).
      let done = false;
      for (let t = 0; t < TRIES && !done; t++) {
        const a = ((r() * 2 - 1) * 25 * Math.PI) / 180;
        const dist = 8 + r() * 16;
        const cx = Math.sin(a) * dist;
        const cz = -Math.cos(a) * dist;
        if (!inSight(cx, cz, view1 * 0.85)) continue;
        done = tryPut(spec, plan, cx, cz, [0, 1]) !== null;
      }
      if (!done) fail(spec);
      continue;
    }
    if (spec.at === 'trail') {
      // Rule 6: beside the farmstead's lane side, one each side in turn, so the ladder climbs toward the barn.
      const fs = puts.find((p) => p.spec.type === 'farmstead');
      if (!fs) throw new Error(`Level ${row.id}: a trail patch needs a farmstead`);
      let done = false;
      for (let t = 0; t < TRIES && !done; t++) {
        const across = fs.plan.w / 2 + 1 + PATCH_GAP + plan.w / 2 + 1 + t * 0.5;
        const cx = fs.cx + trailSide * across;
        const cz = fs.rect.z1 - plan.d / 2 - 1 - r() * 6;
        done = tryPut(spec, plan, cx, cz) !== null;
      }
      if (!done) fail(spec);
      trailSide = -trailSide;
      continue;
    }
    if (spec.at === 'hamlet') {
      // A lane hamlet (level 8): plots along one straight lane out from the start, both sides in turn, fronts to it.
      // Never down the screen, where the start field lies.
      if (!hamletAxis) {
        const axes: [number, number][] = [[1, 0], [-1, 0], [0, -1]];
        hamletAxis = axes[Math.floor(r() * 3)];
      }
      const [ax, az] = hamletAxis;
      // The side whose plots reach least far takes the next (ties: the left).
      const si = hamletNext[0] <= hamletNext[1] ? 0 : 1;
      const side = si ? 1 : -1;
      let done = false;
      for (let t = 0; t < TRIES && !done; t++) {
        // Each side's plots follow one another along the lane.
        const station = hamletNext[si] + plan.w / 2 + 1 + t * 0.5;
        const off = plan.d / 2 + 1 + 2.5;
        const cx = ax * station - az * side * off;
        const cz = az * station + ax * side * off;
        // The front faces the lane: from the plot toward the lane line.
        const f: [number, number] = [az * side, -ax * side];
        const p = tryPut(spec, plan, cx, cz, f);
        if (p) { done = true; hamletNext[si] = station + plan.w / 2 + 1 + PATCH_GAP; }
      }
      if (!done) fail(spec);
      continue;
    }
    // By ring (rule 2), widening outward when a ring is full.
    let [lo, hi] = RING[spec.type].map((x) => x * spread);
    let done = false;
    for (let widen = 0; widen < 8 && !done; widen++) {
      for (let t = 0; t < TRIES && !done; t++) {
        const a = r() * Math.PI * 2;
        const dist = lo + r() * (hi - lo);
        done = tryPut(spec, plan, Math.cos(a) * dist, Math.sin(a) * dist) !== null;
      }
      hi += 4;
    }
    if (!done) fail(spec);
  }
  if (hamletAxis) {
    const far = puts.filter((p) => p.spec.at === 'hamlet').reduce((m, p) => Math.max(m, Math.abs(p.cx * hamletAxis![0] + p.cz * hamletAxis![1])), 0);
    // The hamlet's street, laid before the other roads, ending on a whole metre like every road (roads.ts).
    const end = Math.round(far + 4);
    lanes.push({ x0: 0, z0: 0, x1: hamletAxis[0] * end, z1: hamletAxis[1] * end, cls: 'branch' });
  }

  // The things: each patch's in placement order, kept clear of all placed before.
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
  for (const p of puts) {
    for (const it of p.plan.items) {
      const [x, z] = toWorld(p, it.u + (r() - 0.5) * 2 * JITTER, it.v + (r() - 0.5) * 2 * JITTER);
      add(it.kind, x, z);
    }
    for (const l of p.plan.loose) {
      for (let k = 0; k < l.n; k++) {
        for (let t = 0; t < 40; t++) {
          const u = l.zone.u0 + r() * (l.zone.u1 - l.zone.u0);
          const v = l.zone.v0 + r() * (l.zone.v1 - l.zone.v0);
          const [x, z] = toWorld(p, u, v);
          if (add(l.kind, x, z)) break;
        }
      }
    }
  }

  // Lanes (rule 5; TOR-T12-Q37, Q38, Q46): roads at right angles round the plots (roads.ts): level 8's hamlet street,
  // then the road to the farmstead (elsewhere the farthest plot), then one to every other plot's front; the trunk that
  // three or more plots are reached through is main road.
  const others = puts.filter((p) => p.spec.at !== 'start');
  const doors: Door[] = others.map((p) => {
    const [x, z] = toWorld(p, 0, -0.5);
    return { x, z, fx: p.fx, fz: p.fz, rect: p.rect };
  });
  let first: number | null = null;
  if (!hamletAxis && doors.length) {
    first = others.findIndex((p) => p.spec.type === 'farmstead');
    if (first < 0) first = doors.reduce((m, d, i) => Math.hypot(d.x, d.z) > Math.hypot(doors[m].x, doors[m].z) ? i : m, 0);
  }
  const roads = routeLanes(Math.floor(edge), puts.map((p) => p.rect), doors, first, lanes);
  const laneFrom = out.length;
  laneThings(row, roads, doors, puts.map((p) => p.rect), add);
  const patches = puts.map((p) => p.rect);
  const turn = yaws(out.map((o) => o.kind), out.map((o) => o.x), out.map((o) => o.z), { patches, lanes: roads });
  out.forEach((o, i) => { o.yaw = turn[i]; });
  return { objects: out, laneFrom, patches, lanes: roads };
}

/** Every so far along a lane is a spot for a lane thing, and spots keep this far off a plot's footprint, metres. */
const SPOT = 0.5;

/** The lane things, spread evenly over the lanes' length outside the plots, each kind spread evenly among them; a spot
 * taken by a thing placed before moves the thing along the lane, then anywhere free along the lanes, then a metre to
 * either side of them. */
function laneThings(row: LevelRow, lanes: readonly Lane[], doors: readonly Door[], rects: readonly PatchRect[],
  add: (kind: string, x: number, z: number) => boolean): void {
  const counts = row.laneThings ?? {};
  const seq = Object.entries(counts).flatMap(([kind, n]) => Array.from({ length: n }, (_, k) => ({ kind, at: (k + 0.5) / n })))
    .sort((a, b) => a.at - b.at || a.kind.localeCompare(b.kind)).map((t) => t.kind);
  if (!seq.length) return;
  const inPlot = (x: number, z: number) => rects.some((r) => x > r.x0 - SPOT && x < r.x1 + SPOT && z > r.z0 - SPOT && z < r.z1 + SPOT);
  const nearEnd = (x: number, z: number) => Math.hypot(x, z) < LANE_END || doors.some((d) => Math.hypot(x - d.x, z - d.z) < LANE_END);
  const spots: [number, number, number, number][] = [];
  for (const l of lanes) {
    const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
    const ux = (l.x1 - l.x0) / len;
    const uz = (l.z1 - l.z0) / len;
    for (let s = 0; s <= len; s += SPOT) {
      const x = l.x0 + ux * s;
      const z = l.z0 + uz * s;
      if (!inPlot(x, z) && !nearEnd(x, z)) spots.push([x, z, -uz, ux]);
    }
  }
  if (!spots.length) return;
  const used = new Uint8Array(spots.length);
  const half = Math.max(1, Math.floor(spots.length / seq.length / 2));
  const left: string[] = [];
  seq.forEach((kind, k) => {
    const at = Math.min(spots.length - 1, Math.floor(((k + 0.5) * spots.length) / seq.length));
    for (let o = 0; o <= half; o++) {
      for (const i of o ? [at + o, at - o] : [at]) {
        if (i < 0 || i >= spots.length || used[i]) continue;
        if (add(kind, spots[i][0], spots[i][1])) { used[i] = 1; return; }
      }
    }
    left.push(kind);
  });
  for (const kind of left) {
    let placed = false;
    for (const side of [0, 1, -1]) {
      for (let i = 0; i < spots.length && !placed; i++) {
        if (used[i] && side === 0) continue;
        const [x, z, nx, nz] = spots[i];
        if (add(kind, x + nx * side, z + nz * side)) { used[i] = 1; placed = true; }
      }
      if (placed) break;
    }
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
    const inner = rest.filter((o) => Math.hypot(o.x, o.z) <= RING.housePlot[1] * (row.spread ?? 1)).reduce((a, o) => a + pts(o), 0);
    if (total < 2 * need) errs.push(`level ${row.id}: ${total} points besides the landmark, under twice the ${need} budget`);
    if (inner < need) errs.push(`level ${row.id}: ${inner} points within the rings, under the ${need} budget`);
  } else {
    const below = objs.filter((o) => KINDS[o.kind].cls < goalStep).reduce((a, o) => a + pts(o), 0);
    if (below < 2 * need) errs.push(`level ${row.id}: ${below} points below step ${goalStep}, under twice the ${need} it needs`);
  }
  return errs;
}
