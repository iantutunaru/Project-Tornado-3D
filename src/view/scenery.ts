// The scenery (TOR-T12-Q7, Q14): ground cover inside the world and a backdrop past its edge, from the Meadow Forest
// models in the game bundle (role "cover" and "backdrop", tools/synty_build.py). View only: the sim never sees it,
// and nothing here can be lifted. Cover is short grass, flat flowers, pebbles and a few wildflowers, sparse, scattered
// by the level's seed off the patches, the lanes and the things (so it never hides a small thing or reads as one);
// the backdrop is a stone wall along the world's edge and a band of meadow trees and bushes past it. Both are drawn
// one InstancedMesh per model part per chunk of the ground, so the camera culls the chunks it cannot see
// (docs/research/mobile-3d.md, "Methods for the art ticket").
import * as THREE from 'three';
import type { Layout } from '../sim/place.ts';
import { rng } from '../sim/rng.ts';
import { LANE_WIDTH } from './ground.ts';

/** One placed scenery model: its name, where it stands, its turn (radians) and its scale. */
export interface Prop {
  model: string;
  x: number;
  z: number;
  yaw: number;
  scale: number;
}

/** A thing in the level, as the cover keeps clear of it: its centre and footprint radius, metres. */
export interface Clear {
  x: number;
  z: number;
  r: number;
}

/** Cover models by weight: the cheap ones most (short grass 6 triangles, flat flowers 18, pebbles 168, wildflowers
 * 1,966; art/synty-converted/farm_kinds.json). */
export const COVER: readonly [string, number][] = [
  ['SM_Env_Grass_Short_Clump_01', 0.59], ['SM_Env_Flowers_Flat_01', 0.25], ['SM_Env_Rock_Small_Pile_01', 0.13],
  ['SM_Env_Wildflowers_01', 0.03],
];
export const WALL = 'SM_Prop_Stonewall_Long_01';
export const HEDGE = 'SM_Prop_Bush_Round_Row_01';
/** A backdrop: the model laid along the world's edge, and the trees past it: the grid step they stand on, metres, and
 * each model's weight and scale. */
export interface TreeSet {
  edge: string;
  step: number;
  models: readonly [string, number, number][];
}
const FARM_TREE_MODELS: readonly [string, number, number][] = [['SM_Generic_Tree_Patch_02', 0.3, 0.7],
  ['SM_Generic_Tree_Patch_01', 0.3, 0.7], ['SM_Generic_Tree_01', 0.1, 1.6], ['SM_Generic_Tree_02', 0.1, 1.6],
  ['SM_Generic_Tree_03', 0.1, 1.6], ['SM_Generic_Tree_04', 0.1, 1.6]];
/** The Meadow Forest trees and bush behind its stone wall (TOR-T12-Q7): 11,872 to 25,278 triangles a tree, 5,894 the
 * bush, 2,674 a wall piece. */
export const MEADOW_TREES: TreeSet = {
  edge: WALL, step: 8,
  models: [['SM_Env_Tree_Meadow_02', 0.45, 1], ['SM_Env_Bush_03', 0.35, 1], ['SM_Env_Tree_Meadow_01', 0.2, 1]],
};
/** The Farm pack's own trees, on the kinds' atlas, behind the Meadow stone wall: two clumps (452 and 688 triangles,
 * 10.6 m tall) and four single trees (266 to 598, 3.3 m), scaled toward the toy-sized buildings (TOR-T12-Q4). */
export const FARM_TREES: TreeSet = { edge: WALL, step: 10, models: FARM_TREE_MODELS };
/** The Farm pack's trees behind its hedge row (720 triangles a piece). */
export const HEDGE_TREES: TreeSet = { edge: HEDGE, step: 10, models: FARM_TREE_MODELS };
export type Trees = 'meadow' | 'farm' | 'hedge';
export const TREE_SETS: Record<Trees, TreeSet> = { meadow: MEADOW_TREES, farm: FARM_TREES, hedge: HEDGE_TREES };

