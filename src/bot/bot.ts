// The test bot (TOR-T04-Q3; bot-ai skill). It plays a level through the player's own input (Sim.move) so the bite
// batch can read the clock. Its rules: it sees only what the screen shows and remembers what it saw; it acts only by a direction, as a drag gives; it is seeded and thinks on sim
// ticks; the "low", "mid" and "high" skills differ in reaction delay, steering noise and how far ahead they plan.
// Its seat is the screen's real shape on an iPhone 13 in portrait (src/sim/sight.ts, TOR-T10-Q2), at the sim's eased
// view radius, so after a step up it widens with the camera (TOR-T10-Q21), and it gets the
// player's edge arrow (src/sim/arrow.ts, TOR-T10-Q3): when the goal still needs a kind it can lift of which it knows no
// live thing and the arrow shows, it steers along the arrow (a kept target is followed first: the low and middle bots
// keep theirs until it is lifted or the size steps up).
// Layers: perception (seen objects, explored map patches), decision (plan 0: best single thing by meter fill and
// goal need over distance; plan 1: best patch; plan 2: best straight flight by what it sweeps up per second and the
// unseen ground at its end; a wander point when nothing liftable is known), map read (the nearest unexplored patch
// when the goal's things are unknown), execution (a heading held until the next think, so a slow bot overshoots).
// Under the pull (TOR-Q25, TOR-T19-Q9) it holds still, as a release, while a thing it can lift rises in the beam and
// would not be taken on the heading it has just chosen; a target's rise counts in its cost only where a flight
// straight at it would not take it; plan 2's flights count only what they take in passing, and a flight to a target
// counts the target and the hold. One test says what is taken in passing (`takenInPassing`).
// Round the walls (TOR-T20-Q5 to Q7): where the line to where it is going crosses a building it has seen that stops the saucer,
// it heads for a corner of that building first (around.ts); a heading is looked along for a second's flight.
import { Arrow } from '../sim/arrow.ts';
import { aroundWalls } from './around.ts';
import { KINDS } from '../sim/kinds.ts';
import { Sight } from '../sim/sight.ts';
import { MAX_STEP, TICKS_PER_SECOND } from '../sim/tuning.ts';
import { rng, type Rng } from '../sim/rng.ts';
import type { Sim } from '../sim/sim.ts';

export interface Skill {
  name: string;
  /** Ticks between two thinks: the reaction delay. */
  thinkTicks: number;
  /** Largest steering error, radians, drawn once per think. */
  noise: number;
  /** How far ahead it plans (TOR-T04-Q8): 0 the best single thing nearby, 1 the patch around a target, 2 straight
   * flights scored by what the beam sweeps up on the way and the unseen ground at their end (TOR-T04 run log,
   * chat 2: plan 1 grazed single crops inside the little it had seen while bigger things lay just past its view). */
  plan: 0 | 1 | 2;
  /** Plan 2's look-ahead: seconds of straight flight each candidate heading is scored over. */
  horizon: number;
  /** Frontier weight: meter share a target scores for each unexplored map patch within view of it, so a skilled
   * bot grazes toward ground it has not seen instead of back and forth over crumbs it knows (0 for none). */
  frontier: number;
  /** Plan 2: meter shares a flight scores beyond its points when what it sweeps up completes the step (the step up
   * brings a wider beam, more speed and bigger things; TOR-T04 run log, chat 3: without it the high bot flew 4 s at
   * 0.99 of a step past single crops toward bigger things). 0 for none. */
  stepBonus: number;
  /** Plan 2: the longest it flies a chosen flight before choosing again, seconds (0 or left out: chooses every
   * think). */
  commit?: number;
  /** Looking for the goal's things: false heads for the nearest unseen patch; true for the unseen patch with the
   * least distance per unseen patch in view there (TOR-T04 run log, chat 3). */
  searchGain: boolean;
}

