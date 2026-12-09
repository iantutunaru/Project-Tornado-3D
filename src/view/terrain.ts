// Synty's terrain, T1 (TOR-T12-Q50 to Q61): the ground laid from Synty's own ground pieces the way its Farm demo scene
// lays them, in place of the painted ground, behind `&terrain=synty`. View only: the sim never sees it.
//
// The pieces (role "ground" in the bundle, tools/synty_build.py; every one recoloured onto the Farm atlas, so all draw
// one material, Q59): grass slabs as the world's floor on an 18 m grid, their relief flattened to a fifth inside the
// world and kept past its edge (Q57); each plot covered by overlapping dirt blobs in its type's swatch, their outline
// inside the 1 m margin round its footprint (Q56, Q60); one ridge, cut from Synty's row tile, under each crop row of a
// field, stretched along the row only (Q55); a dirt skirt under each building (Q58); the court paved in Town's blocks
// (Q60); a stone path from a house plot's door toward its house (Q60); grass-edge strips along both sides of each road
// outside the plots (Q50). Each ground piece is flattened to a centimetre or so, its normals kept as Synty made them,
// so the light still shows its relief; all stay under the blob shadows (0.033), the goal ring (0.036) and the ring
// meter (0.04). The road pieces come from roadPieces.ts. Everything is baked into one geometry a 35 m chunk and
// material, one draw a chunk, so the camera skips a chunk off screen (Q61).
// Coordinates as in place.ts: x across the screen, z down it. A piece's local frame is three's: yaw turns it about y.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Lane, LaneClass, PatchRect } from '../sim/place.ts';
import type { PatchType } from '../sim/levels.ts';
import { rng } from '../sim/rng.ts';
import { laneWidth, MAIN_WIDTH } from './ground.ts';
import type { Part } from './models.ts';
import { RELIEF, ROAD_WIDTH, scaleOf, turn, type Piece } from './roadPieces.ts';

/** One piece laid: its model; its local scales across (x), up (y) and along (z); its turn about y; where its origin goes. */
export interface Place {
  model: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  sx: number;
  sy: number;
  sz: number;
}

/** A piece's size from its geometry, metres: its bounds, its height, and the radii round its origin from above, the
 * nearest edge (rIn: a circle that size lies inside it whichever way it turns) and the farthest point (rOut). */
export interface Dims {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  h: number;
  rIn: number;
  rOut: number;
}

/** The ground models by role (art/synty-converted/farm_kinds.glb, tools/synty_models.json). */
export const FLOOR = 'SM_Generic_Ground_Flat_01';
export const RIDGE = 'ridge';
export const SKIRT = 'SM_Env_Dirt_Skirt_01';
export const EDGE = 'SM_Env_Road_GrassEdge_01';
export const COURT = 'court_block';
export const PATH = 'house_path';
/** Each plot type's ground (Q60): a dirt blob in its swatch, Town's blocks for the court, grass (the floor) for the
 * house plot. */
export const PLOT_GROUND: Record<PatchType, string | null> = {
  field: 'dirt_dark', fencedField: 'dirt_dark', yard: 'dirt_grey', machineYard: 'dirt_dark', greenhouseRow: 'dirt_tan',
  housePlot: null, farmstead: COURT,
};
export const GROUND_MODELS = [FLOOR, RIDGE, SKIRT, EDGE, COURT, PATH, 'dirt_dark', 'dirt_grey', 'dirt_tan'];

/** The floor's grid step, metres (the slab is 20.7 by 19.2 m, so neighbours overlap whichever way each is turned), and
 * how far past the world's edge it goes. */
