// The test bot (TOR-T04-Q3; bot-ai skill). It plays a level through the player's own input (Sim.move) so the bite
// batch can read the clock. Its rules: it sees only what the camera shows (the tuning's view radius around the
// saucer) and remembers what it saw; it acts only by a direction, as a drag gives; it is seeded and thinks on sim
// ticks; the "low", "mid" and "high" skills differ only in reaction delay and steering noise.
// Layers: perception (seen objects), decision (best target by meter fill and goal need over distance, or a wander
// point when nothing liftable is known), execution (a heading held until the next think, so a slow bot overshoots).
import { KINDS } from '../sim/kinds.ts';
import { MAX_STEP, TICKS_PER_SECOND } from '../sim/tuning.ts';
import { rng, type Rng } from '../sim/rng.ts';
import type { Sim } from '../sim/sim.ts';

export interface Skill {
  name: string;
  /** Ticks between two thinks: the reaction delay. */
  thinkTicks: number;
  /** Largest steering error, radians, drawn once per think. */
  noise: number;
  /** How far ahead it plans (TOR-T04-Q8): 0 the best single thing nearby, 1 the patch around a target. The high
   * bot's own planning (2) is open: a look-ahead along the flight and an explore-when-thin rule both made it slower
   * (TOR-T04 run log, chat 1), so it plans as the middle bot for now. */
  plan: 0 | 1;
}

/** Starting guesses (TOR-T04-Q3, Q8): the middle bot is matched to the user's level times in the phone round. */
export const SKILLS: readonly Skill[] = [
  { name: 'low', thinkTicks: 40, noise: 0.6, plan: 0 },
  { name: 'mid', thinkTicks: 20, noise: 0.3, plan: 1 },
  { name: 'high', thinkTicks: 8, noise: 0.1, plan: 1 },
];


const EXPLORE_CELL = 8;

export class Bot {
  readonly seen: Uint8Array;
  /** Map patches (EXPLORE_CELL metres square) the camera has shown, for looking for unseen goal things. */
  private readonly explored: Uint8Array;
  private readonly exploreN: number;
  private readonly r: Rng;
  private next = 0;
  private wanderX = 0;
  private wanderZ = 0;
  private wanderUntil = -1;
  /** The object it steers for, or -1 (printed by the probe). */
  target = -1;
  /** The step when the target was picked: a step up lets go of it, since bigger things became liftable. */
  private targetStep = 0;

  readonly sim: Sim;
  readonly skill: Skill;

  constructor(sim: Sim, skill: Skill, seed: number) {
    this.sim = sim;
    this.skill = skill;
    this.seen = new Uint8Array(sim.kind.length);
    this.exploreN = Math.ceil((sim.row.half * 2) / EXPLORE_CELL);
    this.explored = new Uint8Array(this.exploreN * this.exploreN);
    this.r = rng(seed);
    // The first think falls on a random tick inside the first delay, as a player's first touch does.
    this.next = Math.floor(this.r() * skill.thinkTicks);
  }

