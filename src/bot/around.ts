// The test bot's way round the walls (TOR-T20-Q5 to Q7; unit-movement, "steer to the corners of what is in the way"):
// when the straight line to where the bot is going crosses a building that stops the saucer, it heads for a corner of
// that building's walls, grown by the saucer's disc and a margin, on the side of the shorter way round. A corner inside
// another building's grown walls is no way round. The sim slides the saucer along a wall it still meets, so a corner
// cut short costs a slide, not a stop.
import type { Sim } from '../sim/sim.ts';
import { boxOf, maxRadius } from '../sim/tuning.ts';

/** How far past the disc's reach the corners stand off the walls, metres. */
const MARGIN = 0.4;
/** A corner this near the saucer counts as reached: the way goes on to the next, metres. */
const REACHED = 0.6;
/** The walls a line must miss are shrunk by this, so a line along a wall at the disc's reach (a slide) misses it. */
const SLACK = 0.05;

interface Walls { i: number; x: number; z: number; c: number; s: number; hx: number; hz: number }

function wallsOf(sim: Sim, i: number): Walls {
  const [hx, hz] = boxOf(sim.tuning, sim.kind[i]);
  return { i, x: sim.ox[i], z: sim.oz[i], c: Math.cos(sim.yaw[i]), s: Math.sin(sim.yaw[i]), hx, hz };
}

/** Where the line from (x0, z0) to (x1, z1) first enters the walls grown by g, as a share of the line (0 to 1), or
 * Infinity when it misses them; 0 when it starts inside. */
function entry(w: Walls, g: number, x0: number, z0: number, x1: number, z1: number): number {
  // Into the building's own axes (sim.ts `into`: u = dx cos - dz sin, v = dx sin + dz cos).
  const ax = x0 - w.x;
  const az = z0 - w.z;
  const u0 = ax * w.c - az * w.s;
  const v0 = ax * w.s + az * w.c;
  const bx = x1 - w.x;
  const bz = z1 - w.z;
  const du = bx * w.c - bz * w.s - u0;
  const dv = bx * w.s + bz * w.c - v0;
  let lo = 0;
  let hi = 1;
  for (const [p, d, h] of [[u0, du, w.hx + g], [v0, dv, w.hz + g]]) {
    if (Math.abs(d) < 1e-12) {
      if (p < -h || p > h) return Infinity;
      continue;
    }
    let t0 = (-h - p) / d;
    let t1 = (h - p) / d;
    if (t0 > t1) [t0, t1] = [t1, t0];
    lo = Math.max(lo, t0);
    hi = Math.min(hi, t1);
    if (lo > hi) return Infinity;
  }
  return lo;
}

/** The walls' four corners grown by g, in order round them, as world points. */
function corners(w: Walls, g: number): [number, number][] {
  const a = w.hx + g;
  const b = w.hz + g;
  // From the building's axes back to the world: (u cos + v sin, -u sin + v cos).
  return ([[a, b], [-a, b], [-a, -b], [a, -b]] as const).map(([u, v]) => [w.x + u * w.c + v * w.s, w.z - u * w.s + v * w.c]);
}

/** The point the bot heads for on its way from the saucer to (tx, tz): the target itself when nothing stops the line,
 * otherwise a corner of the first building in the way. */
export function aroundWalls(sim: Sim, tx: number, tz: number): [number, number] {
  const sx = sim.x;
  const sz = sim.z;
  const len = Math.hypot(tx - sx, tz - sz);
  if (len < 1e-6) return [tx, tz];
  const R = sim.saucerRadius;
  const walls: Walls[] = [];
  sim.forNear((sx + tx) / 2, (sz + tz) / 2, len / 2 + maxRadius(sim.tuning) + R + MARGIN, (i) => {
    if (sim.blocks(i)) walls.push(wallsOf(sim, i));
  });
  if (!walls.length) return [tx, tz];
  const g = R - SLACK;
  let first: Walls | null = null;
  let firstT = Infinity;
  for (const w of walls) {
    const t = entry(w, g, sx, sz, tx, tz);
    if (t < firstT) { firstT = t; first = w; }
  }
  if (!first) return [tx, tz];
  // Round the first building in the way; where its neighbours close every way round (a row of sheds or greenhouses
  // too close to pass between), round the block they make together, their walls' bounding box on the world's axes.
  let best = wayRound(first, walls, R, sx, sz, tx, tz);
  if (!best) {
    const block = cluster(first, walls, R + MARGIN);
    if (block.length > 1) best = wayRound(bound(block), walls.filter((w) => !block.includes(w)), R, sx, sz, tx, tz);
  }
  if (best) return best;
  // No clear way round from here (into the grown walls after a step up, or boxed in): the nearest corner of the
  // first building's that is clear of the others, else the target, and the sim's slide does the rest.
  let near: [number, number] = [tx, tz];
  let nd = Infinity;
  for (const [x, z] of corners(first, R + MARGIN)) {
    const d = Math.hypot(x - sx, z - sz);
    if (d > REACHED && d < nd && walls.every((w) => w === first || entry(w, R, x, z, x, z) === Infinity)) { nd = d; near = [x, z]; }
  }
  return near;
}

