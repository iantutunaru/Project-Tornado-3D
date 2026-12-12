// What stands near the beam reacts to it (TOR-T23-Q7): small things just outside it tremble and tip toward it, people turn to the saucer
// and hop (a farmer playing clips waves instead, TOR-T14-Q6), a thing too big yet strains toward the beam and falls back, and a building the saucer bumps into shakes away from the hit.
// Drawn only: each thing's lean, hop and turn are laid on where the sim has it, and die out by themselves. Pure: no three.js, no clock.
import { KINDS } from '../sim/kinds.ts';

const DEG = Math.PI / 180;

export interface ReactStyle {
  /** How far past the pull's reach small things feel it, and how far off people see it, as shares of the view's radius. */
  near: number;
  see: number;
  /** A small thing's tip toward the beam and its tremble, radians, and how high it jumps, as a share of its radius. */
  tip: number;
  tremble: number;
  jump: number;
  /** A person's hop, metres. */
  hop: number;
  /** How far a too-big thing strains toward the beam, radians. */
  strain: number;
}
/** The soft one, picked in round 2 over today's stillness and a strong one (TOR-T23-Q15). */
export const REACT: ReactStyle = { near: 0.16, see: 0.4, tip: 12 * DEG, tremble: 4 * DEG, jump: 0.25, hop: 0.45, strain: 7 * DEG };
/** How far a building shakes on a head-on hit, radians (the thud, TOR-T23-Q15). */
export const JOLT = 9 * DEG;

/** A thing smaller than this share of the view's radius is about four pixels wide on a phone: it does not react. */
const SEEN = 0.012;
/** A thing up to this share of the beam's radius tips in full, a bigger one less. */
const LIGHT = 0.3;
/** How fast a reaction comes and goes, per second. */
const EASE = 9;
/** A strain toward the beam and the fall back, seconds: within the sim's half second between two wobbles. */
export const STRAIN_SECONDS = 0.48;
/** A building's shake. */
export const JOLT_SECONDS = 0.5;

/** What the reactions read of the sim. */
export interface World {
  readonly x: number;
  readonly z: number;
  readonly step: number;
  readonly beamRadius: number;
  readonly kind: ArrayLike<number>;
  readonly ox: ArrayLike<number>;
  readonly oz: ArrayLike<number>;
  readonly yaw: ArrayLike<number>;
  readonly alive: ArrayLike<number>;
  readonly rise: ArrayLike<number>;
  radius(i: number): number;
  cls(i: number): number;
  pullReach(i: number): number;
  forNear(x: number, z: number, radius: number, fn: (i: number) => void): void;
}

/** A too-big thing's strain, 0 to 1 and a little past level, `p` (0 to 1) of the way: up slowly, held, then it falls back. */
export function strainAt(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  if (p < 0.5) { const t = p / 0.5; return t * t * (3 - 2 * t); }
  const t = (p - 0.5) / 0.5;
  return (1 - t) * Math.cos(t * Math.PI * 1.5);
}

/** A hit building's shake, -1 to 1: away from the hit at once, then to and fro as it dies out. */
export const joltAt = (p: number): number => (p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI * 5) * (1 - p) ** 1.5 * 1.35);

interface Push { i: number; t: number; x: number; z: number }

/** A thing tips over its edge, so its middle goes along with the lean: how far, metres, for a lean of `lean` radians and a footprint of
 * radius `r`. A round thing (a pumpkin) shows its tip by this alone. */
export const shiftOf = (lean: number, r: number): number => lean * 1.2 * Math.min(r, 1.5);

export class Reactions {
  /** Each thing's lean toward +x and +z, radians, its height over the ground, metres, and its turn, radians (a person stays turned to
   * where the saucer was last). */
  readonly x: Float32Array;
  readonly z: Float32Array;
  readonly up: Float32Array;
  readonly turn: Float32Array;
  /** What a thing turned in the air before it landed again (the view's, scene.ts). */
  readonly spun: Float32Array;
  /** The things to draw again this frame: those reacting, and those just back at rest. */
  readonly active = new Set<number>();
  /** 1 for a person who sees the saucer this frame (within the `see` band): a farmer playing clips waves then (TOR-T14-Q6). */
  readonly near: Uint8Array;
  /** 1 for a person who does not hop, set by the view: a farmer playing clips waves in place of the hop (TOR-T14-Q6). */
  readonly hopless: Uint8Array;
  private readonly amp: Float32Array;
  private strains: Push[] = [];
  private jolts: Push[] = [];
  private clock = 0;

