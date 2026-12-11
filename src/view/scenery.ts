// The scenery (TOR-T12-Q7, Q14): ground cover inside the world and a backdrop past its edge, from the Meadow Forest
// models in the game bundle (role "cover" and "backdrop", tools/synty_build.py). View only: the sim never sees it,
// and nothing here can be lifted. Cover is short grass, flat flowers, pebbles and a few wildflowers, sparse, scattered
// by the level's seed off the patches, the lanes and the things (so it never hides a small thing or reads as one);
// the backdrop is a stone wall along the world's edge and a band of trees past it, both open where a road goes on (gates, TOR-T21). Both are drawn
// one InstancedMesh per model part per chunk of the ground, so the camera culls the chunks it cannot see
// (docs/research/mobile-3d.md, "Methods for the art ticket").
import * as THREE from 'three';
import type { Layout } from '../sim/place.ts';
import { rng } from '../sim/rng.ts';
import { CAMERA } from '../sim/sight.ts';
import { TUNING } from '../sim/tuning.ts';
import { CROWN_PAST, CROWN_SIZE } from './crowns.ts';
import { cutTo, planWheat } from './fillers.ts';
import { laneWidth, ROAD_PAST } from './ground.ts';
import { WALL } from './wall.ts';
import { hides, inFront, planPonds } from './woods.ts';

/** One placed scenery model: its name, where it stands, its turn (radians) and its scale. */
export interface Prop {
  model: string;
  x: number;
  z: number;
  yaw: number;
  scale: number;
  /** A flat model cut to this size about its middle, metres along the model's own x and z (the wheat, fillers.ts). */
  cut?: { w: number; d: number };
}

/** A thing in the level, as the cover keeps clear of it: its centre and footprint radius, metres. */
export interface Clear {
  x: number;
  z: number;
  r: number;
}

/** A cover try that places nothing. The Meadow's short grass clump stood here (0.59 of the open cover, 0.8 of the
 * border's): from the game camera its blades drew as dark specks, Q14's dark spots (TOR-T12 chat 16); the green tufts
 * moved into the dressing (dressing.ts, planEdge), behind `&dress`. The weight stays, so the flowers and pebbles keep
 * their places and counts. */
export const NOTHING = '';

/** Cover models by weight: the cheap ones most (short grass 6 triangles, flat flowers 18, pebbles 168, wildflowers
 * 1,966; art/synty-converted/farm_kinds.json). */
export const COVER: readonly [string, number][] = [
  [NOTHING, 0.59], ['SM_Env_Flowers_Flat_01', 0.25], ['SM_Env_Rock_Small_Pile_01', 0.13],
  ['SM_Env_Wildflowers_01', 0.03],
];
/** Border cover (option d) by weight: the cheap tufts only, no wildflowers (1,966 triangles each), so the borders can
 * take more tries than the open grass; few flowers, whose white specks crowded the field edges at step 1 (chat 7). */
export const BORDER_COVER: readonly [string, number][] = [
  [NOTHING, 0.8], ['SM_Env_Flowers_Flat_01', 0.15], ['SM_Env_Rock_Small_Pile_01', 0.05],
];
/** A backdrop: the model laid along the world's edge, and the trees past it: the grid step they stand on, metres, and
 * each model's weight and scale, with the radius of its canopy (half its widest side) and its height at scale 1, metres;
 * and the one that takes the place of a tree too wide for a road's side. */
export interface TreeSet {
  edge: string;
  step: number;
  beside: readonly [string, number, number, number, number];
  models: readonly [string, number, number, number, number][];
  /** The trees reach as far as the camera sees (seenPast), not TREE_TO (TOR-T21-Q11). */
  seen?: boolean;
}
/** The backdrop (TOR-T12-Q23): the Farm pack's own trees, on the kinds' atlas, two clumps (452 and 688 triangles,
 * 10.6 m tall) and four single trees (266 to 598, 3.3 m), scaled toward the toy-sized buildings (TOR-T12-Q4), on a
 * grid close enough to leave few gaps; behind the stone wall (wall.ts, TOR-T21-Q9). The Meadow
 * trees (11,872 to 25,278 triangles each) put level 6's worst view at 2.06 million triangles (chat 3). */
