// The ground's flat tints (TOR-T08-Q4; docs/research/layout.md, "The patch design"): the grass under the world, a
// strip under each lane and a rectangle under each patch's footprint, in its type's tint (look.ts), so the districts
// read from above. View only: the sim never sees them. Drawn as one mesh of flat polygons with a colour per vertex,
// one draw call however many patches (frame-budget), unlit so the tints show as picked; the grass plane under them is
// the scene's (scene.ts). Lanes lie under the patches, so a lane that crosses a patch is hidden by it; the ring meter
// (y 0.04) stays above both.
import * as THREE from 'three';
import type { Layout } from '../sim/place.ts';
import type { GroundTints } from './look.ts';

/** Width of a lane's strip, metres (the patch design's lane, 3 m). */
export const LANE_WIDTH = 3;
/** Width of the main road, metres (TOR-T12-Q37, Q46: wider than a branch). */
export const MAIN_WIDTH = 4;
/** A lane's drawn width by its class. */
export const laneWidth = (l: { cls: 'main' | 'branch' }): number => (l.cls === 'main' ? MAIN_WIDTH : LANE_WIDTH);
/** Heights over the grass, metres: lanes under the patches. */
export const LANE_Y = 0.015;
export const PATCH_Y = 0.03;

/** A flat convex polygon: its corners (x, z) in order round it, its height and colour. */
export interface Quad {
  corners: [number, number][];
  y: number;
  color: number;
}

/** Corners of a lane's round end cap. */
const CAP_SIDES = 12;

/** The tints' polygons for a layout: each lane's strip, a round cap where two or more lanes meet (so a joint at an
 * angle shows no notch; a lone end at a patch's front gets none, or it would stick out of the patch's side), then
 * each patch's footprint. */
export function groundQuads(L: Pick<Layout, 'patches' | 'lanes'>, tints: GroundTints): Quad[] {
  const out: Quad[] = [];
  const h = LANE_WIDTH / 2;
  const cap = (x: number, z: number): Quad => ({
    corners: Array.from({ length: CAP_SIDES }, (_, k): [number, number] => {
      // The cap's corners lie outside the strip's half width, so its flat sides still cover the strip's end.
      const a = (k / CAP_SIDES) * Math.PI * 2;
      const r = h / Math.cos(Math.PI / CAP_SIDES);
      return [x + Math.cos(a) * r, z + Math.sin(a) * r];
    }),
    y: LANE_Y, color: tints.lane,
  });
  const key = (x: number, z: number) => `${x.toFixed(3)},${z.toFixed(3)}`;
  const ends = new Map<string, number>();
  for (const l of L.lanes) for (const k of [key(l.x0, l.z0), key(l.x1, l.z1)]) ends.set(k, (ends.get(k) ?? 0) + 1);
  for (const l of L.lanes) {
    const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
    if (len < 1e-6) continue;
    // The strip's half width across the lane.
    const nx = (-(l.z1 - l.z0) / len) * h;
    const nz = ((l.x1 - l.x0) / len) * h;
    out.push({
      corners: [[l.x0 + nx, l.z0 + nz], [l.x1 + nx, l.z1 + nz], [l.x1 - nx, l.z1 - nz], [l.x0 - nx, l.z0 - nz]],
      y: LANE_Y, color: tints.lane,
    });
  }
  for (const [k, n] of ends) {
    if (n < 2) continue;
    const [x, z] = k.split(',').map(Number);
    out.push(cap(x, z));
  }
  for (const p of L.patches) {
    out.push({ corners: [[p.x0, p.z0], [p.x1, p.z0], [p.x1, p.z1], [p.x0, p.z1]], y: PATCH_Y, color: tints.patch[p.type] });
  }
  return out;
}

/** One mesh of the polygons (each a fan of triangles), facing up, coloured per vertex, unlit. */
export function groundMesh(quads: readonly Quad[]): THREE.Mesh {
  const n = quads.reduce((a, q) => a + q.corners.length, 0);
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const idx: number[] = [];
  const c = new THREE.Color();
  let b = 0;
  for (const q of quads) {
    // ColorManagement turns the sRGB hex into the working space, as a material's colour would be.
    c.setHex(q.color);
    q.corners.forEach(([x, z], j) => {
      const o = (b + j) * 3;
      pos[o] = x; pos[o + 1] = q.y; pos[o + 2] = z;
      col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
    });
    for (let j = 1; j + 1 < q.corners.length; j++) idx.push(b, b + j, b + j + 1);
    b += q.corners.length;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  // Drawn from both sides, so a quad shows from above whichever way round its corners run.
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}