/** Cover tries per square metre of the world; a try on a patch, a lane or a thing is dropped. */
export const COVER_DENSITY = 0.05;
/** Cover keeps this far off a patch's footprint and a lane's strip, metres. */
const COVER_MARGIN = 0.5;
/** Cover keeps this far beyond a thing's footprint, metres. */
const CLEAR_MARGIN = 0.6;
/** The wall's line past the world's edge, metres. */
export const WALL_OFF = 1.5;
/** The tree band: from this far past the edge to that far, metres, trees on a jittered grid of this step. */
export const TREE_FROM = 4;
export const TREE_TO = 34;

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
  for (const l of L.lanes) if (distToSegment(x, z, l.x0, l.z0, l.x1, l.z1) < LANE_WIDTH / 2 + COVER_MARGIN) return false;
  for (const t of things) if (Math.hypot(x - t.x, z - t.z) < t.r + CLEAR_MARGIN) return false;
  return true;
}

/** The level's scenery: the same seed and layout give the same props. `wallLength` is the edge model's length along
 * its long side, metres, and `edgeTurn` the turn that lays its long side along x (0 when it already is). */
export function planScenery(seed: number, half: number, L: Pick<Layout, 'patches' | 'lanes'>, things: readonly Clear[],
  wallLength: number, trees: TreeSet = MEADOW_TREES, edgeTurn = 0): { cover: Prop[]; backdrop: Prop[] } {
  const r = rng((seed ^ 0x5ce4e7) >>> 0);
  const cover: Prop[] = [];
  const tries = Math.round(COVER_DENSITY * (2 * half) ** 2);
  for (let k = 0; k < tries; k++) {
    const x = (r() * 2 - 1) * half;
    const z = (r() * 2 - 1) * half;
    const model = pick(COVER, r())[0];
    const yaw = r() * Math.PI * 2;
    const scale = 0.8 + r() * 0.4;
    if (coverFree(x, z, half, L, things)) cover.push({ model, x, z, yaw, scale });
  }
  const backdrop: Prop[] = [];
  // The wall: pieces along each edge, spaced a little under their length so they overlap and leave no gap; the four
  // sides meet at the corners.
  const line = half + WALL_OFF;
  const n = Math.ceil((2 * line) / wallLength);
  for (let k = 0; k < n; k++) {
    const t = -line + (k + 0.5) * ((2 * line) / n);
    const e = trees.edge;
    const a = edgeTurn;
    backdrop.push({ model: e, x: t, z: -line, yaw: a, scale: 1 }, { model: e, x: t, z: line, yaw: a + Math.PI, scale: 1 });
    backdrop.push({ model: e, x: -line, z: t, yaw: a + Math.PI / 2, scale: 1 }, { model: e, x: line, z: t, yaw: a - Math.PI / 2, scale: 1 });
  }
  // The trees: a jittered grid over the band between TREE_FROM and TREE_TO past the edge, all four sides.
  const outer = half + TREE_TO;
  const step = trees.step;
  for (let gx = -outer; gx < outer; gx += step) {
    for (let gz = -outer; gz < outer; gz += step) {
      const x = gx + r() * step;
      const z = gz + r() * step;
      const [model, , base] = pick(trees.models, r());
      const yaw = r() * Math.PI * 2;
      const scale = base * (0.85 + r() * 0.35);
      const out = Math.max(Math.abs(x), Math.abs(z)) - half;
      if (out >= TREE_FROM && out <= TREE_TO) backdrop.push({ model, x, z, yaw, scale });
    }
  }
  return { cover, backdrop };
}

/** One drawn part of a scenery model. */
export interface SceneryPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

/** The chunk's side, metres: the camera culls whole chunks. */
export const CHUNK = 32;

/** The props as InstancedMeshes, one per model part per chunk, each with its bounding sphere over its own instances
 * (so frustum culling works chunk by chunk). Static: matrixAutoUpdate off. A prop whose model is missing is skipped. */
export function sceneryMeshes(props: readonly Prop[], models: ReadonlyMap<string, SceneryPart[]>): THREE.InstancedMesh[] {
  const groups = new Map<string, Prop[]>();
  for (const p of props) {
    if (!models.has(p.model)) continue;
    const key = `${p.model}|${Math.floor(p.x / CHUNK)}|${Math.floor(p.z / CHUNK)}`;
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
      const mesh = new THREE.InstancedMesh(part.geometry, part.material, g.length);
      g.forEach((p, k) => {
        m.compose(v.set(p.x, 0, p.z), q.setFromAxisAngle(up, p.yaw), s.setScalar(p.scale));
        mesh.setMatrixAt(k, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.matrixAutoUpdate = false;
      out.push(mesh);
    }
  }
  return out;
}
