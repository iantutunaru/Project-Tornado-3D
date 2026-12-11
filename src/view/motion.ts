// The saucer's own motion (TOR-T23-Q1, the calm one picked by flying it, TOR-T23-Q12): it tips into its flight, levels off as it stops and
// bobs while it hovers. Drawn only: the sim's saucer answers at once and the beam stays upright on it. A damped spring pulls the lean toward
// the flight (TOR-T16's research, question 7).
// Pure: no three.js, no clock of its own.

const DEG = Math.PI / 180;
export const MOTION = {
  /** The lean at full speed, radians. */
  lean: 12 * DEG,
  /** The spring: how quick (radians a second) and how damped. 1 never swings past level; a looser one, flown to and fro in its own rhythm,
   * leans far past `lean` (89 degrees at 0.2, round 1's check) and needs a cap. */
  quick: 10,
  damp: 1,
  /** The bob, as a share of the saucer's radius up and down, and the slow rocking that goes with it, radians. */
  bob: 0.14,
  rock: 1.5 * DEG,
};
export type MotionStyle = typeof MOTION;

/** The spring is stepped this finely, seconds, so it moves alike at 30, 60 and 120 frames a second. */
const STEP = 1 / 240;
/** The bob's turns a second, and how fast it comes and goes with the hover, per second. */
const BOB_HZ = 0.55;
const BOB_EASE = 4;

export class Motion {
  /** The lean toward +x and +z, radians. */
  x = 0;
  z = 0;
  /** The height over the hover's own, as a share of the saucer's radius. */
  up = 0;
  private vx = 0;
  private vz = 0;
  private t = 0;
  private owed = 0;
  private still = 1;
  private readonly style: MotionStyle;

  constructor(style: MotionStyle = MOTION) { this.style = style; }

  reset(): void { this.x = this.z = this.up = this.vx = this.vz = this.t = this.owed = 0; this.still = 1; }

  /** `dt` seconds on; (fx, fz) is the flight, a share of full speed along each axis (length at most 1). */
  frame(dt: number, fx: number, fz: number): void {
    const style = this.style;
    const k = style.quick * style.quick;
    const c = 2 * style.damp * style.quick;
    this.owed += dt;
    while (this.owed >= STEP) {
      this.owed -= STEP;
      this.vx += ((fx * style.lean - this.x) * k - this.vx * c) * STEP;
      this.vz += ((fz * style.lean - this.z) * k - this.vz * c) * STEP;
      this.x += this.vx * STEP;
      this.z += this.vz * STEP;
    }
    this.t += dt;
    this.still += ((Math.hypot(fx, fz) < 0.05 ? 1 : 0.25) - this.still) * (1 - Math.exp(-BOB_EASE * dt));
    this.up = style.bob * this.still * Math.sin(this.t * Math.PI * 2 * BOB_HZ);
  }

  /** The lean with the hover's rocking on it. */
  lean(): { x: number; z: number } {
    const a = this.t * Math.PI * 2 * BOB_HZ * 0.73;
    const rock = this.style.rock * this.still;
    return { x: this.x + rock * Math.sin(a), z: this.z + rock * Math.cos(a * 0.81) };
  }
}
