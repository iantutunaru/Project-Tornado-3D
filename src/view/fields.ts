// A field's furrows: view only, the sim never sees it. The painted ground (groundPaint.ts) draws a light ridge under
// each row and a dark trough between rows, and what grows on the field stands on the ridges (TOR-T12-Q63).
//
// The rows run back from the road, the length of the strip (TOR-T21-Q5, the look picked: D): through the row's crops,
// which place.ts plants in up to 6 columns, then on under the corn behind them (fillers.ts), so a field is one set of
// rows from its front to its back. A field with nothing to lift has rows of its own.
//
// How: one mask channel holds, for each pixel of a field, its distance from the nearest row over half the gap to the
// next row on its side (0 on a row, 1 midway to the next, 2 or more outside); the shader turns that into the ridge and
// the trough with smoothsteps, so the lines are drawn at the screen's resolution, as the borders are. A distance to a
// line grows linearly, so the mask's linear filtering keeps it true between pixels.
import type { PatchRect } from '../sim/place.ts';

/** Crops within this of each other across the rows are one row, metres (the rows stand 1.3 m or more apart, the sim's
 * jitter is 0.15 either way). */
export const ROW_TOL = 0.4;
/** Between two rows of a field without crops, metres: the corn's spacing on the sheet the user picked from. */
export const ROW_STEP = 1.48;
/** A row keeps this far inside a strip's two long sides, and the furrows this far inside its two ends, metres. */
export const ROW_SIDE = 0.55;
const ROW_END = 0.3;

/** The field types that get rows. */
const FIELDS = new Set(['field', 'fencedField']);
export const isFieldRect = (p: Pick<PatchRect, 'type'>): boolean => FIELDS.has(p.type);

interface Spot { x: number; z: number }

/** The axis across a field's rows: the rows run back from its front, so it is the one along the road. */
export const acrossOf = (p: Pick<PatchRect, 'fz'>): 'x' | 'z' => (p.fz !== 0 ? 'x' : 'z');

/** A field's rows, as their coordinates across (acrossOf), in order: one through each column of its crops, through
 * the columns a scarecrow stands in place of too, and more at the crops' spacing out to the strip's sides; without crops, ROW_STEP apart about the strip's middle. */
export function fieldRows(p: PatchRect, crops: readonly Spot[]): number[] {
  const across = acrossOf(p);
  const [lo, hi] = across === 'x' ? [p.x0 + ROW_SIDE, p.x1 - ROW_SIDE] : [p.z0 + ROW_SIDE, p.z1 - ROW_SIDE];
  if (hi < lo) return [];
  const mine = crops.filter((q) => q.x >= p.x0 && q.x <= p.x1 && q.z >= p.z0 && q.z <= p.z1).map((q) => q[across]).sort((a, b) => a - b);
  const groups: number[][] = [];
  for (const v of mine) {
    const g = groups[groups.length - 1];
    if (g && v - g[g.length - 1] <= ROW_TOL) g.push(v);
    else groups.push([v]);
  }
  const rows = groups.map((g) => g.reduce((a, v) => a + v, 0) / g.length);
  if (rows.length < 2) {
    const n = Math.floor((hi - lo) / ROW_STEP) + 1;
    return Array.from({ length: n }, (_, k) => (lo + hi) / 2 + (k - (n - 1) / 2) * ROW_STEP);
  }
  // A scarecrow in a short block takes whole columns (TOR-T22-Q9): their rows go on behind it all the same.
  const pitch = Math.min(...rows.slice(1).map((v, i) => v - rows[i]));
  for (let i = rows.length - 1; i > 0; i--) {
    const [a, b] = [rows[i - 1], rows[i]];
    const n = Math.round((b - a) / pitch);
    for (let k = n - 1; k > 0; k--) rows.splice(i, 0, a + ((b - a) * k) / n);
  }
  const step = (rows[rows.length - 1] - rows[0]) / (rows.length - 1);
  while (rows[0] - step >= lo) rows.unshift(rows[0] - step);
  while (rows[rows.length - 1] + step <= hi) rows.push(rows[rows.length - 1] + step);
  return rows;
}

/** The furrow mask's top value, in the shader's units (0 a row, 1 midway between rows): 255 stands for this or more. */
export const FURROW_SPAN = 2;

/** The furrow channel over the world's square (the ground masks' grid: row 0 at z = -half, column 0 at x = -half):
 * inside each field, the length of its strip, round(u / FURROW_SPAN * 255) with u the distance to the nearest row over
 * half the gap on that side (beside the outer rows, the gap inside); 255 everywhere else, under the wheat, whose
 * mat covers the ground, and in an orchard, which stands on grass. */
export function furrowMask(patches: readonly PatchRect[], crops: readonly Spot[], half: number, size: number): Uint8Array {
  const out = new Uint8Array(size * size).fill(255);
  const m = size / (2 * half);
  const toPx = (v: number) => (v + half) * m - 0.5;
  const toW = (i: number) => (i + 0.5) / m - half;
  for (const p of patches) {
    if (!isFieldRect(p) || p.fill?.kind === 'wheat' || p.fill?.kind === 'orchard') continue;
    const rows = fieldRows(p, crops);
    if (rows.length < 2) continue;
    const across = acrossOf(p);
    const [ex, ez] = across === 'x' ? [0, ROW_END] : [ROW_END, 0];
    const i0 = Math.max(0, Math.ceil(toPx(p.x0 + ex))), i1 = Math.min(size - 1, Math.floor(toPx(p.x1 - ex)));
    const j0 = Math.max(0, Math.ceil(toPx(p.z0 + ez))), j1 = Math.min(size - 1, Math.floor(toPx(p.z1 - ez)));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const at = across === 'x' ? toW(i) : toW(j);
        let k = 0;
        for (let q = 1; q < rows.length; q++) if (Math.abs(at - rows[q]) < Math.abs(at - rows[k])) k = q;
        const d = at - rows[k];
        // The gap on the pixel's side of its row; beside an outer row, the gap on the inside.
        const next = d >= 0 ? (rows[k + 1] ?? rows[k - 1]) : (rows[k - 1] ?? rows[k + 1]);
        const u = Math.abs(d) / (Math.abs(next - rows[k]) / 2);
        out[j * size + i] = Math.round((Math.min(u, FURROW_SPAN) / FURROW_SPAN) * 255);
      }
    }
  }
  return out;
}
