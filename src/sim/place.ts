// The placement script (rules.md section 5): a level row and its seed become a list of objects on the ground.
// Biggest things first, each kind in clusters of its size; small things may sit near the start, bigger ones keep
// further out, so level 1 has only step 1 things around the saucer (rules.md section 5). Same row, same layout.
import { KINDS, kindIndex } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { rng } from './rng.ts';
import { TUNING, type Tuning } from './tuning.ts';

export interface Placed {
  /** Index into KINDS. */
  kind: number;
  x: number;
  z: number;
}

/** Nearest distance to the start a thing of each size class may stand, as a share of the world's half width. */
const MIN_FROM_START = [0.12, 0.25, 0.35, 0.45, 0.6];
/** Nearest distance to the start of a kind the row lists as `far`, as a share of the half width. */
const FAR_FROM_START = 0.55;
/** Gap between two footprints, metres. */
const GAP = 0.4;
const TRIES = 400;

export function validateRow(row: LevelRow): string[] {
  const errs: string[] = [];
  for (const need of row.goal.needs) {
    const have = row.counts[need.kind] ?? 0;
    if (have < need.n) errs.push(`goal needs ${need.n} ${need.kind}, the row places ${have}`);
  }
  for (const id of Object.keys(row.counts)) {
    try { kindIndex(id); } catch { errs.push(`unknown kind "${id}"`); }
  }
  if (row.goal.type === 'landmark' && row.goal.needs.some((n) => KINDS[kindIndex(n.kind)].cls !== 5)) {
    errs.push('a landmark goal needs a size class 5 kind');
  }
  return errs;
}

export function place(row: LevelRow, tuning: Tuning = TUNING): Placed[] {
  const errs = validateRow(row);
  if (errs.length) throw new Error(`Level ${row.id}: ${errs.join('; ')}`);
  const r = rng(row.seed);
  const out: Placed[] = [];
  const rad: number[] = [];
  const edge = row.half - 1;

  const free = (x: number, z: number, radius: number): boolean => {
    if (Math.abs(x) > edge - radius || Math.abs(z) > edge - radius) return false;
    for (let i = 0; i < out.length; i++) {
      const dx = out[i].x - x;
      const dz = out[i].z - z;
      const min = rad[i] + radius + GAP;
      if (dx * dx + dz * dz < min * min) return false;
    }
    return true;
  };

  // Kinds in a fixed order: biggest class first, then table order (sim-patterns: order is a rule).
  const order = KINDS.map((k, i) => ({ k, i })).filter(({ k }) => (row.counts[k.id] ?? 0) > 0)
    .sort((a, b) => b.k.cls - a.k.cls || a.i - b.i);

  for (const { k, i } of order) {
    const radius = tuning.objRadius[k.cls - 1];
    const minR = Math.max(MIN_FROM_START[k.cls - 1], row.far?.includes(k.id) ? FAR_FROM_START : 0) * row.half;
    let left = row.counts[k.id];
    while (left > 0) {
      const n = Math.min(k.cluster, left);
      let done = 0;
      for (let t = 0; t < TRIES && done === 0; t++) {
        const ang = r() * Math.PI * 2;
        const dist = minR + r() * (edge - minR);
        const cx = Math.cos(ang) * dist;
        const cz = Math.sin(ang) * dist;
        // Members on a small grid around the centre, two to a row.
        const step = radius * 2 + GAP + 0.3;
        const spots: [number, number][] = [];
        for (let m = 0; m < n; m++) {
          const col = m % 2;
          const rowN = Math.floor(m / 2);
          spots.push([cx + (col - 0.5) * step + (r() - 0.5) * 0.3, cz + rowN * step + (r() - 0.5) * 0.3]);
        }
        if (spots.every(([x, z]) => free(x, z, radius) && Math.hypot(x, z) >= minR * 0.9)) {
          for (const [x, z] of spots) {
            out.push({ kind: i, x, z });
            rad.push(radius);
          }
          done = n;
        }
      }
      if (done === 0) throw new Error(`Level ${row.id}: no room for ${n} ${k.id} after ${TRIES} tries`);
      left -= done;
    }
  }
  return out;
}
