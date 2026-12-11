// The woods (docs/research/map-rules.md, M4, M5, M7; TOR-T21): every piece of ground that no plot and no road takes is
// trees, from the last plot to the world's edge, so a farm ends at a wood's edge and not on an open lawn. A pond lies
// where the woods are wide enough, and a line of trees runs behind and beside the farmstead (its windbreak). View only:
// the sim never sees it, and none of it can be lifted.
//
// The rule that shapes it (TOR-T12-Q40): no tree in front of a plot or a thing, where the tilted camera would draw it
// over them. So the woods are packed in passes, the tallest first: clumps where a clump fits, single trees where only
// those do, and shrubs up to the plots' edges, which close the rest.
import * as THREE from 'three';
import { roadRect } from '../sim/farmMap.ts';
import type { Layout } from '../sim/place.ts';
import { rng } from '../sim/rng.ts';
import { CAMERA } from '../sim/sight.ts';
import { CROWN, CROWN_SIZE } from './crowns.ts';
import { flatCover } from './fillers.ts';
import { HEDGE, HEDGE_SIZE } from './hedges.ts';
import type { Clear, Prop, SceneryPart } from './scenery.ts';

export type WoodsGround = Pick<Layout, 'patches' | 'lanes'> & Partial<Pick<Layout, 'windbreak'>>;

/** A plant of the woods: its model, the radius of its canopy and its height at scale 1, metres, and its scales. */
export interface WoodsPlant {
  model: string;
  r: number;
  h: number;
  scale: readonly [number, number];
  /** How near its canopy may stand to another's, as a share of the sum of their radii (CLOSE when left out); over 1
   * leaves a gap. */
  close?: number;
  /** Only this near a plot, a road's verge or the world's edge, metres; everywhere when left out. */
  edge?: number;
}

/** A clump of trees, the backdrop's, at two sizes: the big one as tall as the dressing's tallest tree was. For the same
 * ground a clump takes a half to a quarter of the triangles single trees take (452 for about 28 and 11 m2; a single
 * tree 266 for about 3), so single trees only fill what is left. */
const CLUMP: WoodsPlant = { model: 'SM_Generic_Tree_Patch_01', r: 7.2, h: 10.63, scale: [0.36, 0.44] };
const SMALL_CLUMP: WoodsPlant = { ...CLUMP, scale: [0.24, 0.3] };
/** The single tree: the cheapest of the Farm pack's bright ones. */
const SINGLE: WoodsPlant = { model: 'SM_Generic_Tree_03', r: 0.85, h: 3.49, scale: [0.95, 1.2] };
/** A shrub at the woods' edge: the hedge's bush, bigger. */
const SHRUB: WoodsPlant = { model: HEDGE, r: HEDGE_SIZE.long / 2, h: HEDGE_SIZE.high, scale: [1.2, 1.7] };
/** The passes, the tallest first. */
export const PASSES: readonly WoodsPlant[] = [CLUMP, SMALL_CLUMP, SINGLE, SHRUB];

/** The sparser woods (TOR-T21-Q11), of our own crowns (crowns.ts): the trees stand apart on open grass, the shrubs stay
 * close along the plots, the verges and the wall, and only a few stand between the trees. */
const sparse = (clump: number, small: number, single: number, shrub: number): readonly WoodsPlant[] => [
  { model: CROWN, r: CROWN_SIZE.r, h: CROWN_SIZE.h, scale: [0.9, 1.1], close: clump },
  { model: CROWN, r: CROWN_SIZE.r, h: CROWN_SIZE.h, scale: [0.55, 0.75], close: small },
  { ...SINGLE, close: single }, { ...SHRUB, edge: 1.6, close: 0.8 }, { ...SHRUB, close: shrub }];
export const LIGHT_PASSES = sparse(0.95, 0.95, 1.1, 1.5);
export const OPEN_PASSES = sparse(1.2, 1.3, 1.7, 2.2);