export const FARM_TREES: TreeSet = {
  edge: WALL, step: 7, beside: ['SM_Generic_Tree_Patch_01', 1, 0.42, 7.8, 10.6],
  models: [['SM_Generic_Tree_Patch_02', 0.35, 0.7, 12.3, 10.6], ['SM_Generic_Tree_Patch_01', 0.35, 0.7, 7.8, 10.6],
    ['SM_Generic_Tree_01', 0.075, 1.6, 0.9, 3.3], ['SM_Generic_Tree_02', 0.075, 1.6, 0.7, 3.5],
    ['SM_Generic_Tree_03', 0.075, 1.6, 0.9, 3.5], ['SM_Generic_Tree_04', 0.075, 1.6, 0.9, 3.2]],
};

/** The backdrop that reaches as far as the camera sees (TOR-T21-Q11): our own clumps (crowns.ts), at the size the pack's
 * stood at, further apart. */
export const CROWN_TREES: TreeSet = {
  edge: WALL, step: 10.5, seen: true, beside: [CROWN_PAST, 1, 1, CROWN_SIZE.r, CROWN_SIZE.h],
  models: [[CROWN_PAST, 0.75, 1.75, CROWN_SIZE.r, CROWN_SIZE.h], [CROWN_PAST, 0.25, 1.15, CROWN_SIZE.r, CROWN_SIZE.h]],
};
/** The narrowest screen the trees are laid for, width over height: an iPhone 13's whole screen, which shows the most up
 * the screen (as ROAD_PAST). */
export const TALL_ASPECT = 390 / 844;

/** Whether a tree of canopy radius r and height h at (x, z) is ever on the screen past the world's edge: from some place of
 * the saucer inside the world, at the last size step, the ground it stands on or its top is in the picture. */
export function seenPast(x: number, z: number, half: number, r: number, h: number): boolean {
  const tanV = Math.tan((CAMERA.fov * Math.PI) / 360);
  const tanH = tanV * TALL_ASPECT;
  const [sin, cos] = [Math.sin((CAMERA.pitch * Math.PI) / 180), Math.cos((CAMERA.pitch * Math.PI) / 180)];
  const dist = TUNING.viewRadius[TUNING.viewRadius.length - 1] / tanH;
  const up = (tanV * dist) / (sin - tanV * cos);
  const down = (tanV * dist) / (sin + tanV * cos);
  if (z < -half - up - r || z > half + down + r + hides(h)) return false;
  // The widest the picture is at this z: from the saucer's place furthest down the screen that still shows it.
  return Math.abs(x) <= half + tanH * (dist + Math.min(up, half - z) * cos) + r;
}

/** Cover tries per square metre of the world; a try on a patch, a lane or a thing is dropped. */
export const COVER_DENSITY = 0.05;
/** Cover keeps this far off a patch's footprint and a lane's strip, metres. */
const COVER_MARGIN = 0.5;
/** Cover keeps this far beyond a thing's footprint, metres. */
const CLEAR_MARGIN = 0.6;
/** Border cover (the ground sheet's option d, TOR-T12-Q27): tries this far off a patch's edge or a lane's side,
 * metres, so the grass gathers where two grounds meet. */
export const BORDER_FROM = 0.5;
export const BORDER_TO = 2;
/** The wall's line past the world's edge, metres. */
export const WALL_OFF = 1.5;
/** The tree band: from this far past the edge to that far, metres, trees on a jittered grid of this step. */
export const TREE_FROM = 4;
export const TREE_TO = 34;
/** A road that reaches the world's edge goes on through the wall (TOR-T21): the wall stops this far from the road's
 * side, metres. */
export const GATE_ROOM = 0.5;

/** Where the roads go on past the world's edge: each road's strip from the edge out to ROAD_PAST, and the gap it needs
 * in the wall: the side of the world (the axis the wall runs along, and which end of the other one) and the gap's two
 * ends along it. */
export interface Gate {
  along: 'x' | 'z';
  side: 1 | -1;
  a0: number;
  a1: number;
  road: { x0: number; x1: number; z0: number; z1: number };
}

