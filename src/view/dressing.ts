// The dressing inside the world (TOR-T12-Q33 to Q36, Q40, Q42; TOR-T21): what grows there and cannot be lifted, and the
// fixed props of the yards, at a density the `&dress=0|1|2` switch picks (Q36: 2 is the full density, 1 half, 0 none).
// View only, like scenery.ts: the sim never sees it, and nothing here can be lifted.
//
// What grows has files of its own: the woods (woods.ts), the corn (fillers.ts), the hedges (hedges.ts). Greens only
// (Q40). The open ground's groves, rocks and lone bushes went with the open ground (TOR-T21).
// Fixed props (Q42): a well on the farmstead, a trough in each yard, a bench on each house plot, a signpost where a
// branch meets or crosses the main road, power poles along the main road; each clear of the things and the lanes.
import { SETBACK } from '../sim/farmMap.ts';
import type { Layout } from '../sim/place.ts';
import { rng } from '../sim/rng.ts';
import { planCorn, planOrchards } from './fillers.ts';
import { laneWidth } from './ground.ts';
import { planHedges } from './hedges.ts';
import { borderCover, type Clear, type Prop } from './scenery.ts';
import { planWindbreak, planWoods } from './woods.ts';

/** The switch's levels: 0 none, 1 half, 2 full (TOR-T12-Q36). */
export type Dress = 0 | 1 | 2;

export function readDress(v: string | null): Dress {
  return v === '0' ? 0 : v === '1' ? 1 : 2;
}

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

/** A fixed prop's margins: off a lane's side, and beyond a thing's footprint, metres. */
const LANE_MARGIN = 0.4;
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

/** Whether a circle of radius r at (x, z) is clear of every lane and thing. */
function clearOf(x: number, z: number, r: number, L: Pick<Layout, 'lanes'>, things: readonly Clear[]): boolean {
  return L.lanes.every((l) => distToSegment(x, z, l.x0, l.z0, l.x1, l.z1) >= laneWidth(l) / 2 + r + LANE_MARGIN)
    && things.every((t) => Math.hypot(x - t.x, z - t.z) >= t.r + r + THING_MARGIN);
}

/** No road to keep off: for a prop that stands on a road's verge, between the road and its plots. */
const NOWHERE: Pick<Layout, 'lanes'> = { lanes: [] };

/** Everything that grows and sways under the beam: the woods and the farmstead's windbreak (woods.ts), the corn on the
 * fields and the orchards' trees (fillers.ts) and the hedges between plots (hedges.ts). Nothing at dress 0; at 1 every other plant of the
 * woods, the corn and the hedges whole, since half a field of corn reads as a field that was eaten. */
export function planGreen(seed: number, half: number, L: Ground, things: readonly Clear[], dress: Dress): Prop[] {
  if (dress === 0) return [];
  const woods = planWoods(seed, half, L, things);
  return [...(dress === 2 ? woods : woods.filter((_, k) => k % 2 === 0)), ...planWindbreak(seed, L), ...planCorn(seed, L, things), ...planOrchards(seed, L, things),
    ...planHedges(seed, L.patches)];
}

/** A free spot for a fixed prop inside a plot: `tries` random points, the first clear of the lanes and things. */
function spotIn(p: Layout['patches'][number], cr: number, L: Ground, things: readonly Clear[], r: () => number, tries = 40):
  { x: number; z: number } | null {
  const m = cr + INSIDE_MARGIN;
  if (p.x1 - p.x0 <= 2 * m || p.z1 - p.z0 <= 2 * m) return null;
  for (let k = 0; k < tries; k++) {
    const x = p.x0 + m + r() * (p.x1 - p.x0 - 2 * m);
    const z = p.z0 + m + r() * (p.z1 - p.z0 - 2 * m);
    if (clearOf(x, z, cr, L, things)) return { x, z };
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
      // A hundredth of a metre for the rounding: a point on the road can come out a hair off it.
      if (distToSegment(cx, cz, l.x0, l.z0, l.x1, l.z1) > 0.01 || distToSegment(cx, cz, m.x0, m.z0, m.x1, m.z1) > 0.01) continue;
      const ox = laneWidth(up ? l : m) / 2 + SETBACK / 2;
      const oz = laneWidth(up ? m : l) / 2 + SETBACK / 2;
      const at = [[1, -1], [-1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + a * ox, cz + b * oz])
        .find(([x, z]) => clearOf(x, z, 0, NOWHERE, taken));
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
      if (Math.abs(x) < half - 1 && Math.abs(z) < half - 1 && clearOf(x, z, cr, NOWHERE, taken)) {
        poles.push({ x, z });
        // The cross-arm (the model's x) across the road, so the wires would run along it.
        put(FIXED.pole.model, x, z, Math.atan2(-uz, ux) + Math.PI / 2, FIXED.pole.clear * 0.3);
      }
    }
  }
  return out;
}
