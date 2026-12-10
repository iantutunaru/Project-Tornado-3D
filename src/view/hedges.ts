// The hedges between plots (TOR-T21-Q3): a low row of bushes in the 0.5 m between two neighbours (farmMap.ts, EDGE_GAP),
// so a line the player sees between plots is green and stays, and every fence is one the beam lifts. View only. The bush
// is our own, 20 triangles, made here: the pack's SM_Env_Grass_Bush_01 is see-through leaf cards, which from the game's
// camera drew as dark specks on the soil at a hedge's height (TOR-T21 chat 5). It keeps a name of its own, so a hedge
// stays at every step where the dressing's bushes thin out (thinning.ts).
import * as THREE from 'three';
import { EDGE_GAP } from '../sim/farmMap.ts';
import type { Layout } from '../sim/place.ts';
import { rng } from '../sim/rng.ts';
import type { Prop, SceneryPart } from './scenery.ts';

/** The hedge's name among the scenery models (models.ts, sceneryModels), and its green, sRGB. */
export const HEDGE = 'hedge';
export const HEDGE_GREEN = 0x54802f;
/** One bush of a hedge at scale 1: its length along the hedge, its height and its width, metres. */
export const HEDGE_SIZE = { long: 1.6, high: 0.6, wide: 0.8 } as const;
/** From one bush to the next along a hedge, metres: less than its length, so they close up. */
export const HEDGE_STEP = 1.25;
/** Two plots this near each other are parted by a hedge, metres; a wider gap is woods or grass. */
export const HEDGE_GAP = 2 * EDGE_GAP;
/** A shared edge shorter than this gets no hedge, metres. */
const SHORTEST = 1;

/** The shared edges of the plots: each the middle line of the gap between two neighbours, where both stand. */
export function sharedEdges(patches: Layout['patches']): { along: 'x' | 'z'; c: number; a0: number; a1: number }[] {
  const out: { along: 'x' | 'z'; c: number; a0: number; a1: number }[] = [];
  for (const p of patches) {
    for (const q of patches) {
      for (const along of ['x', 'z'] as const) {
        const [from, to] = along === 'x' ? [p.z1, q.z0] : [p.x1, q.x0];
        if (to - from <= 0 || to - from > HEDGE_GAP) continue;
        const a0 = along === 'x' ? Math.max(p.x0, q.x0) : Math.max(p.z0, q.z0);
        const a1 = along === 'x' ? Math.min(p.x1, q.x1) : Math.min(p.z1, q.z1);
        if (a1 - a0 >= SHORTEST) out.push({ along, c: (from + to) / 2, a0, a1 });
      }
    }
  }
  return out;
}

/** Hedge ends this near each other meet, metres. */
const MEET = 1.2;

/** Where hedges meet (TOR-T21-Q8): one spot for every group of two or more hedge ends, where the lines they run on
 * cross. Each hedge stops at its plots' corners, so a crossing would otherwise stay open. */
export function crossings(edges: ReturnType<typeof sharedEdges>): { x: number; z: number }[] {
  interface End { x: number; z: number; along: 'x' | 'z' }
  const groups: End[][] = [];
  for (const e of edges) {
    for (const a of [e.a0, e.a1]) {
      const end: End = e.along === 'x' ? { x: a, z: e.c, along: 'x' } : { x: e.c, z: a, along: 'z' };
      const g = groups.find((q) => q.some((o) => Math.hypot(o.x - end.x, o.z - end.z) <= MEET));
      if (g) g.push(end); else groups.push([end]);
    }
  }
  const mid = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
  // A hedge along z fixes the spot's x, one along x its z; with one kind only, the middle of the ends.
  const on = (g: End[], axis: 'x' | 'z') => {
    const lines = g.filter((p) => p.along !== axis);
    return mid((lines.length ? lines : g).map((p) => p[axis]));
  };
  return groups.filter((g) => g.length > 1).map((g) => ({ x: on(g, 'x'), z: on(g, 'z') }));
}

/** The hedges' bushes: HEDGE_STEP or less apart along every shared edge, end to end, each with a little turn and size of
 * its own, and one where hedges meet; the same for the same seed and layout. */
export function planHedges(seed: number, patches: Layout['patches']): Prop[] {
  const r = rng((seed ^ 0x4ed6e) >>> 0);
  const half = HEDGE_SIZE.long / 2;
  const edges = sharedEdges(patches);
  const runs = edges.flatMap((e) => {
    const len = Math.max(0, e.a1 - e.a0 - 2 * half);
    const n = Math.ceil(len / HEDGE_STEP) + 1;
    return Array.from({ length: n }, (_, k): Prop => {
      const a = n === 1 ? (e.a0 + e.a1) / 2 : e.a0 + half + (len * k) / (n - 1);
      // End for end at random, and a few degrees off the line.
      const yaw = (e.along === 'x' ? 0 : Math.PI / 2) + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.3;
      const scale = 0.85 + r() * 0.3;
      return { model: HEDGE, x: e.along === 'x' ? a : e.c, z: e.along === 'x' ? e.c : a, yaw, scale };
    });
  });
  // Askew, so a crossing's bush reaches into all its hedges.
  return [...runs, ...crossings(edges).map((c): Prop => ({ model: HEDGE, ...c, yaw: Math.PI / 4 + (r() < 0.5 ? Math.PI / 2 : 0), scale: 1.05 }))];
}

/** The hedge's bush: a faceted lump of HEDGE_SIZE, its length along x, standing on the ground, with the material
 * `materialFor` makes (light.ts, lookMaterial). */
export function hedgeParts(materialFor: (src: THREE.Material) => THREE.Material): SceneryPart[] {
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const size = box.getSize(new THREE.Vector3());
  geometry.translate(0, -box.min.y, 0).scale(HEDGE_SIZE.long / size.x, HEDGE_SIZE.high / size.y, HEDGE_SIZE.wide / size.z);
  geometry.deleteAttribute('uv');
  // Flat faces, and white for a light that draws the baked shade (as fillers.ts, cornParts).
  geometry.computeVertexNormals();
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(geometry.getAttribute('position').count * 3).fill(1), 3));
  return [{ geometry, material: materialFor(new THREE.MeshStandardMaterial({ color: HEDGE_GREEN, name: HEDGE })) }];
}