/** How near two canopies may stand, as a share of the sum of their radii: they close up and do not stand in one another. */
export const CLOSE = 0.72;
/** The grass between a road's side and the woods (M4), metres. */
export const VERGE = 1;
/** Beyond a thing's footprint, metres. */
const THING_ROOM = 0.5;
/** How deep into a plot's near edge a tree may hide it on screen, metres: the plots' margin, which holds no thing. */
export const PLOT_HIDE = 1;

/** How far back (toward -z) a thing of this height hides the ground on screen, metres. */
export function hides(height: number): number {
  return height / Math.tan((CAMERA.pitch * Math.PI) / 180);
}

/** Whether a plant of canopy radius r and height h at (x, z) stands in front of a plot or a thing: a thing lies, across
 * the canopy's width, in the strip the plant hides on screen, or the strip reaches more than PLOT_HIDE into a plot. */
export function inFront(x: number, z: number, r: number, h: number, L: Pick<Layout, 'patches'>, things: readonly Clear[]): boolean {
  const back = z - hides(h) - r;
  for (const p of L.patches) if (p.x1 > x - r && p.x0 < x + r && Math.min(p.z1, z) - Math.max(p.z0, back) > PLOT_HIDE) return true;
  for (const t of things) if (Math.abs(t.x - x) < r + t.r && t.z + t.r > back && t.z - t.r < z) return true;
  return false;
}

interface Box { x0: number; x1: number; z0: number; z1: number }
const off = (x: number, z: number, b: Box) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));

/** The ponds' name among the scenery models; a pond is made at radius 1 and drawn at its own. */
export const POND = 'pond';
/** A pond lies only where the woods leave a circle this wide free, metres; it takes half of that circle's radius, up to
 * POND_MOST; and a level has at most POND_COUNT. */
export const POND_ROOM = 11;
const POND_MOST = 6.5;
const POND_COUNT = 2;

/** The ponds (M4): in the middle of the widest free ground, the widest first. */
export function planPonds(half: number, L: WoodsGround): Prop[] {
  const taken: Box[] = [...L.patches, ...L.lanes.map(roadRect), ...(L.windbreak ?? [])];
  const spots: { x: number; z: number; d: number }[] = [];
  for (let x = -half; x <= half; x += 2) {
    for (let z = -half; z <= half; z += 2) {
      let d = half - Math.max(Math.abs(x), Math.abs(z));
      for (const b of taken) { if (d < POND_ROOM) break; d = Math.min(d, off(x, z, b)); }
      if (d >= POND_ROOM) spots.push({ x, z, d });
    }
  }
  const out: Prop[] = [];
  for (const s of spots.sort((a, b) => b.d - a.d)) {
    if (out.length === POND_COUNT) break;
    if (out.every((p) => Math.hypot(p.x - s.x, p.z - s.z) > 4 * POND_ROOM)) {
      out.push({ model: POND, x: s.x, z: s.z, yaw: ((s.x * 7 + s.z * 3) % 6.28), scale: Math.min(POND_MOST, s.d / 2) });
    }
  }
  return out;
}

/** The windbreak (M5): a line of trees down the middle of each of its strips, the trees' crowns touching. */
export function planWindbreak(seed: number, L: WoodsGround): Prop[] {
  const r = rng((seed ^ 0x3b4ea) >>> 0);
  return (L.windbreak ?? []).flatMap((b) => {
    const wide = b.x1 - b.x0 > b.z1 - b.z0;
    const [a0, a1, c] = wide ? [b.x0, b.x1, (b.z0 + b.z1) / 2] : [b.z0, b.z1, (b.x0 + b.x1) / 2];
    const t = SINGLE;
    const n = Math.max(1, Math.round((a1 - a0) / (2 * t.r)));
    return Array.from({ length: n }, (_, k): Prop => {
      const a = a0 + ((k + 0.5) * (a1 - a0)) / n;
      return { model: t.model, x: wide ? a : c, z: wide ? c : a, yaw: r() * Math.PI * 2, scale: 0.86 + r() * 0.1 };
    });
  });
}

/** The woods: every free spot of the world, tried once a pass in an order of its own, takes the pass's plant where it
 * fits: off the plots, the roads and their verge, the things, the ponds, the windbreak, and the plants already there.
 * The same for the same seed, layout and passes. */
