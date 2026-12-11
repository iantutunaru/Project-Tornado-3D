// What the cat feels and when it calls (TOR-T03-Q1, Q3): each pose has one cause. Pure, so it is tested without a page;
// the dome's picture (src/view/saucer.ts), the call and the cards' cat (hud.ts) all show this one mood.
import type { Phase, SimEvent } from '../sim/sim.ts';
import { LOW_SECONDS } from './order.ts';

export type Mood = 'idle' | 'cheer' | 'alarm' | 'sulk';
/** A level starts, the saucer grows a size, the last seconds begin, the order is filled, the time is up. */
export type Cause = 'start' | 'grow' | 'last' | 'won' | 'failed';

/** Each cause's pose, and how long the call stays open: seconds, until the level ends (Infinity), or not at all (0: the
 * card shows the cat big). */
export const REACTIONS: Record<Cause, { mood: Mood; call: number }> = {
  start: { mood: 'idle', call: 2 },
  grow: { mood: 'cheer', call: 2 },
  last: { mood: 'alarm', call: Infinity },
  won: { mood: 'cheer', call: 0 },
  failed: { mood: 'sulk', call: 0 },
};

export class Pilot {
  mood: Mood = 'idle';
  /** The call window is open. */
  calling = false;
  /** Bumps against a building so far: each is a flinch, not a pose. */
  bumps = 0;
  private cause: Cause | null = null;
  private left = 0;

  react(cause: Cause): void {
    const r = REACTIONS[cause];
    this.cause = cause;
    this.mood = r.mood;
    this.left = r.call;
    this.calling = r.call > 0;
  }

  /** Each frame of a level, `dt` in seconds: what the sim did since the last one, then the time. */
  frame(sim: { phase: Phase; secondsLeft: number }, events: readonly SimEvent[], dt: number): void {
    if (this.calling) {
      this.left -= dt;
      if (this.left <= 0) { this.calling = false; this.mood = 'idle'; this.cause = null; }
    }
    for (const e of events) {
      if (e.t === 'bump') this.bumps++;
      // The last seconds' alarm stays to the end: a size step in them does not turn it into a cheer.
      else if (e.t === 'step' && this.cause !== 'last') this.react('grow');
      else if (e.t === 'won' || e.t === 'failed') this.react(e.t);
    }
    if (sim.phase === 'playing' && sim.secondsLeft <= LOW_SECONDS && this.cause !== 'last') this.react('last');
  }
}