export const FLOOR_STEP = 18;
export const FLOOR_PAST = 18;
/** The floor's relief inside the world, a share of Synty's 0.46 m (Q57); past the edge it keeps all of it. */
export const FLOOR_RELIEF = 0.2;
/** Every other slab sits this much lower, so two overlapping slabs never draw at one depth. */
export const FLOOR_STAGGER = 0.004;
/** The margin round a plot's things inside its footprint (place.ts, rectOf), metres: the blobs' outline stays in it. */
export const MARGIN = 1;
/** The largest blob cell, metres; the real one also keeps the blob inside the margin (blobCell). */
export const BLOB_CELL = 3;
/** Heights, metres: each piece's lift (its lowest point) and the height its relief is flattened to. */
export const H = {
  blob: { y: 0.002, h: 0.01, step: 0.0015 },
  court: { y: 0.002, h: 0.012 },
  ridge: { y: 0.017, h: 0.012 },
  skirt: { y: 0.017, h: 0.012 },
  path: { y: 0.004, h: 0.004 },
  edge: { y: 0.001, h: 0.012 },
};
/** The court's tiles, metres a side (Town's 1.5 m blocks scaled up: about 77k triangles at 1.5 m on a 30 m court). */
export const COURT_TILE = 3;
/** The kinds that get a dirt skirt (Q58). */
export const BUILDINGS = new Set(['shed', 'house', 'greenhouse', 'barn', 'silo']);
/** A skirt's half side over its building's footprint radius. */
export const SKIRT_REACH = 1;
/** A house plot's path stops this far short of its house's centre, over the house's footprint radius. */
export const PATH_STOP = 0.7;
/** Grass edges: none within this of a node on their road (a junction or an end), and none shorter, metres. */
export const EDGE_CLEAR = MAIN_WIDTH / 2 + 0.5;
export const EDGE_MIN = 1.5;
/** A crop row: crops within this of each other across the row are one row, metres (rows stand 1 m or more apart, the
 * sim's jitter is 0.15). */
export const ROW_TOL = 0.4;
/** The chunk the ground is merged by, metres (Q61). */
export const CHUNK = 35;

// ---- Measuring a piece.

/** A piece's size from its parts' positions (in the bundle's frame, before any laying). rIn is the distance from the
 * origin to the nearest edge of the outline's convex hull from above, rOut to the farthest vertex. */
export function dimsOf(parts: readonly Part[]): Dims {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y0 = Infinity, y1 = -Infinity, rOut = 0;
  const pts: [number, number][] = [];
  for (const p of parts) {
    const a = p.geometry.getAttribute('position');
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      rOut = Math.max(rOut, Math.hypot(x, z));
      pts.push([x, z]);
    }
  }
  return { x0, x1, z0, z1, h: y1 - y0, rIn: hullReach(pts), rOut };
}

/** The distance from the origin to the nearest edge of the points' convex hull (0 when the origin is outside it). */
export function hullReach(pts: readonly [number, number][]): number {
  const ps = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (ps.length < 3) return 0;
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: [number, number][]) => {
    const h: [number, number][] = [];
    for (const p of list) {
      while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  const hull = [...half(ps), ...half([...ps].reverse())];
  let r = Infinity;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-9) continue;
    // Counter-clockwise hull: the origin is inside when it lies left of every edge.
    const side = cross(a, b, [0, 0]) / len;
    if (side < 0) return 0;
    r = Math.min(r, side);
  }
  return Number.isFinite(r) ? r : 0;
}

// ---- The plan.

/** A thing as the terrain needs it: where it stands, its footprint radius, its turn and its kind's id. */
export interface Thing {
  x: number;
  z: number;
  r: number;
  yaw: number;
  kind: string;
}

export interface TerrainInput {
  seed: number;
  half: number;
  patches: readonly PatchRect[];
  lanes: readonly Lane[];
  things: readonly Thing[];
  dims: ReadonlyMap<string, Dims>;
}

function need(dims: ReadonlyMap<string, Dims>, model: string): Dims {
  const d = dims.get(model);
  if (!d) throw new Error(`the Synty bundle has no ground piece ${model} (npm run kinds)`);
  return d;
}