/** The shortest way round walls w from the saucer to the target, past none of the others: the corner to head for,
 * or null when every way round is closed. */
function wayRound(w: Walls, others: Walls[], R: number, sx: number, sz: number, tx: number, tz: number): [number, number] | null {
  const g = R - SLACK;
  const clear = (x0: number, z0: number, x1: number, z1: number) => entry(w, g, x0, z0, x1, z1) === Infinity;
  /** A leg of the way past none of the other buildings. */
  const past = (x0: number, z0: number, x1: number, z1: number) =>
    others.every((o) => o === w || entry(o, g, x0, z0, x1, z1) === Infinity);
  const cs = corners(w, R + MARGIN);
  // A corner inside another building's grown walls is no way round.
  const open = cs.map(([x, z]) => others.every((o) => o === w || entry(o, R, x, z, x, z) === Infinity));
  let best: [number, number] | null = null;
  let bestCost = Infinity;
  for (let j = 0; j < 4; j++) {
    if (!open[j] || !clear(sx, sz, cs[j][0], cs[j][1]) || !past(sx, sz, cs[j][0], cs[j][1])) continue;
    for (const dir of [1, -1]) {
      // Round the walls from corner j until a corner sees the target.
      let k = j;
      let cost = Math.hypot(cs[j][0] - sx, cs[j][1] - sz);
      let next = -1;
      let ok = true;
      for (let n = 0; n < 4 && !clear(cs[k][0], cs[k][1], tx, tz); n++) {
        const k2 = (k + dir + 4) % 4;
        if (!open[k2] || !past(cs[k][0], cs[k][1], cs[k2][0], cs[k2][1])) { ok = false; break; }
        cost += Math.hypot(cs[k2][0] - cs[k][0], cs[k2][1] - cs[k][1]);
        if (next < 0) next = k2;
        k = k2;
      }
      if (!ok) continue;
      cost += Math.hypot(tx - cs[k][0], tz - cs[k][1]);
      if (cost < bestCost) {
        bestCost = cost;
        const reached = Math.hypot(cs[j][0] - sx, cs[j][1] - sz) < REACHED;
        best = !reached ? cs[j] : next >= 0 ? cs[next] : [tx, tz];
      }
    }
  }
  return best;
}

/** The buildings whose walls, grown by g, touch w's grown walls, and theirs in turn, w first. */
function cluster(w: Walls, walls: Walls[], g: number): Walls[] {
  const out = [w];
  for (let k = 0; k < out.length; k++) {
    for (const o of walls) {
      if (out.includes(o)) continue;
      // Touching when a corner of one's grown walls lies inside the other's, either way round.
      if (corners(o, g).some(([x, z]) => entry(out[k], g, x, z, x, z) === 0)
        || corners(out[k], g).some(([x, z]) => entry(o, g, x, z, x, z) === 0)) out.push(o);
    }
  }
  return out;
}

/** The bounding box of buildings' walls on the world's axes, as walls. */
function bound(ws: Walls[]): Walls {
  const pts = ws.flatMap((w) => corners(w, 0));
  const x0 = Math.min(...pts.map((p) => p[0]));
  const x1 = Math.max(...pts.map((p) => p[0]));
  const z0 = Math.min(...pts.map((p) => p[1]));
  const z1 = Math.max(...pts.map((p) => p[1]));
  return { i: -1, x: (x0 + x1) / 2, z: (z0 + z1) / 2, c: 1, s: 0, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2 };
}
