// How each thing is turned on the ground (TOR-T12-Q16, T1), from the layout's patches and lanes: the placement script
// gives each thing its turn (place.ts), the view draws it and the sim turns each building's box by it (TOR-T20-Q7; a
// view module before TOR-T20). Fences run along their patch's nearest edge; buildings, machines and props stand square to their
// patch and face its front (the edge a lane ends at); things on a lane stand along it; people face anywhere. A fence
// runs along the row it shares with a fence nearby (the templates set fences about 3 m apart in rows along a patch's
// axes, src/sim/place.ts, spaced by the fence's size so none is dropped, TOR-T20-Q11), and a lone one along its patch's
// nearest edge. A model at yaw 0 faces +z (down the screen), its long side along x
// (the Synty models as tools/synty_build.py bakes them).
import { KINDS } from './kinds.ts';
import type { Layout, PatchRect } from './place.ts';

/** How far outside its footprint a thing still counts as on a patch, and a lane's end as at its edge, metres. */
const NEAR = 3;
/** A lane's half width for things standing on it, metres (ground.ts draws lanes 3 m wide). */
const LANE_HALF = 2;
/** Two fences this close or closer, on one line, are one row, metres (one step of 3.02 m at scale C, with room; two
 * steps of 2.1 m, one fence dropped, before it). */
const FENCE_STEP = 4.5;
/** How far two fences of one row may stand off its line, metres. */
const ROW_OFF = 0.5;

const FENCE = KINDS.findIndex((k) => k.id === 'fence');
const FARMER = KINDS.findIndex((k) => k.id === 'farmer');

/** Every thing's turn about the vertical axis, radians, in object order. */
export function yaws(kinds: ArrayLike<number>, xs: ArrayLike<number>, zs: ArrayLike<number>,
  L: Pick<Layout, 'patches' | 'lanes'>): number[] {
  const out: number[] = [];
  for (let i = 0; i < kinds.length; i++) {
    out.push(kinds[i] === FENCE ? fenceLine(i, kinds, xs, zs) ?? yawOf(kinds[i], xs[i], zs[i], i, L) : yawOf(kinds[i], xs[i], zs[i], i, L));
  }
  return out;
}

/** A fence's row from its nearest fellow fence within FENCE_STEP on a shared line: along x (yaw 0) or along z; null
 * for a lone fence. */
function fenceLine(i: number, kinds: ArrayLike<number>, xs: ArrayLike<number>, zs: ArrayLike<number>): number | null {
  let best = FENCE_STEP;
  let yaw: number | null = null;
  for (let j = 0; j < kinds.length; j++) {
    if (j === i || kinds[j] !== FENCE) continue;
    const dx = xs[j] - xs[i];
    const dz = zs[j] - zs[i];
    const d = Math.hypot(dx, dz);
    if (d > best) continue;
    if (Math.abs(dz) <= ROW_OFF) { best = d; yaw = 0; } else if (Math.abs(dx) <= ROW_OFF) { best = d; yaw = Math.PI / 2; }
  }
  return yaw;
}

/** One thing's turn from its position alone (a lone fence by its patch's nearest edge; a stable spread for people). */
export function yawOf(kind: number, x: number, z: number, i: number, L: Pick<Layout, 'patches' | 'lanes'>): number {
  if (kind === FARMER) return spread(i);
  const p = patchAt(x, z, L.patches);
  if (p) {
    if (kind === FENCE) {
      const side = Math.min(Math.abs(x - p.x0), Math.abs(p.x1 - x));
      const end = Math.min(Math.abs(z - p.z0), Math.abs(p.z1 - z));
      return side < end ? Math.PI / 2 : 0;
    }
    return facing(p, L.lanes);
  }
  for (const l of L.lanes) {
    if (distToSegment(x, z, l.x0, l.z0, l.x1, l.z1) <= LANE_HALF) return Math.atan2(l.x1 - l.x0, l.z1 - l.z0);
  }
  return kind === FENCE ? 0 : quarter(spread(i));
}

/** The patch a point stands on or next to (the nearest within NEAR of its footprint), or null. */
export function patchAt(x: number, z: number, patches: readonly PatchRect[]): PatchRect | null {
  let best: PatchRect | null = null;
  let bestD = NEAR;
  for (const p of patches) {
    const dx = Math.max(p.x0 - x, 0, x - p.x1);
    const dz = Math.max(p.z0 - z, 0, z - p.z1);
    const d = Math.hypot(dx, dz);
    if (d <= bestD) { best = p; bestD = d; }
  }
  return best;
}

/** The yaw that faces a patch's front: the outward side of the edge nearest a lane's end, or +z with no lane. */
export function facing(p: PatchRect, lanes: Pick<Layout, 'lanes'>['lanes']): number {
  let bestD = NEAR;
  let yaw = 0;
  for (const l of lanes) {
    for (const [x, z] of [[l.x0, l.z0], [l.x1, l.z1]]) {
      const edges: [number, number][] = [
        [Math.abs(z - p.z1), 0], [Math.abs(z - p.z0), Math.PI], [Math.abs(x - p.x1), Math.PI / 2], [Math.abs(x - p.x0), -Math.PI / 2],
      ];
      // Only a lane's end inside the footprint is its door (place.ts ends each road's stub just inside the front); a
      // road's corners near the plot are not (the right-angle roads run along plots, TOR-T12-Q38).
      const inside = x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1;
      if (!inside) continue;
      for (const [d, a] of edges) if (d < bestD) { bestD = d; yaw = a; }
    }
  }
  return yaw;
}

/** A stable turn for object i, spread round the circle (the golden angle). */
function spread(i: number): number {
  return (i * 2.399963) % (Math.PI * 2);
}

function quarter(a: number): number {
  return Math.round(a / (Math.PI / 2)) * (Math.PI / 2);
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}