  constructor(n: number) {
    this.x = new Float32Array(n);
    this.z = new Float32Array(n);
    this.up = new Float32Array(n);
    this.turn = new Float32Array(n);
    this.spun = new Float32Array(n);
    this.amp = new Float32Array(n);
    this.near = new Uint8Array(n);
    this.hopless = new Uint8Array(n);
  }

  /** Thing i, too big yet, strains toward the beam (the sim's wobble) by `angle`. */
  strain(w: World, i: number, angle: number): void {
    const dx = w.x - w.ox[i];
    const dz = w.z - w.oz[i];
    const d = Math.hypot(dx, dz) || 1;
    this.strains = this.strains.filter((s) => s.i !== i);
    this.strains.push({ i, t: 0, x: (dx / d) * angle, z: (dz / d) * angle });
    this.active.add(i);
  }

  /** Building i is hit and shakes away, by `angle` along (x, z), the way the saucer was going into it. */
  jolt(i: number, x: number, z: number, angle: number): void {
    this.jolts = this.jolts.filter((s) => s.i !== i);
    this.jolts.push({ i, t: 0, x: x * angle, z: z * angle });
    this.active.add(i);
  }

  /** Each drawn frame: `style` is null where the small things and the people stand still, `view` the view's radius. */
  frame(dt: number, w: World, view: number, style: ReactStyle | null): void {
    this.clock += dt;
    for (const i of [...this.active]) {
      if (this.amp[i] === 0 && this.x[i] === 0 && this.z[i] === 0 && this.up[i] === 0) this.active.delete(i);
    }
    const want = new Map<number, number>();
    this.near.fill(0);
    if (style) {
      w.forNear(w.x, w.z, view * Math.max(style.see, style.near) + w.beamRadius, (i) => {
        if (w.rise[i] > 0 || w.cls(i) > w.step) return;
        const person = KINDS[w.kind[i]].person === true;
        const r = w.radius(i);
        if (!person && r < SEEN * view) return;
        const far = Math.hypot(w.ox[i] - w.x, w.oz[i] - w.z) - w.pullReach(i);
        const band = view * (person ? style.see : style.near);
        if (far >= band) return;
        want.set(i, person ? 1 : 1 - Math.max(0, far) / band);
        if (person) this.near[i] = 1;
        this.active.add(i);
      });
    }
    const k = 1 - Math.exp(-EASE * dt);
    for (const i of this.active) {
      if (!w.alive[i]) { this.still(i); continue; }
      const to = want.get(i) ?? 0;
      this.amp[i] += (to - this.amp[i]) * k;
      if (to === 0 && this.amp[i] < 0.01) this.amp[i] = 0;
      const a = this.amp[i];
      const dx = w.x - w.ox[i];
      const dz = w.z - w.oz[i];
      const d = Math.hypot(dx, dz) || 1;
      let lx = 0;
      let lz = 0;
      let up = 0;
      if (style && a > 0 && KINDS[w.kind[i]].person) {
        // A person faces the saucer (the models' front is +z, turned by the yaw) and hops, each in their own time.
        let turn = Math.atan2(dx, dz) - w.yaw[i] - this.spun[i] - this.turn[i];
        turn -= Math.PI * 2 * Math.round(turn / (Math.PI * 2));
        if (to > 0) this.turn[i] += turn * k;
        up = this.hopless[i] ? 0 : a * style.hop * Math.abs(Math.sin(this.clock * 9 + i * 2.4));
      } else if (style && a > 0) {
        const t = this.clock * 44 + i * 2.4;
        const b = a * Math.min(1, (LIGHT * w.beamRadius) / w.radius(i));
        lx = b * ((dx / d) * style.tip + style.tremble * Math.sin(t));
        lz = b * ((dz / d) * style.tip + style.tremble * Math.cos(t * 0.83));
        up = b * style.jump * w.radius(i) * Math.abs(Math.sin(t * 0.5));
      }
      this.x[i] = lx;
      this.z[i] = lz;
      this.up[i] = up;
    }
    this.strains = this.run(dt, this.strains, STRAIN_SECONDS, strainAt, w);
    this.jolts = this.run(dt, this.jolts, JOLT_SECONDS, joltAt, w);
  }

  private run(dt: number, list: Push[], seconds: number, at: (p: number) => number, w: World): Push[] {
    return list.filter((s) => {
      s.t += dt;
      if (!w.alive[s.i] || s.t >= seconds) return false;
      this.active.add(s.i);
      const a = at(s.t / seconds);
      this.x[s.i] += s.x * a;
      this.z[s.i] += s.z * a;
      return true;
    });
  }

  private still(i: number): void { this.amp[i] = this.x[i] = this.z[i] = this.up[i] = 0; }
}
