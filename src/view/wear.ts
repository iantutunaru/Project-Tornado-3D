// The ground's wear (TOR-T12-Q33, Q58 as painted): a darker soil skirt round each building's base and a worn path from
// each building to its plot's door, painted into the ground by groundPaint.ts. View only: the sim never sees it.
//
// How: one mask channel, 255 on a skirt (the building's walls, its model's box turned as the view draws it, grown by
// SKIRT metres) and PATH_LEVEL on a path (PATH_HALF metres either side of the line from the building to the door),
// blurred as the borders are, so the shader can give it a soft, uneven edge with a smoothstep.
import type { Layout } from '../sim/place.ts';
import { blur } from './groundPaint.ts';

/** A building's walls on the ground: centre, half extents along its own x and z, and its turn (radians, as three
 * turns about y). */
export interface Walls { x: number; z: number; hx: number; hz: number; yaw: number }

/** How far the skirt reaches past the walls, metres; how wide a path is either side of its line; the path's strength
 * against the skirt's 255; the blur, metres. */
export const SKIRT = 0.9;
export const PATH_HALF = 0.55;
export const PATH_LEVEL = 170;
export const WEAR_BLUR = 0.5;

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}

/** Each building's door: the end of a lane inside the plot the building stands in, the nearest one; null when its plot
 * has none (or it stands in no plot). */
export function doors(walls: readonly Walls[], L: Pick<Layout, 'patches' | 'lanes'>): ({ x: number; z: number } | null)[] {
  return walls.map((w) => {
    const p = L.patches.find((q) => w.x >= q.x0 && w.x <= q.x1 && w.z >= q.z0 && w.z <= q.z1);
    if (!p) return null;
    let best: { x: number; z: number } | null = null;
    for (const l of L.lanes) {
      for (const [x, z] of [[l.x0, l.z0], [l.x1, l.z1]]) {
        if (x <= p.x0 || x >= p.x1 || z <= p.z0 || z >= p.z1) continue;
        if (!best || Math.hypot(x - w.x, z - w.z) < Math.hypot(best.x - w.x, best.z - w.z)) best = { x, z };
      }
    }
    return best;
  });
}

/** The wear channel over the world's square (the ground masks' grid: row 0 at z = -half, column 0 at x = -half),
 * blurred by WEAR_BLUR: each building's skirt, and a path from it to its door where it has one. */
export function wearMask(walls: readonly Walls[], L: Pick<Layout, 'patches' | 'lanes'>, half: number, size: number): Uint8Array {
  const m = size / (2 * half);
  const toPx = (v: number) => (v + half) * m - 0.5;
  const toW = (i: number) => (i + 0.5) / m - half;
  const v = new Float32Array(size * size);
  const box = (x0: number, x1: number, z0: number, z1: number, at: (x: number, z: number) => number) => {
    const i0 = Math.max(0, Math.floor(toPx(x0))), i1 = Math.min(size - 1, Math.ceil(toPx(x1)));
    const j0 = Math.max(0, Math.floor(toPx(z0))), j1 = Math.min(size - 1, Math.ceil(toPx(z1)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * size + i;
      v[k] = Math.max(v[k], at(toW(i), toW(j)));
    }
  };
  const ds = doors(walls, L);
  walls.forEach((w, n) => {
    const c = Math.cos(w.yaw);
    const s = Math.sin(w.yaw);
    const hx = w.hx + SKIRT;
    const hz = w.hz + SKIRT;
    const reach = Math.hypot(hx, hz);
    // Three's turn about y: a point (u, v) of the model's own x and z lies at (u cos + v sin, -u sin + v cos).
    box(w.x - reach, w.x + reach, w.z - reach, w.z + reach, (x, z) => {
      const u = (x - w.x) * c - (z - w.z) * s;
      const q = (x - w.x) * s + (z - w.z) * c;
      return Math.abs(u) <= hx && Math.abs(q) <= hz ? 255 : 0;
    });
    const d = ds[n];
    if (d) {
      const r = PATH_HALF;
      box(Math.min(w.x, d.x) - r, Math.max(w.x, d.x) + r, Math.min(w.z, d.z) - r, Math.max(w.z, d.z) + r,
        (x, z) => (distToSegment(x, z, w.x, w.z, d.x, d.z) <= r ? PATH_LEVEL : 0));
    }
  });
  blur(v, size, Math.max(1, Math.round(WEAR_BLUR * m - 0.5)));
  const out = new Uint8Array(size * size);
  for (let k = 0; k < v.length; k++) out[k] = Math.round(v[k]);
  return out;
}