/** The floor: slabs on an FLOOR_STEP grid over the world and FLOOR_PAST beyond, each a random quarter turn, its top at
 * y 0; inside the world its relief flattened to FLOOR_RELIEF, every other slab FLOOR_STAGGER lower. */
export function planFloor(seed: number, half: number, d: Dims): Place[] {
  const r = rng(seed ^ 0x51ab);
  const n = Math.ceil((2 * (half + FLOOR_PAST)) / FLOOR_STEP);
  const out: Place[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = (i - (n - 1) / 2) * FLOOR_STEP;
      const z = (j - (n - 1) / 2) * FLOOR_STEP;
      const inside = Math.abs(x) - FLOOR_STEP / 2 < half && Math.abs(z) - FLOOR_STEP / 2 < half;
      const sy = inside ? FLOOR_RELIEF : 1;
      const drop = ((i + j) % 2) * FLOOR_STAGGER;
      out.push({ model: FLOOR, x, z, y: -d.h * sy - drop, yaw: Math.floor(r() * 4) * (Math.PI / 2), sx: 1, sy, sz: 1 });
    }
  }
  return out;
}

/** The cell a plot's blobs are laid on, metres: as large as BLOB_CELL allows while a blob big enough to cover its cell
 * (whichever way it turns) still keeps its outline within MARGIN past the cell's outer edge. */
export function blobCell(d: Dims): number {
  const k = d.rOut / d.rIn / Math.SQRT2 - 0.5;
  return k <= 0 ? BLOB_CELL : Math.min(BLOB_CELL, (0.97 * MARGIN) / k);
}

/** One plot's blobs: a grid over the footprint less its margin, one blob a cell at a random turn, scaled so the circle
 * through its cell's corners lies inside its outline. */
export function planBlobs(p: PatchRect, model: string, d: Dims, r: () => number): Place[] {
  const ix0 = p.x0 + MARGIN, ix1 = p.x1 - MARGIN, iz0 = p.z0 + MARGIN, iz1 = p.z1 - MARGIN;
  if (ix1 <= ix0 || iz1 <= iz0) return [];
  const c = blobCell(d);
  const nx = Math.ceil((ix1 - ix0) / c - 1e-9);
  const nz = Math.ceil((iz1 - iz0) / c - 1e-9);
  const cw = (ix1 - ix0) / nx;
  const cd = (iz1 - iz0) / nz;
  const s = Math.hypot(cw, cd) / 2 / d.rIn;
  const out: Place[] = [];
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const k = out.length;
      out.push({ model, x: ix0 + (i + 0.5) * cw, z: iz0 + (j + 0.5) * cd, y: H.blob.y + (k % 4) * H.blob.step,
        yaw: r() * Math.PI * 2, sx: s, sy: H.blob.h / d.h, sz: s });
    }
  }
  return out;
}

/** A field's crop rows: the crops inside its footprint grouped by the coordinate across its long side (place.ts plants
 * a field's rows along its front, the long side), or across the other side when that gives no 2 to 4 rows. Each row:
 * the axis it runs along, its coordinate across, its first and last crop along. */
export interface Row { along: 'x' | 'z'; c: number; a0: number; a1: number; n: number }
export function cropRows(p: PatchRect, crops: readonly { x: number; z: number }[]): Row[] {
  const mine = crops.filter((q) => q.x >= p.x0 && q.x <= p.x1 && q.z >= p.z0 && q.z <= p.z1);
  const long: 'x' | 'z' = p.x1 - p.x0 >= p.z1 - p.z0 ? 'x' : 'z';
  for (const along of [long, long === 'x' ? 'z' : 'x'] as const) {
    const across = along === 'x' ? 'z' : 'x';
    const sorted = [...mine].sort((a, b) => a[across] - b[across]);
    const groups: { x: number; z: number }[][] = [];
    for (const q of sorted) {
      const g = groups[groups.length - 1];
      if (g && q[across] - g[g.length - 1][across] <= ROW_TOL) g.push(q);
      else groups.push([q]);
    }
    if (groups.length < 2 || groups.length > 4 || groups.some((g) => g.length < 2)) continue;
    return groups.map((g) => ({
      along, c: g.reduce((s, q) => s + q[across], 0) / g.length,
      a0: Math.min(...g.map((q) => q[along])), a1: Math.max(...g.map((q) => q[along])), n: g.length,
    }));
  }
  return [];
}