/** One gate for each end of a lane that lies on the world's edge; a lane that ends inside has none. */
export function gates(half: number, lanes: Layout['lanes']): Gate[] {
  const out: Gate[] = [];
  for (const l of lanes) {
    const w = laneWidth(l) / 2;
    const runs = l.z0 === l.z1 ? 'x' : 'z';
    const c = runs === 'x' ? l.z0 : l.x0;
    for (const end of runs === 'x' ? [l.x0, l.x1] : [l.z0, l.z1]) {
      if (Math.abs(end) < half - 1e-6) continue;
      const side = end > 0 ? 1 : -1;
      const [b0, b1] = side > 0 ? [half, half + ROAD_PAST] : [-half - ROAD_PAST, -half];
      out.push({ along: runs === 'x' ? 'z' : 'x', side, a0: c - w - GATE_ROOM, a1: c + w + GATE_ROOM,
        road: runs === 'x' ? { x0: b0, x1: b1, z0: c - w, z1: c + w } : { x0: c - w, x1: c + w, z0: b0, z1: b1 } });
    }
  }
  return out;
}

/** The middles of the wall's pieces along one side, from -line to line but for the gaps: each stretch's first and last
 * piece end where it ends, the rest evenly between, no further apart than a piece is long. */
export function wallSpots(line: number, length: number, gaps: readonly { a0: number; a1: number }[]): number[] {
  const out: number[] = [];
  let from = -line;
  for (const g of [...gaps].sort((a, b) => a.a0 - b.a0).concat({ a0: line, a1: line })) {
    const len = g.a0 - from;
    const n = Math.ceil(len / length - 1e-9);
    for (let k = 0; k < n; k++) out.push(n === 1 ? from + len / 2 : from + length / 2 + (k * (len - length)) / (n - 1));
    from = Math.max(from, g.a1);
  }
  return out;
}

function pick<T extends readonly [string, number, ...unknown[]]>(table: readonly T[], u: number): T {
  let acc = 0;
  for (const row of table) {
    acc += row[1];
    if (u < acc) return row;
  }
  return table[table.length - 1];
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}

/** Whether a point is free for cover: inside the world, off every patch, lane and thing. */
export function coverFree(x: number, z: number, half: number, L: Pick<Layout, 'patches' | 'lanes'>, things: readonly Clear[]): boolean {
  if (Math.abs(x) > half - COVER_MARGIN || Math.abs(z) > half - COVER_MARGIN) return false;
  for (const p of L.patches) {
    if (x > p.x0 - COVER_MARGIN && x < p.x1 + COVER_MARGIN && z > p.z0 - COVER_MARGIN && z < p.z1 + COVER_MARGIN) return false;
  }
  for (const l of L.lanes) if (distToSegment(x, z, l.x0, l.z0, l.x1, l.z1) < laneWidth(l) / 2 + COVER_MARGIN) return false;
  for (const t of things) if (Math.hypot(x - t.x, z - t.z) < t.r + CLEAR_MARGIN) return false;
  return true;
}

/** Whether a tree with a canopy of radius r, h metres high, at (x, z) leaves this road free: its canopy not over it, and
 * not hiding it on screen (woods.ts, inFront). */
export function offRoad(x: number, z: number, r: number, h: number, road: Gate['road']): boolean {
  if (Math.hypot(Math.max(road.x0 - x, 0, x - road.x1), Math.max(road.z0 - z, 0, z - road.z1)) < r) return false;
  return !inFront(x, z, r, h, { patches: [road as Layout['patches'][number]] }, []);
}

/** Whether a tree past the edge keeps off the farm: its canopy not over the wall or the land inside it, and not hiding
 * them on screen. `line` is the wall's, metres from the middle. */
export function offFarm(x: number, z: number, r: number, h: number, line: number): boolean {
  if (Math.hypot(Math.max(Math.abs(x) - line, 0), Math.max(Math.abs(z) - line, 0)) < r) return false;
  return !inFront(x, z, r, h, { patches: [{ x0: -line, x1: line, z0: -line, z1: line } as Layout['patches'][number]] }, []);
}

