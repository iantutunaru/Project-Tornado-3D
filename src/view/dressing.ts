// The dressing inside the world (TOR-T12-Q33 to Q36, Q40, Q42): plants and rocks on the open ground, and the fixed
// props of the yards, at a density the `&dress=0|1|2` switch picks (Q36: 2 is the full density, 1 half, 0 none). View
// only, like scenery.ts: the sim never sees it, and nothing here can be lifted.
//
// Rules (Q40): greens and stone greys only; a tree's canopy never over a lane, a plot or a thing, and never in front of
// a plot or a thing, where the tilted camera would draw it over them (a tree at z hides the ground from z back to z less
// its height over tan(pitch), sight.ts's CAMERA). Trees stand in small groves, as Synty's own farm scene groups them.
// Fixed props (Q42): a well on the farmstead, a trough in each yard, a bench on each house plot, a signpost where a
// branch leaves the main road, power poles along the main road; each clear of the things and the lanes.
import { SETBACK } from '../sim/farmMap.ts';
import type { Layout } from '../sim/place.ts';
import { rng } from '../sim/rng.ts';
import { CAMERA } from '../sim/sight.ts';
import { planCorn } from './fillers.ts';
import { laneWidth } from './ground.ts';
import { planHedges } from './hedges.ts';
import { borderCover, type Clear, type Prop } from './scenery.ts';

/** The switch's levels: 0 none, 1 half, 2 full (TOR-T12-Q36). */
export type Dress = 0 | 1 | 2;

export function readDress(v: string | null): Dress {
  return v === '0' ? 0 : v === '1' ? 1 : 2;
}

/** A plant or rock model: its name, its tries per 100 m2 of the world at full density, its scale range, and the radius
 * (metres, at scale 1) it keeps clear of lanes, plots and things; a tree also its height at scale 1. Sizes from
 * tools/tri_count.py (TOR-T12 chat 15): the apple tree 2.9 m across and 4.3 m tall, 336 triangles; the pear 2.4 and
 * 3.8, 306; Synty's plain tree 03 1.7 and 3.5, 266, 01 1.8 and 3.3, 598, and 04 1.8 and 3.2, 316; the grass bush 2.3 m,
 * 78; the Farm's grass patches 02, 2.8 m and 602, and 03, 1.3 m and 238 (the Meadow's grass cards drew as thin dark
 * blades, chat 15; patch 01's two pale blades read as litter, chat 16); Meadow rocks 01 and 03 2.3 and 2.9 m, 196 and
 * 162; the small rock 0.3 m, 28; the stump 0.8 m, 228. */
export interface Plant {
  model: string;
  per100: number;
  scale: [number, number];
  clear: number;
  height?: number;
}

/** The trees, picked per tree inside a grove by weight (per100 is the share): the bright plain trees most, the fruit
 * trees' duller canopies less (chat 16's look: lush greens, TOR-T12-Q3 point 2); the fruit trees without fruit, whose
 * reds and yellows Q40 rules out. */
export const TREES: readonly Plant[] = [
  { model: 'SM_Env_Tree_Apple_01', per100: 0.2, scale: [0.75, 1.0], clear: 1.45, height: 4.3 },
  { model: 'SM_Env_Tree_Pear_01', per100: 0.12, scale: [0.75, 1.0], clear: 1.2, height: 3.8 },
  { model: 'SM_Generic_Tree_03', per100: 0.26, scale: [1.0, 1.3], clear: 0.85, height: 3.5 },
  { model: 'SM_Generic_Tree_04', per100: 0.26, scale: [1.0, 1.3], clear: 0.9, height: 3.2 },
  { model: 'SM_Generic_Tree_01', per100: 0.16, scale: [1.0, 1.3], clear: 0.9, height: 3.3 },
];
/** Groves per 100 m2 at full density, and the trees in each (1 to GROVE_MAX, GROVE_SPREAD metres round its centre). */
export const GROVES_PER100 = 0.5;
export const GROVE_MAX = 6;
export const GROVE_SPREAD = 3.5;
/** Spots tried a grove before the planner gives up on the rest. */
export const GROVE_TRIES = 30;

/** Low plants tried round each tree's foot. */
export const UNDER = 3;
/** The low plants and rocks, each on its own. */
export const LOW: readonly Plant[] = [
  { model: 'SM_Generic_Grass_Patch_03', per100: 3, scale: [0.5, 0.8], clear: 0.6 },
  { model: 'SM_Generic_Grass_Patch_02', per100: 0.5, scale: [0.45, 0.7], clear: 1.4 },
  { model: 'SM_Env_Grass_Bush_01', per100: 2, scale: [0.6, 0.9], clear: 1.15 },
  { model: 'SM_Env_Rock_01', per100: 0.3, scale: [0.35, 0.55], clear: 1.15 },
  { model: 'SM_Env_Rock_03', per100: 0.15, scale: [0.3, 0.45], clear: 1.45 },
  { model: 'SM_Env_Rock_Small_01', per100: 0.4, scale: [0.8, 1.4], clear: 0.2 },
  { model: 'SM_Generic_TreeStump_01', per100: 0.08, scale: [0.7, 0.9], clear: 0.4 },
];