  /** Call once before each Sim.update(). */
  think(): void {
    const sim = this.sim;
    if (sim.phase === 'won' || sim.phase === 'failed') return;
    if (sim.phase === 'ready' && this.next > 0) { this.next--; return; }
    if (sim.phase === 'playing' && sim.tick < this.next) return;
    this.next = sim.tick + this.skill.thinkTicks;

    // Perception: what the camera shows now joins memory.
    const view = sim.tuning.viewRadius[sim.step - 1];
    sim.forNear(sim.x, sim.z, view, (i) => {
      const dx = sim.ox[i] - sim.x;
      const dz = sim.oz[i] - sim.z;
      if (dx * dx + dz * dz <= view * view) this.seen[i] = 1;
    });
    const h = sim.row.half;
    for (let r = 0; r < this.exploreN; r++) {
      for (let c = 0; c < this.exploreN; c++) {
        const cx = -h + (c + 0.5) * EXPLORE_CELL;
        const cz = -h + (r + 0.5) * EXPLORE_CELL;
        if (Math.hypot(cx - sim.x, cz - sim.z) <= view) this.explored[r * this.exploreN + c] = 1;
      }
    }

    // Decision: keep the current target while it is still there (commitment: choose again only when the target
    // is lifted, Graham, "Inertia"; a bot re-picking every think flip-flopped between near-equal targets, so the
    // high bot came out slower than the middle one on levels 2, 4, 6 and 7, TOR-T04 run log). Otherwise the
    // remembered live object with the best value over distance.
    if (this.target >= 0 && sim.alive[this.target] && this.targetStep === sim.step) {
      this.steer(sim.ox[this.target], sim.oz[this.target]);
      return;
    }
    // A target's value is everything liftable the bot remembers within one beam radius of it, so a dense patch
    // beats a lone thing (map read: the high bot's single-object pick flew one fixed, slow route on every seed).
    const need = sim.step < MAX_STEP ? sim.tuning.stepNeed[sim.step - 1] : 1;
    const worth = (j: number): number => {
      const c = sim.cls(j);
      if (c > sim.step) return 0;
      let goal = 0;
      for (const g of sim.goal) if (g.kind === sim.kind[j] && g.got < g.n) goal = 1;
      return (sim.step < MAX_STEP ? sim.tuning.liftPoints[c - 1] / need : 0) + goal;
    };
    const beam = sim.beamRadius;
    const patch = (i: number): number => {
      let value = 0;
      sim.forNear(sim.ox[i], sim.oz[i], beam, (j) => {
        if (!this.seen[j]) return;
        const dx = sim.ox[j] - sim.ox[i];
        const dz = sim.oz[j] - sim.oz[i];
        if (dx * dx + dz * dz <= beam * beam) value += worth(j);
      });
      return value;
    };
    const plan = this.skill.plan;
    const scored: { i: number; score: number }[] = [];
    for (let i = 0; i < this.seen.length; i++) {
      if (!this.seen[i] || !sim.alive[i] || sim.cls(i) > sim.step) continue;
      const d = Math.hypot(sim.ox[i] - sim.x, sim.oz[i] - sim.z);
      scored.push({ i, score: (plan === 0 ? worth(i) : patch(i)) / (d + 1.5) });
    }
    // Best first; ties by index (bot-ai: ties break by index).
    scored.sort((a, b) => b.score - a.score || a.i - b.i);
    const best = scored.length ? scored[0].i : -1;
    this.target = best;
    this.targetStep = sim.step;

    // Looking for the goal: when the goal still needs a kind the beam can lift now and the bot knows of none
    // alive, it heads for the nearest unexplored patch (the beam still lifts what it passes on the way).
    const known = (k: number) => {
      for (let i = 0; i < this.seen.length; i++) if (this.seen[i] && sim.alive[i] && sim.kind[i] === k) return true;
      return false;
    };
    const lost = sim.goal.some((g) => g.got < g.n && KINDS[g.kind].cls <= sim.step && !known(g.kind));
    if (lost) {
      let bd = Infinity;
      let bx = 0;
      let bz = 0;
      for (let k = 0; k < this.explored.length; k++) {
        if (this.explored[k]) continue;
        const cx = -h + ((k % this.exploreN) + 0.5) * EXPLORE_CELL;
        const cz = -h + (Math.floor(k / this.exploreN) + 0.5) * EXPLORE_CELL;
        const d = Math.hypot(cx - sim.x, cz - sim.z);
        if (d < bd) { bd = d; bx = cx; bz = cz; }
      }
      if (bd < Infinity) {
        this.target = -1;
        this.steer(bx, bz);
        return;
      }
    }

    let tx: number;
    let tz: number;
    if (best >= 0) {
      tx = sim.ox[best];
      tz = sim.oz[best];
    } else {
      // Nothing liftable known: fly to a wander point, a new one when reached or after 4 s.
      const lim = sim.row.half - 2;
      if (sim.tick >= this.wanderUntil || Math.hypot(this.wanderX - sim.x, this.wanderZ - sim.z) < 3) {
        this.wanderX = (this.r() * 2 - 1) * lim;
        this.wanderZ = (this.r() * 2 - 1) * lim;
        this.wanderUntil = sim.tick + 240;
      }
      tx = this.wanderX;
      tz = this.wanderZ;
    }

    this.steer(tx, tz);
  }

  /** Execution: a heading with the skill's steering error, held until the next think. */
  private steer(tx: number, tz: number): void {
    const sim = this.sim;
    const ang = Math.atan2(tz - sim.z, tx - sim.x) + (this.r() * 2 - 1) * this.skill.noise;
    sim.move(Math.cos(ang), Math.sin(ang));
  }
}

export interface RunResult {
  won: boolean;
  secondsLeft: number;
  /** Seconds played. */
  seconds: number;
  step: number;
}

/** One headless play of a level by a bot. */
export function playOnce(sim: Sim, skill: Skill, seed: number): RunResult {
  const bot = new Bot(sim, skill, seed);
  let guard = 0;
  while (sim.phase !== 'won' && sim.phase !== 'failed' && guard++ < 1_000_000) {
    bot.think();
    sim.update();
  }
  return { won: sim.phase === 'won', secondsLeft: sim.secondsLeft, seconds: sim.tick / TICKS_PER_SECOND, step: sim.step };
}
