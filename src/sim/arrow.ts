// The edge arrow (TOR-T06-Q9, TOR-T10-Q3, Q4): when no goal thing still needed has been on the screen for 1.5 s, an
// arrow at the screen's edge points to one: the nearest the saucer can lift now, or, when none can be lifted yet,
// the nearest of any size; it goes the moment a goal thing comes into view. A reader of the sim with no sim state:
// the page owns one for its own screen shape, the test bot one for its seat (SEAT_ASPECT), each updated by its owner
// (the page every frame, the bot on its thinks: what it notices, it notices when it looks).
import { KINDS } from './kinds.ts';
import { Sight, SEAT_ASPECT } from './sight.ts';
import type { Sim } from './sim.ts';
import { TICKS_PER_SECOND } from './tuning.ts';

/** Ticks with no goal thing in view before the arrow shows (TOR-T10-Q3: 1.5 s). */
export const ARROW_DELAY_TICKS = Math.round(1.5 * TICKS_PER_SECOND);

export class Arrow {
  /** The object the arrow points to, or -1 while it is hidden. */
  target = -1;
  /** Whether a goal thing still needed was on the screen at the last look. */
  seen = false;
  private aspect: number;
  /** The sim tick when a goal thing was last on the screen (the start counts as one). */
  private lastSeen = 0;
  private sight: Sight | null = null;

  constructor(aspect: number = SEAT_ASPECT) {
    this.aspect = aspect;
  }

  /** The screen's width over its height changed (the page's resize). */
  setAspect(aspect: number): void {
    if (aspect !== this.aspect) { this.aspect = aspect; this.sight = null; }
  }

  /** A new level: forget the last sighting. */
  reset(): void {
    this.target = -1;
    this.seen = false;
    this.lastSeen = 0;
  }

  /** Looks at the sim now: returns the object pointed to, or -1. */
  update(sim: Sim): number {
    const view = sim.view; // eased with the camera (TOR-T10-Q21)
    if (!this.sight || this.sight.view !== view) this.sight = new Sight(view, this.aspect);
    const s = this.sight;
    if (sim.tick < this.lastSeen) this.lastSeen = sim.tick;
    const needed = sim.goal.filter((g) => g.got < g.n).map((g) => g.kind);
    this.seen = false;
    if (needed.length === 0) { this.target = -1; return -1; }
    let seen = false;
    sim.forNear(sim.x, sim.z, s.reach, (i) => {
      if (!seen && needed.includes(sim.kind[i]) && s.has(sim.ox[i] - sim.x, sim.oz[i] - sim.z)) seen = true;
    });
    this.seen = seen;
    if (seen) { this.lastSeen = sim.tick; this.target = -1; return -1; }
    if (sim.tick - this.lastSeen < ARROW_DELAY_TICKS) { this.target = -1; return -1; }
    // The nearest live goal thing, liftable ones first; ties by index.
    let best = -1;
    let bestD = Infinity;
    let bestLift = false;
    for (let i = 0; i < sim.kind.length; i++) {
      if (!sim.alive[i] || !needed.includes(sim.kind[i])) continue;
      const lift = KINDS[sim.kind[i]].cls <= sim.step;
      const d = (sim.ox[i] - sim.x) ** 2 + (sim.oz[i] - sim.z) ** 2;
      if ((lift && !bestLift) || (lift === bestLift && d < bestD)) { best = i; bestD = d; bestLift = lift; }
    }
    this.target = best;
    return best;
  }
}