/** A ridge under each row, from half a crop's step before its first crop to half a step past its last; the ridge runs
 * along its own z, so a row along x turns it a quarter. */
export function planRidges(rows: readonly Row[], d: Dims): Place[] {
  const len = d.z1 - d.z0;
  return rows.map((row) => {
    const step = (row.a1 - row.a0) / Math.max(1, row.n - 1);
    const a0 = row.a0 - step / 2;
    const a1 = row.a1 + step / 2;
    const mid = (a0 + a1) / 2;
    return { model: RIDGE, x: row.along === 'x' ? mid : row.c, z: row.along === 'x' ? row.c : mid, y: H.ridge.y,
      yaw: row.along === 'x' ? Math.PI / 2 : 0, sx: 1, sy: H.ridge.h / d.h, sz: (a1 - a0) / len };
  });
}

/** The court's blocks: whole tiles near COURT_TILE a side over the court's footprint. */
export function planCourt(p: PatchRect, d: Dims): Place[] {
  const w = p.x1 - p.x0, dd = p.z1 - p.z0;
  const nx = Math.max(1, Math.round(w / COURT_TILE));
  const nz = Math.max(1, Math.round(dd / COURT_TILE));
  const tw = w / nx, td = dd / nz;
  const out: Place[] = [];
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      out.push({ model: COURT, x: p.x0 + (i + 0.5) * tw, z: p.z0 + (j + 0.5) * td, y: H.court.y, yaw: 0,
        sx: tw / (d.x1 - d.x0), sy: H.court.h / d.h, sz: td / (d.z1 - d.z0) });
    }
  }
  return out;
}

/** Where a road ends at a plot: a lane's end inside its footprint (the door, roads.ts). */
export function doorOf(p: PatchRect, lanes: readonly Lane[]): { x: number; z: number } | null {
  const inside = (x: number, z: number) => x >= p.x0 - 1e-6 && x <= p.x1 + 1e-6 && z >= p.z0 - 1e-6 && z <= p.z1 + 1e-6;
  for (const l of lanes) {
    if (inside(l.x1, l.z1)) return { x: l.x1, z: l.z1 };
    if (inside(l.x0, l.z0)) return { x: l.x0, z: l.z0 };
  }
  return null;
}

/** A house plot's stone path: from its door straight toward its house, stopping PATH_STOP of the house's radius short
 * of its centre. */
export function planPath(p: PatchRect, lanes: readonly Lane[], things: readonly Thing[], d: Dims): Place[] {
  const door = doorOf(p, lanes);
  const house = things.find((t) => t.kind === 'house' && t.x >= p.x0 && t.x <= p.x1 && t.z >= p.z0 && t.z <= p.z1);
  if (!door || !house) return [];
  const dx = house.x - door.x, dz = house.z - door.z;
  const dist = Math.hypot(dx, dz);
  const len = dist - house.r * PATH_STOP;
  if (len < 0.5) return [];
  const ux = dx / dist, uz = dz / dist;
  return [{ model: PATH, x: door.x + (ux * len) / 2, z: door.z + (uz * len) / 2, y: H.path.y, yaw: Math.atan2(ux, uz),
    sx: 1, sy: d.h > 1e-4 ? H.path.h / d.h : 1, sz: len / (d.z1 - d.z0) }];
}

