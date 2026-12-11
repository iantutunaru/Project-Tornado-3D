// What grows on the fields and cannot be lifted (TOR-T21-Q1, Q5): corn behind the row's crops, and on the fields with
// nothing to lift a mix of corn, wheat and bare furrows (PatchRect.fill, place.ts). View only: the sim never sees it.
// The corn is a plant of our own, 20 triangles, made here; it stands on the field's rows (fields.ts) and sways in the
// beam as every plant does that cannot be lifted (TOR-T12-Q41). The wheat is the Farm pack's flat mat, cut to its strip.
import * as THREE from 'three';
import { kindIndex } from '../sim/kinds.ts';
import type { Layout, PatchRect } from '../sim/place.ts';
import { rng } from '../sim/rng.ts';
import { acrossOf, fieldRows } from './fields.ts';
import type { Clear, Prop, SceneryPart } from './scenery.ts';
import { inFront } from './woods.ts';

/** The corn plant's name among the scenery models (models.ts, sceneryModels). */
export const CORN = 'corn';
export const WHEAT = 'SM_Generic_Ground_Flat_Wheat_01';

/** Between two plants along a row, metres, how far one strays from its spot along it, and the plants' scales. */
export const CORN_STEP = 1;
const CORN_STRAY = 0.1;
const CORN_SCALE: readonly [number, number] = [0.9, 1.1];
/** A plant keeps this far off a fill's two ends, and this far beyond a thing's footprint, metres. */
const CORN_END = 0.5;
const CORN_CLEAR = 0.3;
/** The wheat stops this far inside its field's edge, metres, so a rim of soil shows. */
export const WHEAT_RIM = 0.25;

/** The corn of every field that has some: plants CORN_STEP apart on the field's rows inside its fill, none over a
 * thing; the same for the same seed and layout. */
export function planCorn(seed: number, L: Pick<Layout, 'patches'> & Partial<Pick<Layout, 'objects'>>, things: readonly Clear[]): Prop[] {
  const r = rng((seed ^ 0xc0e21) >>> 0);
  const crop = kindIndex('crop');
  const crops = (L.objects ?? []).filter((o) => o.kind === crop);
  const out: Prop[] = [];
  for (const p of L.patches) {
    const f = p.fill;
    if (f?.kind !== 'corn') continue;
    const across = acrossOf(p);
    const [a0, a1] = across === 'x' ? [f.z0 + CORN_END, f.z1 - CORN_END] : [f.x0 + CORN_END, f.x1 - CORN_END];
    const n = Math.floor((a1 - a0) / CORN_STEP) + 1;
    for (const c of fieldRows(p, crops)) {
      for (let k = 0; k < n; k++) {
        const a = (a0 + a1) / 2 + (k - (n - 1) / 2) * CORN_STEP + (r() * 2 - 1) * CORN_STRAY;
        const [x, z] = across === 'x' ? [c, a] : [a, c];
        const yaw = r() * Math.PI * 2;
        const scale = CORN_SCALE[0] + r() * (CORN_SCALE[1] - CORN_SCALE[0]);
        if (things.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + CORN_CLEAR)) continue;
        out.push({ model: CORN, x, z, yaw, scale });
      }
    }
  }
  return out;
}

/** The orchards' fruit trees (TOR-T22-Q1), the Farm pack's: one sort a field, every third tree or so with its fruit (the
 * fruit costs: 336 triangles against 1,044, and 229 against 845). `r` the canopy's radius, `h` the height, metres. */
export const ORCHARD_TREES = [
  { plain: 'SM_Env_Tree_Apple_01', fruit: 'SM_Env_Tree_Apple_Grown_01', r: 1.5, h: 4.3 },
  { plain: 'SM_Env_Tree_Orange_01', fruit: 'SM_Env_Tree_Orange_Grown_01', r: 1.6, h: 3.2 },
] as const;
const FRUITING = 1 / 3;
/** From one tree to the next, along a row and across, metres; wide, so the ground shows between (the frame's cost). */
export const ORCHARD_STEP = 4;