/** What grows round a tree's foot: the grass patches and the bush of LOW. */
const UNDER_PLANTS: readonly Plant[] = LOW.filter((p) => p.model.includes('Grass_'));

/** The tufts along the borders (Q33's low cover bunched along the plots' and lanes' edges, Q58), tries a metre of
 * border at full density, and their models by weight; scenery.ts's borderCover places them, BORDER_FROM to BORDER_TO
 * off the edge. */
export const EDGE_PER_M = 0.35;
export const EDGE_PLANTS: readonly [string, number][] = [['SM_Generic_Grass_Patch_03', 0.75], ['SM_Env_Grass_Bush_01', 0.25]];
export const EDGE_SCALE: [number, number] = [0.45, 0.75];

/** The edge tufts: none at dress 0, half the tries at 1; their own stream, so the rest of the plan stays. */
export function planEdge(seed: number, half: number, L: Ground, things: readonly Clear[], dress: Dress): Prop[] {
  if (dress === 0) return [];
  return borderCover((seed ^ 0x3d6e5) >>> 0, half, L, things, EDGE_PER_M * (dress === 2 ? 1 : 0.5), EDGE_PLANTS, EDGE_SCALE);
}

/** The fixed props (Q42), drawn at FIXED_SCALE toward the toy-sized buildings (TOR-T12-Q4); each one's clear radius
 * at scale 1 (well 1.6 m across, trough 3.2 by 0.9, bench 1.6 by 0.5, signpost 0.9, power pole 2.2 by 0.35 and 6.5 m
 * tall). */
export const FIXED = {
  well: { model: 'SM_Prop_Well_01', clear: 1.1 },
  trough: { model: 'SM_Prop_Trough_01', clear: 1.7 },
  bench: { model: 'SM_Prop_Bench_01', clear: 0.85 },
  sign: { model: 'SM_Prop_SignPost_02', clear: 0.5 },
  pole: { model: 'SM_Prop_Power_Pole_01', clear: 1.15 },
} as const;
export const FIXED_SCALE = 0.6;
/** Power poles: one every POLE_STEP metres of main road, POLE_OFF metres off its side: on the verge, which is all the
 * ground between a road and its plots (farmMap.ts, SETBACK). */
export const POLE_STEP = 22;
export const POLE_OFF = SETBACK / 2;

/** A dressed prop's margins: off a lane's side and a plot's edge, and beyond a thing's footprint, metres. */
const LANE_MARGIN = 0.4;
const PATCH_MARGIN = 0.4;
const THING_MARGIN = 0.5;
/** Inside a plot, a fixed prop keeps this far off its edge. */
const INSIDE_MARGIN = 0.6;

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}

type Ground = Pick<Layout, 'patches' | 'lanes'> & Partial<Pick<Layout, 'objects' | 'windbreak'>>;

/** Whether a circle of radius r at (x, z) is clear of every lane and thing, and (with `plots`) of every plot. */
function clearOf(x: number, z: number, r: number, L: Ground, things: readonly Clear[], plots: boolean): boolean {
  for (const l of L.lanes) if (distToSegment(x, z, l.x0, l.z0, l.x1, l.z1) < laneWidth(l) / 2 + r + LANE_MARGIN) return false;
  for (const t of things) if (Math.hypot(x - t.x, z - t.z) < t.r + r + THING_MARGIN) return false;
  if (plots) {
    const m = r + PATCH_MARGIN;
    for (const p of L.patches) if (x > p.x0 - m && x < p.x1 + m && z > p.z0 - m && z < p.z1 + m) return false;
  }
  return true;
}

/** How far back (toward -z) a thing of this height hides the ground on screen, metres. */
export function hides(height: number): number {
  return height / Math.tan((CAMERA.pitch * Math.PI) / 180);
}

/** How deep into a plot's near edge a tree may hide it on screen, metres: its margin, which holds no thing (the things
 * have their own test below), so the green strips between plots can take trees (chat 16's look). */
export const PLOT_HIDE = 1;

/** Whether a tree of canopy radius r and height h at (x, z) stands in front of a plot or a thing: a thing lies, across
 * the canopy's width, in the strip the tree hides on screen, or the strip reaches more than PLOT_HIDE into a plot. */
