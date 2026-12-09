// A field's crop rows, and the furrows painted along them (TOR-T12-Q63, as Q35 first set): view only, the sim never
// sees it. place.ts plants each field in 2 to 4 straight rows; the painted ground (groundPaint.ts) draws a light ridge
// under each row and a dark trough between rows and beside the outer ones, so every crop stands on a ridge.
//
// How: one mask channel holds, for each pixel of a field, its distance from the nearest row over half the gap to the
// next row on its side (0 on a row, 1 midway to the next, 2 or more outside); the shader turns that into the ridge and
// the trough with smoothsteps, so the lines are drawn at the screen's resolution, as the borders are. A distance to a
// line grows linearly, so the mask's linear filtering keeps it true between pixels.
import type { PatchRect } from '../sim/place.ts';

/** A crop row: crops within this of each other across the row are one row, metres (rows stand 0.75 m or more apart,
 * the sim's jitter is 0.15). */
export const ROW_TOL = 0.4;

/** A field's crop row: the axis it runs along, its coordinate across, its first and last crop along, its crops. */
export interface Row { along: 'x' | 'z'; c: number; a0: number; a1: number; n: number }

/** A field's crop rows: the crops inside its footprint grouped by the coordinate across its long side (place.ts plants
 * a field's rows along its front, the long side), or across the other side when that gives no 2 to 4 rows. */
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

/** The furrow mask's top value, in the shader's units (0 a row, 1 midway between rows): 255 stands for this or more. */
export const FURROW_SPAN = 2;

/** The field types that get furrows. */
const FIELDS = new Set(['field', 'fencedField']);

/** The furrow channel over the world's square (the ground masks' grid: row 0 at z = -half, column 0 at x = -half):
 * inside each field's rows, from half a crop's step before the first crop to half a step past the last and out to the
 * field's footprint across, round(u / FURROW_SPAN * 255) with u the distance to the nearest row over half the gap on
 * that side (beside the outer rows, the gap inside); 255 everywhere else. */
export function furrowMask(patches: readonly PatchRect[], crops: readonly { x: number; z: number }[], half: number,
  size: number): Uint8Array {
  const out = new Uint8Array(size * size).fill(255);
  const m = size / (2 * half);
  const toPx = (v: number) => (v + half) * m - 0.5;
  const toW = (i: number) => (i + 0.5) / m - half;
  for (const p of patches) {
    if (!FIELDS.has(p.type)) continue;
    const rows = cropRows(p, crops).sort((a, b) => a.c - b.c);
    if (rows.length < 2) continue;
    const along = rows[0].along;
    const steps = rows.map((r) => (r.a1 - r.a0) / Math.max(1, r.n - 1));
    const a0 = Math.min(...rows.map((r, k) => r.a0 - steps[k] / 2));
    const a1 = Math.max(...rows.map((r, k) => r.a1 + steps[k] / 2));
    const [x0, x1, z0, z1] = along === 'x'
      ? [Math.max(p.x0, a0), Math.min(p.x1, a1), p.z0, p.z1]
      : [p.x0, p.x1, Math.max(p.z0, a0), Math.min(p.z1, a1)];
    const i0 = Math.max(0, Math.ceil(toPx(x0))), i1 = Math.min(size - 1, Math.floor(toPx(x1)));
    const j0 = Math.max(0, Math.ceil(toPx(z0))), j1 = Math.min(size - 1, Math.floor(toPx(z1)));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const across = along === 'x' ? toW(j) : toW(i);
        let k = 0;
        for (let q = 1; q < rows.length; q++) if (Math.abs(across - rows[q].c) < Math.abs(across - rows[k].c)) k = q;
        const d = across - rows[k].c;
        // The gap on the pixel's side of its row; beside an outer row, the gap on the inside.
        const next = d >= 0 ? (rows[k + 1] ?? rows[k - 1]) : (rows[k - 1] ?? rows[k + 1]);
        const u = Math.abs(d) / (Math.abs(next.c - rows[k].c) / 2);
        out[j * size + i] = Math.round((Math.min(u, FURROW_SPAN) / FURROW_SPAN) * 255);
      }
    }
  }
  return out;
}