/** The level's scenery: the same seed and layout give the same props. `wallLength` is the edge model's length along
 * its long side, metres, and `edgeTurn` the turn that lays its long side along x (0 when it already is). `border`
 * adds that many cover tries a metre of patch edge and lane side, BORDER_FROM to BORDER_TO off it, from a stream of
 * their own, so the rest of the plan stays as it is without them. */
export function planScenery(seed: number, half: number, L: Pick<Layout, 'patches' | 'lanes'> & Partial<Pick<Layout, 'windbreak'>>, things: readonly Clear[],
  wallLength: number, trees: TreeSet = FARM_TREES, edgeTurn = 0, border = 0): { cover: Prop[]; backdrop: Prop[] } {
  const r = rng((seed ^ 0x5ce4e7) >>> 0);
  const cover: Prop[] = [];
  const tries = Math.round(COVER_DENSITY * (2 * half) ** 2);
  for (let k = 0; k < tries; k++) {
    const x = (r() * 2 - 1) * half;
    const z = (r() * 2 - 1) * half;
    const model = pick(COVER, r())[0];
    const yaw = r() * Math.PI * 2;
    const scale = 0.8 + r() * 0.4;
    if (model !== NOTHING && coverFree(x, z, half, L, things)) cover.push({ model, x, z, yaw, scale });
  }
  const backdrop: Prop[] = [];
  // The wall: pieces along each edge with no gap but the roads' (gates); the four sides meet at the corners.
  const line = half + WALL_OFF;
  const open = gates(half, L.lanes);
  for (const along of ['x', 'z'] as const) {
    for (const side of [-1, 1] as const) {
      const yaw = edgeTurn + (along === 'x' ? (side < 0 ? 0 : Math.PI) : (side < 0 ? Math.PI / 2 : -Math.PI / 2));
      for (const t of wallSpots(line, wallLength, open.filter((g) => g.along === along && g.side === side))) {
        backdrop.push({ model: trees.edge, x: along === 'x' ? t : side * line, z: along === 'x' ? side * line : t, yaw, scale: 1 });
      }
    }
  }
  // The trees: a jittered grid over the band from TREE_FROM past the edge to TREE_TO, or to where the camera sees, all four sides, none on a road
  // that goes on there nor in front of it, where the tilted camera would draw the tree over it, nor over or in front of the
  // wall and the farm (offFarm).
  const outer = half + (trees.seen ? ROAD_PAST : TREE_TO);
  const step = trees.step;
  for (let gx = -outer; gx < outer; gx += step) {
    for (let gz = -outer; gz < outer; gz += step) {
      const x = gx + r() * step;
      const z = gz + r() * step;
      const tree = pick(trees.models, r());
      const yaw = r() * Math.PI * 2;
      const size = 0.85 + r() * 0.35;
      const out = Math.max(Math.abs(x), Math.abs(z)) - half;
      if (out < TREE_FROM || (trees.seen ? !seenPast(x, z, half, tree[3] * tree[2] * size, tree[4] * tree[2] * size) : out > TREE_TO)) continue;
      const fits = [tree, trees.beside].find(([, , base, canopy, height]) => offFarm(x, z, canopy * base * size, height * base * size, line)
        && open.every((g) => offRoad(x, z, canopy * base * size, height * base * size, g.road)));
      if (fits) backdrop.push({ model: fits[0], x, z, yaw, scale: fits[2] * size });
    }
  }
  cover.push(...planWheat(L.patches), ...planPonds(half, L));
  if (border > 0) cover.push(...borderCover(seed, half, L, things, border));
  return { cover, backdrop };
}

/** Cover along the borders: each edge of each patch and both sides of each lane get `perMetre` tries a metre, each at
 * a random point along it and BORDER_FROM to BORDER_TO out from it; a try that is not free (coverFree) is dropped.
 * `table` gives the models by weight and `scales` the scale range (the dressing's edge tufts use their own). */