export function inFront(x: number, z: number, r: number, h: number, L: Ground, things: readonly Clear[]): boolean {
  const back = z - hides(h) - r;
  for (const p of L.patches) if (p.x1 > x - r && p.x0 < x + r && Math.min(p.z1, z) - Math.max(p.z0, back) > PLOT_HIDE) return true;
  for (const t of things) if (Math.abs(t.x - x) < r + t.r && t.z + t.r > back && t.z - t.r < z) return true;
  return false;
}

/** No ground to keep off: for a prop that stands on a road's verge, between the road and its plots. */
const NOWHERE: Ground = { patches: [], lanes: [] };

function pickBy(table: readonly Plant[], u: number): Plant {
  const total = table.reduce((a, p) => a + p.per100, 0);
  let acc = 0;
  for (const p of table) {
    acc += p.per100 / total;
    if (u < acc) return p;
  }
  return table[table.length - 1];
}

/** Everything that grows and sways under the beam: the plants and rocks of the open ground, the corn on the fields
 * (fillers.ts) and the hedges between plots (hedges.ts). Nothing at dress 0; the corn and the hedges are whole at 1, since half a field of it reads as a field that was eaten. */
export function planGreen(seed: number, half: number, L: Ground, things: readonly Clear[], dress: Dress): Prop[] {
  if (dress === 0) return [];
  return [...planPlants(seed, half, L, things, dress), ...planCorn(seed, L, things), ...planHedges(seed, L.patches)];
}

/** The plants and rocks: groves of trees and single low plants on the open ground, the same for the same seed and
 * layout; none at dress 0, half the tries at 1. */
export function planPlants(seed: number, half: number, L: Ground, things: readonly Clear[], dress: Dress): Prop[] {
  if (dress === 0) return [];
  const share = dress === 2 ? 1 : 0.5;
  const area100 = (2 * half) ** 2 / 100;
  const r = rng((seed ^ 0x6a33e1) >>> 0);
  const out: Prop[] = [];
  const inside = (x: number, z: number, m: number) => Math.abs(x) < half - m && Math.abs(z) < half - m;
  const groves = Math.round(GROVES_PER100 * area100 * share);
  const placed: { x: number; z: number; r: number }[] = [];
  // A grove counts once one of its trees stands; spots are tried until the count is met (GROVE_TRIES each), so groves
  // fill the free green between the plots and not only the open ground at the edges (chat 16's look).
  for (let g = 0, tries = 0; g < groves && tries < groves * GROVE_TRIES; tries++) {
    const before = placed.length;
    const cx = (r() * 2 - 1) * half;
    const cz = (r() * 2 - 1) * half;
    const n = 1 + Math.floor(r() * GROVE_MAX);
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2;
      const d = k === 0 ? 0 : GROVE_SPREAD * Math.sqrt(r());
      const x = cx + Math.cos(a) * d;
      const z = cz + Math.sin(a) * d;
      const t = pickBy(TREES, r());
      const scale = t.scale[0] + r() * (t.scale[1] - t.scale[0]);
      const yaw = r() * Math.PI * 2;
      const cr = t.clear * scale;
      const h = (t.height ?? 0) * scale;
      // Trees in one grove may touch but not stand in one another.
      const crowded = placed.some((p) => Math.hypot(p.x - x, p.z - z) < (p.r + cr) * 0.7);
      if (!inside(x, z, cr) || crowded || !clearOf(x, z, cr, L, things, true) || inFront(x, z, cr, h, L, things)) continue;
      placed.push({ x, z, r: cr });
      out.push({ model: t.model, x, z, yaw, scale });
      // Its understorey: grass and a bush gathered round the trunk, as Synty's scene sets them.
      for (let u = 0; u < UNDER; u++) {
        const ua = r() * Math.PI * 2;
        const ud = cr * (0.5 + r() * 0.9);
        const ux = x + Math.cos(ua) * ud;
        const uz = z + Math.sin(ua) * ud;
        const p = pickBy(UNDER_PLANTS, r());
        const us = p.scale[0] + r() * (p.scale[1] - p.scale[0]);
        const uy = r() * Math.PI * 2;
        if (inside(ux, uz, p.clear * us) && clearOf(ux, uz, p.clear * us, L, things, true)) out.push({ model: p.model, x: ux, z: uz, yaw: uy, scale: us });
      }
    }
    if (placed.length > before) g++;
  }
  const lows = Math.round(LOW.reduce((a, p) => a + p.per100, 0) * area100 * share);
  for (let k = 0; k < lows; k++) {
    const x = (r() * 2 - 1) * half;
    const z = (r() * 2 - 1) * half;
    const p = pickBy(LOW, r());
    const scale = p.scale[0] + r() * (p.scale[1] - p.scale[0]);
    const yaw = r() * Math.PI * 2;
    const cr = p.clear * scale;
    if (!inside(x, z, cr) || !clearOf(x, z, cr, L, things, true)) continue;
    if (placed.some((q) => Math.hypot(q.x - x, q.z - z) < q.r * 0.5)) continue;
    out.push({ model: p.model, x, z, yaw, scale });
  }
  return out;
}