/** A dirt skirt under each building, square to it, its half side SKIRT_REACH times its footprint radius. */
export function planSkirts(things: readonly Thing[], d: Dims): Place[] {
  const side = Math.max(d.x1 - d.x0, d.z1 - d.z0);
  return things.filter((t) => BUILDINGS.has(t.kind)).map((t) => {
    const s = (2 * t.r * SKIRT_REACH) / side;
    return { model: SKIRT, x: t.x, z: t.z, y: H.skirt.y, yaw: t.yaw, sx: s, sy: H.skirt.h / d.h, sz: s };
  });
}

/** The stretches of a road's side where a grass edge lies: the lane's length less EDGE_CLEAR round every node on it
 * (where another road meets it, or it ends) and less wherever the strip would lie on a plot. */
export function edgeRuns(l: Lane, side: 1 | -1, width: number, lanes: readonly Lane[], patches: readonly PatchRect[]):
  { a0: number; a1: number; c: number }[] {
  const alongX = l.z0 === l.z1;
  const a = (x: number, z: number) => (alongX ? x : z);
  const lo = Math.min(a(l.x0, l.z0), a(l.x1, l.z1));
  const hi = Math.max(a(l.x0, l.z0), a(l.x1, l.z1));
  const line = alongX ? l.z0 : l.x0;
  const c = line + side * (laneWidth(l) / 2 + width / 2);
  const cut: [number, number][] = [];
  for (const m of lanes) {
    for (const [x, z] of [[m.x0, m.z0], [m.x1, m.z1]] as const) {
      const across = alongX ? z : x;
      const at = a(x, z);
      if (Math.abs(across - line) < 1e-6 && at >= lo - 1e-6 && at <= hi + 1e-6) cut.push([at - EDGE_CLEAR, at + EDGE_CLEAR]);
    }
  }
  const s0 = c - width / 2, s1 = c + width / 2;
  for (const p of patches) {
    const [p0, p1, q0, q1] = alongX ? [p.x0, p.x1, p.z0, p.z1] : [p.z0, p.z1, p.x0, p.x1];
    if (s1 > q0 && s0 < q1) cut.push([p0, p1]);
  }
  cut.sort((u, v) => u[0] - v[0]);
  const out: { a0: number; a1: number; c: number }[] = [];
  let at = lo;
  for (const [u0, u1] of cut) {
    if (u0 > at && Math.min(u0, hi) - at >= EDGE_MIN) out.push({ a0: at, a1: Math.min(u0, hi), c });
    at = Math.max(at, u1);
    if (at >= hi) break;
  }
  if (hi - at >= EDGE_MIN) out.push({ a0: at, a1: hi, c });
  return out;
}

/** Grass edges along both sides of each road outside the plots, at the road class's scale across, stretched along. */
export function planEdges(lanes: readonly Lane[], patches: readonly PatchRect[], d: Dims): Place[] {
  const out: Place[] = [];
  for (const l of lanes) {
    if (Math.hypot(l.x1 - l.x0, l.z1 - l.z0) < 1e-6) continue;
    const alongX = l.z0 === l.z1;
    const s = scaleOf(l.cls);
    const width = (d.x1 - d.x0) * s;
    for (const side of [1, -1] as const) {
      for (const run of edgeRuns(l, side, width, lanes, patches)) {
        const mid = (run.a0 + run.a1) / 2;
        // The strip's own z runs along the road; the far side's is turned round, so its profile mirrors.
        const yaw = (alongX ? Math.PI / 2 : 0) + (side < 0 ? Math.PI : 0);
        out.push({ model: EDGE, x: alongX ? mid : run.c, z: alongX ? run.c : mid, y: H.edge.y, yaw,
          sx: s, sy: H.edge.h / d.h, sz: (run.a1 - run.a0) / (d.z1 - d.z0) });
      }
    }
  }
  return out;
}