export function borderCover(seed: number, half: number, L: Pick<Layout, 'patches' | 'lanes'>, things: readonly Clear[],
  perMetre: number, table: readonly (readonly [string, number])[] = BORDER_COVER, scales: readonly [number, number] = [0.8, 1.2]): Prop[] {
  const r = rng((seed ^ 0xb0d3e5) >>> 0);
  // Each border as a start point, a direction along it (unit), its length and its outward normal.
  const edges: [number, number, number, number, number, number, number][] = [];
  for (const p of L.patches) {
    edges.push([p.x0, p.z0, 1, 0, p.x1 - p.x0, 0, -1], [p.x0, p.z1, 1, 0, p.x1 - p.x0, 0, 1]);
    edges.push([p.x0, p.z0, 0, 1, p.z1 - p.z0, -1, 0], [p.x1, p.z0, 0, 1, p.z1 - p.z0, 1, 0]);
  }
  for (const l of L.lanes) {
    const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
    if (len === 0) continue;
    const h = laneWidth(l) / 2;
    const ux = (l.x1 - l.x0) / len;
    const uz = (l.z1 - l.z0) / len;
    edges.push([l.x0 - uz * h, l.z0 + ux * h, ux, uz, len, -uz, ux], [l.x0 + uz * h, l.z0 - ux * h, ux, uz, len, uz, -ux]);
  }
  const out: Prop[] = [];
  for (const [x0, z0, ux, uz, len, nx, nz] of edges) {
    const tries = Math.round(len * perMetre);
    for (let k = 0; k < tries; k++) {
      const t = r() * len;
      const d = BORDER_FROM + r() * (BORDER_TO - BORDER_FROM);
      const x = x0 + ux * t + nx * d;
      const z = z0 + uz * t + nz * d;
      const model = pick(table, r())[0];
      const yaw = r() * Math.PI * 2;
      const scale = scales[0] + r() * (scales[1] - scales[0]);
      if (model !== NOTHING && coverFree(x, z, half, L, things)) out.push({ model, x, z, yaw, scale });
    }
  }
  return out;
}

/** One drawn part of a scenery model. */
export interface SceneryPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

/** The chunk's side, metres: the camera culls whole chunks. The light crowns past the wall go in bigger ones: a few more of
 * them drawn cost less than the draw calls. */
export const CHUNK = 32;
export const CHUNK_PAST = 64;

/** The props as InstancedMeshes, one per model part per chunk, each with its bounding sphere over its own instances
 * (so frustum culling works chunk by chunk). Static: matrixAutoUpdate off, though the view's cues may move a plant's
 * instance (cues.ts). A prop whose model is missing is skipped. */
export function sceneryMeshes(props: readonly Prop[], models: ReadonlyMap<string, SceneryPart[]>): THREE.InstancedMesh[] {
  const groups = new Map<string, Prop[]>();
  for (const p of props) {
    if (!models.has(p.model)) continue;
    // A cut model is a geometry, and so a mesh, of its own.
    const chunk = p.model === CROWN_PAST ? CHUNK_PAST : CHUNK;
    const key = `${p.model}|${Math.floor(p.x / chunk)}|${Math.floor(p.z / chunk)}${p.cut ? `|${p.x}|${p.z}` : ''}`;
    let g = groups.get(key);
    if (!g) groups.set(key, (g = []));
    g.push(p);
  }
  const out: THREE.InstancedMesh[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (const [key, g] of groups) {
    const parts = models.get(key.split('|')[0])!;
    for (const part of parts) {
      const cut = g[0].cut;
      const geometry = cut ? cutTo(part.geometry, cut.w, cut.d) : part.geometry;
      const mesh = new THREE.InstancedMesh(geometry, part.material, g.length);
      // The models' geometries stay for the next level; a cut one goes with its mesh.
      if (cut) mesh.addEventListener('dispose', () => geometry.dispose());
      if (!part.material.depthWrite) mesh.renderOrder = 1; // after the ground (fillers.ts, flatCover)
      g.forEach((p, k) => {
        m.compose(v.set(p.x, 0, p.z), q.setFromAxisAngle(up, p.yaw), s.setScalar(p.scale));
        mesh.setMatrixAt(k, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.matrixAutoUpdate = false;
      // The props in instance order: the parts of one group share this list (the view's cues find a prop's slot by it).
      mesh.userData.props = g;
      out.push(mesh);
    }
  }
  return out;
}