/** Starting guesses (TOR-T04-Q3, Q8): the middle bot is matched to the user's level times in the phone round. The
 * high bot's horizon and frontier were swept on levels 4 to 10 (TOR-T04 run log, chat 2): frontier 0.03 to 0.04
 * held, below and above it single levels fell to 80% or less at the fitted clocks. Its step bonus and search by gain
 * came from chat 3's probe (run log): with them its win share at the fitted clocks went from 89 to 100% (lowest
 * level 6) to 94 to 100%; a horizon of 4 s, and the frontier scaled to the view's area, did worse. With the screen's
 * shape as its seat (TOR-T10-Q2) a frontier count covers 3.2 times the circle's ground, so the frontier became
 * 0.035 / 3.2 = 0.011; and at TOR-T09's speed a 3 s horizon is 76 m at step 5, past its side view, so it became 2 s
 * (TOR-T10 run log, chat 2: with both the high bot's median time beat the middle bot's on levels 4 to 10; with the
 * old two it trailed on 5, 6 and 10). It holds a chosen flight up to 1 s (`commit`): choosing every think it turned
 * between two headings and hovered for a minute on levels 4 and 9; held 1 s, its 90th percentile on level 6 fell from
 * 29.3 to 27.9 s and no run on 2, 4, 6 or 9 went unwon (seeds 1 to 40; 0.5 and 2 s did worse on 6). */
export const SKILLS: readonly Skill[] = [
  { name: 'low', thinkTicks: 40, noise: 0.6, plan: 0, horizon: 0, frontier: 0, stepBonus: 0, searchGain: false },
  { name: 'mid', thinkTicks: 20, noise: 0.3, plan: 1, horizon: 0, frontier: 0, stepBonus: 0, searchGain: false },
  { name: 'high', thinkTicks: 8, noise: 0.1, plan: 2, horizon: 2, frontier: 0.011, stepBonus: 1, searchGain: true, commit: 1 },
];


const EXPLORE_CELL = 8;

/** Whether thing j is taken before the saucer leaves its pull's reach, flying straight from where it is along the
 * unit direction (ux, uz) at `speed` m/s: the rest of its rise against the metres of that line inside its reach. The
 * slide, which draws a thing after the saucer, is left out, so the test errs toward a hold. The one test of taking in
 * passing (TOR-T19-Q9): the hold, plan 2's sweep and its flights to a target. */
export function takenInPassing(sim: Sim, j: number, ux: number, uz: number, speed: number): boolean {
  const px = sim.ox[j] - sim.x;
  const pz = sim.oz[j] - sim.z;
  const reach = sim.pullReach(j);
  const along = px * ux + pz * uz;
  const q2 = px * px + pz * pz - along * along;
  if (q2 > reach * reach) return false;
  const s = Math.sqrt(reach * reach - q2);
  const metres = s + Math.min(s, along);
  return metres > 0 && sim.riseTime(j) * (1 - sim.rise[j]) * speed <= metres;
}

export class Bot {
  readonly seen: Uint8Array;
  /** Map patches (EXPLORE_CELL metres square) the camera has shown, for looking for unseen goal things. */
  private readonly explored: Uint8Array;
  private readonly exploreN: number;
  private readonly r: Rng;
  private next = 0;
  /** The thing the heading was chosen to reach (-1 for a point), and the heading itself, for the stop between thinks. */
  private aim = -1;
  private hx = 0;
  private hz = 0;
  private wanderX = 0;
  private wanderZ = 0;
  private wanderUntil = -1;
  /** The object it steers for, or -1 (printed by the probe). */
  target = -1;
  /** The step when the target was picked: a step up lets go of it, since bigger things became liftable. */
  private targetStep = 0;
  /** Plan 2's exploring heading (0, 0 for none): held while no flight in view sweeps up anything (TOR-T04 run log,
   * chat 3: re-chosen each think, it shook in place at the start of level 7 for 30 s, since with nothing in view
   * every flight scores only the unseen patches at its end, a count that jumps by whole patches as it moves). */
  private holdX = 0;
  private holdZ = 0;
  /** Plan 2's flight in hand: its end point and the step it was chosen at (fx = NaN for none). Flown to its end
   * unless it stops sweeping anything up or the step changes (TOR-T10 run log, chat 2: choosing again every think,
   * the high bot turned between two headings on each think and hovered for a minute on level 9). */
  private fx = NaN;
  private fz = 0;
  private fStep = 0;
  private fUntil = 0;
  /** The seat's screen shape at the sim's view radius (rebuilt while it eases after a step up, TOR-T10-Q21). */
  private sight: Sight | null = null;
  /** The player's edge arrow, at the seat's shape, looked at on each think. */
  readonly arrow = new Arrow();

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
    // Waiting for the first slide, at a level's start or after "+15 s, keep going": the delay counts down to the tick the
    // clock stopped at (0 at the start), so the bot slides again within one reaction delay, not after the whole clock.
    if (sim.phase === 'ready' && this.next > sim.tick) { this.next--; return; }
    if (sim.phase === 'playing' && sim.tick < this.next) { this.arrive(); return; }
    this.next = sim.tick + this.skill.thinkTicks;

