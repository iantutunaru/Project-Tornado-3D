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

interface Walls { x: number; z: number; c: number; s: number; hx: number; hz: number }

function wallsOf(sim: Sim, i: number): Walls {
  const [hx, hz, ahead] = boxOf(sim.tuning, sim.kind[i]);
  const c = Math.cos(sim.yaw[i]);
  const s = Math.sin(sim.yaw[i]);
  return { x: sim.ox[i] + ahead * s, z: sim.oz[i] + ahead * c, c, s, hx, hz };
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
 * otherwise a corner of the first building in the way. Only buildings it `knows` are in the way (the bot: those it has
 * seen; all of them when left out). */
export function aroundWalls(sim: Sim, tx: number, tz: number, knows: (i: number) => boolean = () => true): [number, number] {
  const sx = sim.x;
  const sz = sim.z;
  const len = Math.hypot(tx - sx, tz - sz);
  if (len < 1e-6) return [tx, tz];
  const R = sim.saucerRadius;
  const walls: Walls[] = [];
  sim.forNear((sx + tx) / 2, (sz + tz) / 2, len / 2 + maxRadius(sim.tuning) + R + MARGIN, (i) => {
    if (sim.blocks(i) && knows(i)) walls.push(wallsOf(sim, i));
  });
  if (!walls.length) return [tx, tz];
  const g = R - SLACK;
  let first: Walls | null = null;
  let firstT = Infinity;
  for (const w of walls) {
    // From just outside the walls the saucer is against: walls it slides along or leaves are not in the way.
    const [px, pz] = outOf(w, g, g + 0.01, sx, sz);
    const t = entry(w, g, px, pz, tx, tz);
    if (t < firstT) { firstT = t; first = w; }
  }
  if (!first) return [tx, tz];
  // Round the first building in the way; where its neighbours close every way round (a row of sheds or greenhouses
  // too close to pass between), round the block they make together, their walls' bounding box on the world's axes.
  // The block is one obstacle: a way round one of its buildings whose last leg runs into another of them is no way
  // round (else, between thinks, the bot swaps the block's far corner for an end building's inner one and back).
  const block = cluster(first, walls, R + MARGIN);
  let best = wayRound(first, walls, block, R, sx, sz, tx, tz);
  if (!best && block.length > 1) best = wayRound(bound(block), walls.filter((w) => !block.includes(w)), [], R, sx, sz, tx, tz);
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

/** The shortest way round walls w from the saucer to the target, past none of the others, its last leg past none of
 * `block` (the buildings w makes one obstacle with): the corner to head for, or null when every way round is closed. */
function wayRound(w: Walls, others: Walls[], block: Walls[], R: number, sx0: number, sz0: number, tx0: number, tz0: number): [number, number] | null {
  const g = R - SLACK;
  // A saucer inside the grown walls (sliding along them, or in the notch between two buildings of a block, which their
  // bounding box covers) is judged from the nearest point just outside them: from inside every leg would "enter" them.
  const [sx, sz] = outOf(w, g, g + 0.01, sx0, sz0);
  // A target the disc cannot reach, inside the grown walls (the high bot's look ahead, a thing beside a wall), is moved
  // out to the corners' ring on its nearest side: the way round ends there, and the sim's slide does the rest.
  const [tx, tz] = outOf(w, g, R + MARGIN, tx0, tz0);
  const clear = (x0: number, z0: number, x1: number, z1: number) => entry(w, g, x0, z0, x1, z1) === Infinity;
  /** A leg of the way past none of the other buildings (from just outside one the saucer slides along, as above). */
  const past = (x0: number, z0: number, x1: number, z1: number) =>
    others.every((o) => o === w || entry(o, g, ...outOf(o, g, g + 0.01, x0, z0), x1, z1) === Infinity);
  const cs = corners(w, R + MARGIN);
  // A corner inside another building's grown walls is no way round.
  const open = cs.map(([x, z]) => others.every((o) => o === w || entry(o, R, x, z, x, z) === Infinity));
  const lastLeg = (x: number, z: number) => block.every((o) => o === w || entry(o, g, x, z, tx, tz) === Infinity);
  let bestWay: number[] | null = null;
  let bestCost = Infinity;
  for (let j = 0; j < 4; j++) {
    if (!open[j] || !clear(sx, sz, cs[j][0], cs[j][1]) || !past(sx, sz, cs[j][0], cs[j][1])) continue;
    for (const dir of [1, -1]) {
      // Round the walls from corner j until a corner sees the target.
      const way = [j];
      let k = j;
      let cost = Math.hypot(cs[j][0] - sx, cs[j][1] - sz);
      let ok = true;
      for (let n = 0; ok && !clear(cs[k][0], cs[k][1], tx, tz); n++) {
        const k2 = (k + dir + 4) % 4;
        // Three legs reach the far side; a walk that comes back round to its first corner never saw the target.
        if (n === 3 || !open[k2] || !past(cs[k][0], cs[k][1], cs[k2][0], cs[k2][1])) { ok = false; break; }
        cost += Math.hypot(cs[k2][0] - cs[k][0], cs[k2][1] - cs[k][1]);
        way.push(k2);
        k = k2;
      }
      if (!ok || !lastLeg(cs[k][0], cs[k][1])) continue;
      cost += Math.hypot(tx - cs[k][0], tz - cs[k][1]);
      if (cost < bestCost) { bestCost = cost; bestWay = way; }
    }
  }
  if (!bestWay) return null;
  // The furthest point of the way the saucer already sees straight: a corner it flew past between two thinks (a think's
  // flight is up to 2.5 m at step 4, the corner's reach 0.6 m) is left behind, not flown back to.
  if (clear(sx, sz, tx, tz) && past(sx, sz, tx, tz) && lastLeg(sx, sz)) return [tx, tz];
  for (let n = bestWay.length - 1; n > 0; n--) {
    const [x, z] = cs[bestWay[n]];
    if (clear(sx, sz, x, z) && past(sx, sz, x, z)) return cs[bestWay[n]];
  }
  const [x0, z0] = cs[bestWay[0]];
  if (Math.hypot(x0 - sx, z0 - sz) >= REACHED) return cs[bestWay[0]];
  return bestWay.length > 1 ? cs[bestWay[1]] : [tx, tz];
}

/** (x, z) when it lies outside walls w grown by g; otherwise moved out along its nearest side to the walls grown by
 * `out` (at least g). */
function outOf(w: Walls, g: number, out: number, x: number, z: number): [number, number] {
  const dx = x - w.x;
  const dz = z - w.z;
  let u = dx * w.c - dz * w.s;
  let v = dx * w.s + dz * w.c;
  if (Math.abs(u) > w.hx + g || Math.abs(v) > w.hz + g) return [x, z];
  if (w.hx + out - Math.abs(u) < w.hz + out - Math.abs(v)) u = (u < 0 ? -1 : 1) * (w.hx + out);
  else v = (v < 0 ? -1 : 1) * (w.hz + out);
  return [w.x + u * w.c + v * w.s, w.z - u * w.s + v * w.c];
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
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, c: 1, s: 0, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2 };
}