/** The orchards' trees: straight rows in the middle of each field's fill, none over a thing, and none where the tilted
 * camera would draw it over a thing, over a plot that holds some or over a field of corn (woods.ts, inFront). */
export function planOrchards(seed: number, L: Pick<Layout, 'patches'>, things: readonly Clear[]): Prop[] {
  const r = rng((seed ^ 0x0a9c4) >>> 0);
  const held = { patches: L.patches.filter((p) => !p.fill || p.fill.kind === 'corn') };
  return L.patches.flatMap((p): Prop[] => {
    const f = p.fill;
    if (f?.kind !== 'orchard') return [];
    const tree = ORCHARD_TREES[Math.floor(r() * ORCHARD_TREES.length)];
    const spots = (a: number, b: number) => {
      const n = Math.max(1, Math.floor((b - a - 2 * tree.r) / ORCHARD_STEP) + 1);
      return Array.from({ length: n }, (_, k) => (a + b) / 2 + (k - (n - 1) / 2) * ORCHARD_STEP);
    };
    return spots(f.x0, f.x1).flatMap((x) => spots(f.z0, f.z1).flatMap((z): Prop[] => {
      const model = r() < FRUITING ? tree.fruit : tree.plain;
      const yaw = r() * Math.PI * 2;
      const scale = 0.9 + r() * 0.15;
      if (things.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + tree.r) || inFront(x, z, tree.r * scale, tree.h * scale, held, things)) return [];
      return [{ model, x, z, yaw, scale }];
    }));
  });
}

/** The wheat: one mat a field, cut to the field less its rim, its long side (20.7 m) along the field's. */
export function planWheat(patches: readonly PatchRect[]): Prop[] {
  return patches.flatMap((p): Prop[] => {
    if (p.fill?.kind !== 'wheat') return [];
    const w = p.fill.x1 - p.fill.x0 - 2 * WHEAT_RIM;
    const d = p.fill.z1 - p.fill.z0 - 2 * WHEAT_RIM;
    const turned = d > w;
    return [{ model: WHEAT, x: (p.fill.x0 + p.fill.x1) / 2, z: (p.fill.z0 + p.fill.z1) / 2, yaw: turned ? Math.PI / 2 : 0, scale: 1,
      cut: turned ? { w: d, d: w } : { w, d } }];
  });
}

/** The corn's two colours, sRGB, as on the sheet the user picked from (art/sheets/TOR-T21-corn.py, lowcorn). */
export const CORN_GREEN = 0x5c8e30;
export const CORN_YELLOW = 0xf0c43c;

/** The corn plant's triangles, y up, about 1.5 m tall: the stalk and seven leaves (17 triangles), the cob (3). */
function cornTriangles(): { plant: number[]; cob: number[] } {
  type P = [number, number, number];
  const plant: number[] = [];
  const cob: number[] = [];
  // The sheet's script has z up: (x, y, z) there is (x, z, -y) here, which keeps the triangles' winding.
  const tri = (to: number[], ...ps: P[]) => { for (const [x, y, z] of ps) to.push(x, z, -y); };
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3;
    const b = a + (2 * Math.PI) / 3;
    tri(plant, [0.05 * Math.cos(a), 0.05 * Math.sin(a), 0], [0.05 * Math.cos(b), 0.05 * Math.sin(b), 0], [0, 0, 1.5]);
    tri(cob, [0.1 + 0.07 * Math.cos(a), 0.07 * Math.sin(a), 0.6], [0.1 + 0.07 * Math.cos(b), 0.07 * Math.sin(b), 0.6], [0.12, 0, 0.95]);
  }
  const leaves = [[0.25, 0.62], [0.4, 0.62], [0.55, 0.6], [0.75, 0.56], [0.9, 0.5], [1.1, 0.44], [1.25, 0.34]];
  leaves.forEach(([z, l], k) => {
    const c = Math.cos(k * 2.4);
    const s = Math.sin(k * 2.4);
    const w = 0.14;
    const m1: P = [c * l * 0.5 - s * w, s * l * 0.5 + c * w, z + 0.3];
    const m2: P = [c * l * 0.5 + s * w, s * l * 0.5 - c * w, z + 0.3];
    tri(plant, [0, 0, z], m2, m1);
    tri(plant, m1, m2, [c * l, s * l, z + 0.05]);
  });
  return { plant, cob };
}