/** The whole ground but the roads, for a level. */
export function planTerrain(t: TerrainInput): Place[] {
  const r = rng(t.seed ^ 0x7e11a1);
  const out = planFloor(t.seed, t.half, need(t.dims, FLOOR));
  const crops = t.things.filter((q) => q.kind === 'crop');
  for (const p of t.patches) {
    const g = PLOT_GROUND[p.type];
    if (g === COURT) out.push(...planCourt(p, need(t.dims, COURT)));
    else if (g) out.push(...planBlobs(p, g, need(t.dims, g), r));
    if (p.type === 'field' || p.type === 'fencedField') out.push(...planRidges(cropRows(p, crops), need(t.dims, RIDGE)));
    if (p.type === 'housePlot') out.push(...planPath(p, t.lanes, t.things, need(t.dims, PATH)));
  }
  out.push(...planSkirts(t.things, need(t.dims, SKIRT)));
  out.push(...planEdges(t.lanes, t.patches, need(t.dims, EDGE)));
  return out;
}

// ---- The roads as places (roadPieces.ts's pieces, Q52's fit applied).

/** A road piece as a place: at its class's scale, its relief flattened as roadPieces.ts flattens it. */
export function roadPlace(p: Piece): Place {
  const s = scaleOf(p.model.includes('Gravel') ? 'main' : 'branch');
  return { model: p.model, x: p.x, y: p.y, z: p.z, yaw: p.yaw, sx: s * (p.sx ?? 1), sy: s * RELIEF, sz: s * p.along };
}

/** The road width a piece must keep across each of its arms (Q52: never below it). */
export const minExtent = (cls: LaneClass): number => ROAD_WIDTH[cls];
export { turn };

// ---- Merging into chunks.

const ATTRS = ['position', 'normal', 'uv', 'color'];

/** One geometry a chunk and material: each place's parts scaled (their normals kept, so the flattened relief still
 * shades), turned and moved, then merged. A place belongs to the chunk its origin is in. */
export function mergeChunks(places: readonly Place[], models: ReadonlyMap<string, Part[]>, size = CHUNK): THREE.Mesh[] {
  const groups = new Map<string, { material: THREE.Material; geos: THREE.BufferGeometry[] }>();
  const scale = new THREE.Matrix4();
  const move = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (const p of places) {
    const parts = models.get(p.model);
    if (!parts) throw new Error(`the Synty bundle has no ground piece ${p.model} (npm run kinds)`);
    const key0 = `${Math.floor(p.x / size)},${Math.floor(p.z / size)}`;
    for (const part of parts) {
      const g = part.geometry.clone();
      for (const name of Object.keys(g.attributes)) if (!ATTRS.includes(name)) g.deleteAttribute(name);
      if (!g.getAttribute('color')) {
        const n = g.getAttribute('position').count;
        g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      }
      const normal = g.getAttribute('normal')?.clone();
      g.applyMatrix4(scale.makeScale(p.sx, p.sy, p.sz));
      if (normal) g.setAttribute('normal', normal);
      g.applyMatrix4(move.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromAxisAngle(up, p.yaw), new THREE.Vector3(1, 1, 1)));
      const key = `${key0}|${part.material.uuid}`;
      let grp = groups.get(key);
      if (!grp) groups.set(key, (grp = { material: part.material, geos: [] }));
      grp.geos.push(g);
    }
  }
  const out: THREE.Mesh[] = [];
  for (const { material, geos } of groups.values()) {
    const indexed = geos.some((g) => g.index);
    const same = geos.map((g) => (indexed && !g.index ? g.setIndex([...Array(g.getAttribute('position').count).keys()]) : g));
    const merged = mergeGeometries(same, false);
    if (!merged) throw new Error('the ground pieces could not be merged (their attributes differ)');
    for (const g of geos) g.dispose();
    merged.computeBoundingSphere();
    out.push(new THREE.Mesh(merged, material));
  }
  return out;
}