/** A free spot for a fixed prop inside a plot: `tries` random points, the first clear of the lanes and things. */
function spotIn(p: Layout['patches'][number], cr: number, L: Ground, things: readonly Clear[], r: () => number, tries = 40):
  { x: number; z: number } | null {
  const m = cr + INSIDE_MARGIN;
  if (p.x1 - p.x0 <= 2 * m || p.z1 - p.z0 <= 2 * m) return null;
  for (let k = 0; k < tries; k++) {
    const x = p.x0 + m + r() * (p.x1 - p.x0 - 2 * m);
    const z = p.z0 + m + r() * (p.z1 - p.z0 - 2 * m);
    if (clearOf(x, z, cr, L, things, false)) return { x, z };
  }
  return null;
}

/** The fixed props (Q42): one a farmstead (a well), a yard (a trough) and a house plot (a bench), a signpost where a
 * branch meets or crosses the main road, power poles along the main road; none at dress 0. Each kept clear of the things,
 * the lanes and the props placed before it. */
export function planFixed(seed: number, half: number, L: Ground, things: readonly Clear[], dress: Dress): Prop[] {
  if (dress === 0) return [];
  const r = rng((seed ^ 0xf1e3d) >>> 0);
  const out: Prop[] = [];
  const taken: Clear[] = [...things];
  const put = (model: string, x: number, z: number, yaw: number, clear: number) => {
    out.push({ model, x, z, yaw, scale: FIXED_SCALE });
    taken.push({ x, z, r: clear * FIXED_SCALE });
  };
  for (const p of L.patches) {
    const f = p.type === 'farmstead' ? FIXED.well : p.type === 'yard' ? FIXED.trough : p.type === 'housePlot' ? FIXED.bench : null;
    if (!f) continue;
    const cr = f.clear * FIXED_SCALE;
    const s = spotIn(p, cr, L, taken, r);
    // Troughs and benches square to the plot (TOR-T12-Q16), the well at any turn.
    if (s) put(f.model, s.x, s.z, f === FIXED.well ? r() * Math.PI * 2 : (Math.floor(r() * 4) * Math.PI) / 2, f.clear);
  }
  const mains = L.lanes.filter((l) => l.cls === 'main');
  // On the verge at a corner of the crossing, the first of the four that is clear of the things.
  for (const l of L.lanes.filter((q) => q.cls === 'branch')) {
    for (const m of mains) {
      const up = l.x0 === l.x1;
      if (up === (m.x0 === m.x1)) continue;
      const [cx, cz] = up ? [l.x0, m.z0] : [m.x0, l.z0];
      if (distToSegment(cx, cz, l.x0, l.z0, l.x1, l.z1) > 0 || distToSegment(cx, cz, m.x0, m.z0, m.x1, m.z1) > 0) continue;
      const ox = laneWidth(up ? l : m) / 2 + SETBACK / 2;
      const oz = laneWidth(up ? m : l) / 2 + SETBACK / 2;
      const at = [[1, -1], [-1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + a * ox, cz + b * oz])
        .find(([x, z]) => clearOf(x, z, 0, NOWHERE, taken, false));
      if (at) put(FIXED.sign.model, at[0], at[1], up ? 0 : Math.PI / 2, 0);
    }
  }
  // Poles: walked along each run of main road a metre at a time, one wherever no pole stands within POLE_STEP (the
  // road is many short runs, chat 15's first try put none on level 6), always on the run's left side.
  const poles: { x: number; z: number }[] = [];
  for (const l of mains) {
    const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
    if (len === 0) continue;
    const ux = (l.x1 - l.x0) / len;
    const uz = (l.z1 - l.z0) / len;
    const side = laneWidth(l) / 2 + POLE_OFF;
    for (let t = 0; t <= len; t += 1) {
      const x = l.x0 + ux * t + uz * side;
      const z = l.z0 + uz * t - ux * side;
      if (poles.some((q) => Math.hypot(q.x - x, q.z - z) < POLE_STEP)) continue;
      if (L.lanes.some((o) => o !== l && distToSegment(x, z, o.x0, o.z0, o.x1, o.z1) < laneWidth(o) / 2 + SETBACK)) continue;
      const cr = FIXED.pole.clear * FIXED_SCALE * 0.3;
      if (Math.abs(x) < half - 1 && Math.abs(z) < half - 1 && clearOf(x, z, cr, NOWHERE, taken, false)) {
        poles.push({ x, z });
        // The cross-arm (the model's x) across the road, so the wires would run along it.
        put(FIXED.pole.model, x, z, Math.atan2(-uz, ux) + Math.PI / 2, FIXED.pole.clear * 0.3);
      }
    }
  }
  return out;
}