export function planWoods(seed: number, half: number, L: WoodsGround, things: readonly Clear[], passes: readonly WoodsPlant[] = PASSES): Prop[] {
  const r = rng((seed ^ 0x300d5) >>> 0);
  const roads = L.lanes.map(roadRect);
  const boxes: Box[] = [...L.patches, ...(L.windbreak ?? [])];
  const ponds: Clear[] = planPonds(half, L).map((p) => ({ x: p.x, z: p.z, r: p.scale }));
  const free: [number, number][] = [];
  for (let x = -half + 0.5; x < half; x++) {
    for (let z = -half + 0.5; z < half; z++) {
      if (boxes.every((b) => off(x, z, b) > 0) && roads.every((b) => off(x, z, b) > VERGE)) free.push([x, z]);
    }
  }
  for (let k = free.length - 1; k > 0; k--) {
    const j = Math.floor(r() * (k + 1));
    [free[k], free[j]] = [free[j], free[k]];
  }
  // What stands already, by cells as wide as the widest pair of canopies.
  const cell = 11;
  const standing = new Map<string, Clear[]>();
  const crowded = (x: number, z: number, cr: number, close: number) => {
    const [i, j] = [Math.floor(x / cell), Math.floor(z / cell)];
    for (let a = i - 1; a <= i + 1; a++) {
      for (let b = j - 1; b <= j + 1; b++) {
        if (standing.get(`${a},${b}`)?.some((q) => Math.hypot(q.x - x, q.z - z) < (q.r + cr) * close)) return true;
      }
    }
    return false;
  };
  const out: Prop[] = [];
  for (const t of passes) {
    for (const [fx, fz] of free) {
      const scale = t.scale[0] + r() * (t.scale[1] - t.scale[0]);
      const x = fx + r() - 0.5;
      const z = fz + r() - 0.5;
      const yaw = r() * Math.PI * 2;
      const cr = t.r * scale;
      if (Math.max(Math.abs(x), Math.abs(z)) > half - cr * 0.5 || crowded(x, z, cr, t.close ?? CLOSE)) continue;
      if (t.edge !== undefined && half - Math.max(Math.abs(x), Math.abs(z)) > t.edge + cr && boxes.every((b) => off(x, z, b) > t.edge! + cr)
        && roads.every((b) => off(x, z, b) > t.edge! + VERGE + cr)) continue;
      if (boxes.some((b) => off(x, z, b) < cr) || roads.some((b) => off(x, z, b) < VERGE + cr)) continue;
      if ([...things, ...ponds].some((q) => Math.hypot(q.x - x, q.z - z) < q.r + cr + THING_ROOM)) continue;
      if (inFront(x, z, cr, t.h * scale, L, things) || inFront(x, z, cr, t.h * scale, { patches: [] }, ponds)) continue;
      const key = `${Math.floor(x / cell)},${Math.floor(z / cell)}`;
      const here = standing.get(key);
      if (here) here.push({ x, z, r: cr }); else standing.set(key, [{ x, z, r: cr }]);
      out.push({ model: t.model, x, z, yaw, scale });
    }
  }
  return out;
}

/** The pond's water and its bank, sRGB. */
export const WATER = 0x4f93a8;
export const BANK = 0x7d7350;

/** The pond, radius 1: an uneven flat shape of water on a wider one of bare bank, just above the ground. */
export function pondParts(materialFor: (src: THREE.Material) => THREE.Material): SceneryPart[] {
  const n = 14;
  return ([[1, 0.03, BANK], [0.88, 0.05, WATER]] as const).map(([size, y, color]) => {
    const rim = Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2;
      const d = size * (0.9 + 0.07 * Math.sin(3 * a) + 0.03 * Math.sin(5 * a + 1));
      return [Math.cos(a) * d, y, -Math.sin(a) * d];
    });
    const xyz = rim.flatMap((p, k) => [0, y, 0, ...p, ...rim[(k + 1) % n]]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(xyz.length).fill(1), 3));
    geometry.computeVertexNormals();
    return { geometry, material: materialFor(flatCover(new THREE.MeshStandardMaterial({ color, name: POND }))) };
  });
}