    // Perception: what the screen shows now joins memory; the arrow is looked at.
    const sight = this.seat();
    sim.forNear(sim.x, sim.z, sight.reach, (i) => {
      if (sight.has(sim.ox[i] - sim.x, sim.oz[i] - sim.z)) this.seen[i] = 1;
    });
    const h = sim.row.half;
    this.eachPatch(sim.x, sim.z, (k, cx, cz) => {
      if (sight.has(cx - sim.x, cz - sim.z)) this.explored[k] = 1;
    });
    const pointed = this.arrow.update(sim);

    // Decision: keep the current target while it is still there (commitment: choose again only when the target
    // is lifted, Graham, "Inertia"; a bot re-picking every think flip-flopped between near-equal targets, so the
    // high bot came out slower than the middle one on levels 2, 4, 6 and 7, TOR-T04 run log). Otherwise the
    // remembered live object with the best value over distance.
    if (this.skill.plan < 2 && this.target >= 0 && sim.alive[this.target] && this.targetStep === sim.step) {
      this.steer(sim.ox[this.target], sim.oz[this.target], this.target);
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
    const fw = this.skill.frontier;
    // A target's rise costs as the distance flown in the rest of it, when a flight straight at it would not take it
    // (0 under the old rule).
    const speedNow = sim.speedNow;
    const scored: { i: number; score: number }[] = [];
    for (let i = 0; i < this.seen.length; i++) {
      if (!this.seen[i] || !sim.alive[i] || sim.cls(i) > sim.step) continue;
      const d = Math.hypot(sim.ox[i] - sim.x, sim.oz[i] - sim.z);
      const value = (plan === 0 ? worth(i) : patch(i)) + (fw > 0 ? fw * this.frontierAt(sim.ox[i], sim.oz[i]) : 0);
      const u = d > 1e-6 ? [(sim.ox[i] - sim.x) / d, (sim.oz[i] - sim.z) / d] : [1, 0];
      const wait = takenInPassing(sim, i, u[0], u[1], speedNow) ? 0 : sim.riseTime(i) * (1 - sim.rise[i]) * speedNow;
      scored.push({ i, score: value / (d + 1.5 + wait) });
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
    // Lost with the arrow showing: along the arrow, as a player would (TOR-T10-Q3).
    if (lost && pointed >= 0) {
      this.target = -1;
      this.steer(sim.ox[pointed], sim.oz[pointed]);
      return;
    }
    if (lost) {
      let bd = Infinity;
      let bx = 0;
      let bz = 0;
      for (let k = 0; k < this.explored.length; k++) {
        if (this.explored[k]) continue;
        const cx = -h + ((k % this.exploreN) + 0.5) * EXPLORE_CELL;
        const cz = -h + (Math.floor(k / this.exploreN) + 0.5) * EXPLORE_CELL;
        let d = Math.hypot(cx - sim.x, cz - sim.z);
        // Searching by gain: distance per unseen patch the camera would show there, so it heads for wide unseen
        // ground instead of the nearest hole (frontier exploration by information gain).
        if (this.skill.searchGain) d = (d + EXPLORE_CELL) / this.frontierAt(cx, cz);
        if (d < bd) { bd = d; bx = cx; bz = cz; }
      }
      if (bd < Infinity) {
        this.target = -1;
        this.steer(bx, bz);
        return;
      }
    }

    if (plan === 2) {
      const heading = this.planHeading(scored.slice(0, 3).map((c) => c.i), worth);
      // Looked along for a second's flight, for the walls in the way.
      const look = Math.max(4, sim.speedNow);
      if (heading) { this.steer(sim.x + heading[0] * look, sim.z + heading[1] * look); return; }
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

    this.steer(tx, tz, best);
  }

  /** Between thinks (TOR-T30-Q1; the low and middle bots', TOR-T30-Q9: plan 2's flights pass no aim, so the high bot stops
   * only on its fallback path): once the thing the heading was chosen for is in reach, and the heading would carry the
   * saucer past before it rises, stop on it until the next think, as a player stops on a thing; a heading held for the
   * whole reaction delay flew the low bot past things that need a hold once the speed upgrade was bought, and it
   * circled them (level 12, seed 11: 40 s round one fence). A planned stop at the point it aimed for, not a new choice. */
  private arrive(): void {
    const sim = this.sim;
    const t = this.aim;
    if (t < 0 || !sim.alive[t] || sim.cls(t) > sim.step || (this.hx === 0 && this.hz === 0)) return;
    if (Math.hypot(sim.ox[t] - sim.x, sim.oz[t] - sim.z) > sim.pullReach(t)) return;
    if (takenInPassing(sim, t, this.hx, this.hz, sim.speedNow)) return;
    sim.move(0, 0);
    this.hx = this.hz = 0;
  }

  /** Plan 2: straight flights in 16 directions and toward the best targets, each scored by what the beam sweeps up
   * on the way per second of flight, plus the unexplored patches in view at its end. Returns a direction, or null
   * when no flight sweeps up anything. */
  private planHeading(targets: number[], worth: (j: number) => number): [number, number] | null {
    const sim = this.sim;
    // The speed it will fly at, the upgrade included (TOR-T09's fresh read: by speedAt it flew up to 30% further
    // than it planned).
    const speed = sim.speedNow;
    const beam = sim.beamRadius;
    const len = speed * this.skill.horizon;
    const toStep = sim.step < MAX_STEP ? sim.tuning.stepNeed[sim.step - 1] - sim.fill : Infinity;
    const lim = sim.row.half - 1;
    /** What the beam sweeps up flying l metres along (ux, uz) from the saucer: worth and meter points. */
    const sweep = (ux: number, uz: number, l: number): [number, number] => {
      const ex = sim.x + ux * l;
      const ez = sim.z + uz * l;
      let value = 0;
      let points = 0;
      sim.forNear((sim.x + ex) / 2, (sim.z + ez) / 2, l / 2 + beam, (j) => {
        if (!this.seen[j]) return;
        const px = sim.ox[j] - sim.x;
        const pz = sim.oz[j] - sim.z;
        const along = Math.max(0, Math.min(l, px * ux + pz * uz));
        const qx = px - ux * along;
        const qz = pz - uz * along;
        // Under the pull a thing counts if it is near the flight and taken in passing: the rest of its rise against
        // the line inside its reach from the saucer on (so less for one beside or behind the start, and the line runs
        // on past the flight's end, as the saucer flies on).
        const reach = sim.pullReach(j);
        if (qx * qx + qz * qz <= reach * reach && takenInPassing(sim, j, ux, uz, speed)) {
          value += worth(j);
          if (sim.cls(j) <= sim.step) points += sim.tuning.liftPoints[sim.cls(j) - 1];
        }
      });
      return [value, points];
    };
    // Commitment (Graham, "Inertia"; bot-ai, "Oscillation"): fly the flight in hand to its end, choosing again only
    // when the rest of it sweeps up nothing, or a step up changed what is liftable.
    if (!Number.isNaN(this.fx) && this.fStep === sim.step && sim.tick < this.fUntil) {
      const dx = this.fx - sim.x;
      const dz = this.fz - sim.z;
      const d = Math.hypot(dx, dz);
      const reach = (speed / TICKS_PER_SECOND) * this.skill.thinkTicks;
      if (d > reach && sweep(dx / d, dz / d, d)[0] > 0) return [dx / d, dz / d];
    }
    this.fx = NaN;
    // Each candidate: direction, length, and the target it ends on (-1 for none).
    const cands: [number, number, number, number][] = [];
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      cands.push([Math.cos(a), Math.sin(a), len, -1]);
    }
    for (const i of targets) {
      const dx = sim.ox[i] - sim.x;
      const dz = sim.oz[i] - sim.z;
      const d = Math.hypot(dx, dz);
      if (d > 1e-6) cands.push([dx / d, dz / d, d, i]);
    }
    let best: [number, number] | null = null;
    let bestLen = 0;
    let bestScore = 0;
    let swept = false;
    for (const [ux, uz, l, end] of cands) {
      const ex = sim.x + ux * l;
      const ez = sim.z + uz * l;
      let [value, points] = sweep(ux, uz, l);
      // A flight to a target that needs a hold counts the target, and the hold's time in its cost (TOR-T19-Q9). Under
      // the game's pull a flight straight at a target always takes it unless the saucer is already inside its reach,
      // and the whole rest of the rise counted then errs toward a longer hold.
      const hold = end >= 0 && !takenInPassing(sim, end, ux, uz, speed) ? sim.riseTime(end) * (1 - sim.rise[end]) : 0;
      if (hold > 0) {
        value += worth(end);
        if (sim.cls(end) <= sim.step) points += sim.tuning.liftPoints[sim.cls(end) - 1];
      }
      if (value > 0) swept = true;
      if (sim.step < MAX_STEP && points >= toStep) value += this.skill.stepBonus;
      if (this.skill.frontier > 0) value += this.skill.frontier * this.frontierAt(ex, ez);
      const score = value / (l / speed + hold + 0.25);
      if (score > bestScore) { bestScore = score; best = [ux, uz]; bestLen = l; }
    }
    if (swept && best && (this.skill.commit ?? 0) > 0) {
      this.fUntil = sim.tick + Math.round((this.skill.commit ?? 0) * TICKS_PER_SECOND);
      // The flight in hand, its end kept inside the world, where the saucer stops.
      this.fx = Math.max(-lim, Math.min(lim, sim.x + best[0] * bestLen));
      this.fz = Math.max(-lim, Math.min(lim, sim.z + best[1] * bestLen));
      this.fStep = sim.step;
    }
    // Commitment while exploring (Graham, "Inertia"): with nothing in view worth sweeping, keep the heading chosen
    // until something is, or the world's edge stops the saucer.
    if (swept || !best) { this.holdX = 0; this.holdZ = 0; return best; }
    const blocked = Math.abs(sim.x + this.holdX) > lim || Math.abs(sim.z + this.holdZ) > lim;
    if ((this.holdX === 0 && this.holdZ === 0) || blocked) { this.holdX = best[0]; this.holdZ = best[1]; }
    return [this.holdX, this.holdZ];
  }

  /** The seat's screen shape at the sim's view radius now. */
  private seat(): Sight {
    const view = this.sim.view;
    if (!this.sight || this.sight.view !== view) this.sight = new Sight(view);
    return this.sight;
  }

  /** Each map patch whose centre lies within the seat's reach of a point: index and centre. */
  private eachPatch(x: number, z: number, fn: (k: number, cx: number, cz: number) => void): void {
    const h = this.sim.row.half;
    const reach = this.seat().reach;
    const c0 = Math.max(0, Math.floor((x - reach + h) / EXPLORE_CELL));
    const c1 = Math.min(this.exploreN - 1, Math.floor((x + reach + h) / EXPLORE_CELL));
    const r0 = Math.max(0, Math.floor((z - reach + h) / EXPLORE_CELL));
    const r1 = Math.min(this.exploreN - 1, Math.floor((z + reach + h) / EXPLORE_CELL));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) fn(r * this.exploreN + c, -h + (c + 0.5) * EXPLORE_CELL, -h + (r + 0.5) * EXPLORE_CELL);
    }
  }

  /** Unexplored map patches the screen would show with the saucer at a point. */
  private frontierAt(x: number, z: number): number {
    const sight = this.seat();
    let n = 0;
    this.eachPatch(x, z, (k, cx, cz) => { if (!this.explored[k] && sight.has(cx - x, cz - z)) n++; });
    return n;
  }

  /** Execution: flies toward (tx, tz), round the walls in the way (around.ts), with the skill's steering error, held
   * until the next think; or holds still (TOR-T19-Q9) when a thing it can lift rises in the beam and would drop on
   * that heading: it stops until the thing is taken, or a later think's heading would take it. It sees the thing go up. */
  private steer(tx: number, tz: number, aim = -1): void {
    const sim = this.sim;
    this.aim = aim;
    this.hx = this.hz = 0;
    const [wx, wz] = aroundWalls(sim, tx, tz, (i) => this.seen[i] === 1);
    const ang = Math.atan2(wz - sim.z, wx - sim.x) + (this.r() * 2 - 1) * this.skill.noise;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    // Only while the level plays: in 'ready' (after "+15 s, keep going") nothing rises until the next slide, so a thing
    // caught mid-rise when the clock ran out would hold the bot still for ever.
    for (const i of sim.phase === 'playing' ? sim.rising : []) {
      if (!this.seen[i] || sim.cls(i) > sim.step) continue;
      if (Math.hypot(sim.ox[i] - sim.x, sim.oz[i] - sim.z) > sim.pullReach(i)) continue;
      if (!takenInPassing(sim, i, ux, uz, sim.speedNow)) { sim.move(0, 0); return; }
    }
    sim.move(ux, uz);
    this.hx = ux;
    this.hz = uz;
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
