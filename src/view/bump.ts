// The saucer's own answer to a building's walls (TOR-T23-Q7): it tips into the wall it hits and springs back, more for a head-on hit than
// for one in passing; a thud also shakes the camera (TOR-T23-Q13). Drawn only: the wall never pushes the saucer. Pure.

const DEG = Math.PI / 180;
/** How far it tips on a head-on hit, radians; how far the hull is thrown back from the wall, as a share of its radius; and how far the
 * picture shakes, as a share of the view's radius. The beam and the sim's saucer stay. */
export const HIT = {
  nudge: { tip: 20 * DEG, back: 0.35, shake: 0 },
  thud: { tip: 36 * DEG, back: 0.75, shake: 0.03 },
};
export type HitStyle = (typeof HIT)['nudge'];

/** A hit softer than this share of head-on shakes nothing: the shake means a hard bump. */
export const HARD = 0.5;
/** A hit in passing still shows a little. */
const LEAST = 0.25;
const TIP_SECONDS = 0.55;
const IN = 0.07;
const SHAKE_SECONDS = 0.3;
const BACK_SECONDS = 0.3;

/** The tip, 0 to 1 and back past level: into the wall within `IN`, then a spring that dies out. */
export function tipAt(t: number): number {
  if (t <= 0 || t >= TIP_SECONDS) return 0;
  const p = t / TIP_SECONDS;
  const rise = Math.min(1, t / IN);
  return rise * Math.cos(Math.max(0, t - IN) * Math.PI * 2 * 3) * (1 - p) ** 1.6;
}

export class Bump {
  /** The tip toward +x and +z, radians, laid on the motion's lean. */
  x = 0;
  z = 0;
  /** The hull's way back from the wall, as a share of its radius. */
  bx = 0;
  bz = 0;
  /** The picture's shift on the ground, as a share of the view's radius. */
  sx = 0;
  sz = 0;
  private t = TIP_SECONDS;
  /** The tip and the way back a new hit starts from. */
  private ox = 0;
  private oz = 0;
  private obx = 0;
  private obz = 0;
  private dx = 0;
  private dz = 0;
  private tip = 0;
  private back = 0;
  private shake = 0;

  reset(): void { this.t = TIP_SECONDS; this.x = this.z = this.bx = this.bz = this.sx = this.sz = this.ox = this.oz = this.obx = this.obz = 0; }

  /** The saucer goes into a wall along (x, z), a unit vector, `hard` 0 (along it) to 1 (head on). */
  hit(x: number, z: number, hard: number, style: HitStyle): void {
    this.ox = this.x;
    this.oz = this.z;
    this.obx = this.bx;
    this.obz = this.bz;
    this.t = 0;
    this.dx = x;
    this.dz = z;
    this.tip = style.tip * (LEAST + (1 - LEAST) * hard);
    this.back = style.back * (LEAST + (1 - LEAST) * hard);
    this.shake = hard < HARD ? 0 : style.shake * hard;
  }

  frame(dt: number): void {
    this.t = Math.min(TIP_SECONDS, this.t + dt);
    const a = tipAt(this.t) * this.tip;
    const old = Math.max(0, 1 - this.t / IN);
    this.x = this.dx * a + this.ox * old;
    this.z = this.dz * a + this.oz * old;
    const b = -this.back * Math.sin(Math.PI * Math.min(1, this.t / BACK_SECONDS) ** 0.7);
    this.bx = this.dx * b + this.obx * old;
    this.bz = this.dz * b + this.obz * old;
    const p = Math.min(1, this.t / SHAKE_SECONDS);
    const s = this.shake * Math.sin(this.t * Math.PI * 2 * 13) * (1 - p) ** 1.5;
    this.sx = this.dx * s;
    this.sz = this.dz * s;
  }
}