/** The corn plant as two parts, one a colour, with the materials `materialFor` makes (light.ts, lookMaterial). */
export function cornParts(materialFor: (src: THREE.Material) => THREE.Material): SceneryPart[] {
  const { plant, cob } = cornTriangles();
  return ([[plant, CORN_GREEN], [cob, CORN_YELLOW]] as const).map(([xyz, color]) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    // White, for a light that draws the baked shade (`&ao=1`): without it the plant would be black there.
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(xyz.length).fill(1), 3));
    geometry.computeVertexNormals();
    return { geometry, material: materialFor(new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, name: CORN })) };
  });
}

/** The wheat's material: it leaves no depth behind, so what is drawn on the ground after it (the saucer's shadow and
 * its growth ring, a thing's shadow) shows over the mat, not under it. Its mesh is drawn after the ground
 * (scenery.ts, sceneryMeshes), or the ground would cover it. */
export function flatCover(src: THREE.Material): THREE.Material {
  const m = src.clone();
  m.depthWrite = false;
  return m;
}

/** A copy of a flat model cut to w by d metres about its middle: every triangle clipped at the four sides, what a
 * corner carries (its normal, its place in the texture) worked out along the cut. */
export function cutTo(src: THREE.BufferGeometry, w: number, d: number): THREE.BufferGeometry {
  const g = src.index ? src.toNonIndexed() : src;
  const box = new THREE.Box3().setFromBufferAttribute(g.getAttribute('position') as THREE.BufferAttribute);
  const cx = (box.min.x + box.max.x) / 2;
  const cz = (box.min.z + box.max.z) / 2;
  const names = Object.keys(g.attributes);
  const sizes = names.map((n) => g.getAttribute(n).itemSize);
  // A corner as one list of numbers, the position first.
  const order = names.map((n, i) => ({ n, size: sizes[i] })).sort((a, b) => Number(b.n === 'position') - Number(a.n === 'position'));
  const corner = (k: number) => order.flatMap(({ n, size }) => Array.from({ length: size }, (_, c) => g.getAttribute(n).getComponent(k, c)));
  const inside: ((v: number[]) => number)[] = [
    (v) => w / 2 - (v[0] - cx), (v) => w / 2 + (v[0] - cx), (v) => d / 2 - (v[2] - cz), (v) => d / 2 + (v[2] - cz),
  ];
  const kept: number[][] = [];
  for (let k = 0; k < g.getAttribute('position').count; k += 3) {
    let poly = [corner(k), corner(k + 1), corner(k + 2)];
    for (const dist of inside) {
      poly = poly.flatMap((a, i) => {
        const b = poly[(i + 1) % poly.length];
        const da = dist(a);
        const db = dist(b);
        const here = da >= 0 ? [a] : [];
        if (da >= 0 === db >= 0) return here;
        const t = da / (da - db);
        return [...here, a.map((v, c) => v + (b[c] - v) * t)];
      });
    }
    for (let i = 2; i < poly.length; i++) kept.push(poly[0], poly[i - 1], poly[i]);
  }
  const out = new THREE.BufferGeometry();
  let at = 0;
  for (const { n, size } of order) {
    const from = at;
    const data = kept.flatMap((v) => v.slice(from, from + size));
    if (n === 'position') for (let i = 0; i < data.length; i += 3) { data[i] -= cx; data[i + 2] -= cz; }
    out.setAttribute(n, new THREE.Float32BufferAttribute(data, size));
    at += size;
  }
  return out;
}
