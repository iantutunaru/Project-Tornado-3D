// The core loop (rules.md sections 2 to 5; TOR-T04-Q1, Q2): the saucer moves by a direction the input gives, the
// beam lifts what is at or below its size step, lifts fill the meter, the meter steps the size up, the goal wins,
// the clock fails. Fixed step at TICKS_PER_SECOND; no Three.js, no DOM, no clock of its own: the caller feeds it
// time or steps it. Objects are circles on the ground (TOR-T04-Q2), held in plain arrays by index.
// The sim never calls out (sim-patterns): what happened in a tick goes to `events`, which the view drains after.
// Order within a tick: momentum (the `momentum` speed variant only), move, lift (objects by index), step up, win,
// clock, fail. A lift and the last tick of the clock in the same tick win.
// The speed variants (TOR-T09): `speedAt` picks the step's speed by the variant's name, a lookup like the speed table
// it replaces; momentum's state (the bonus share and a ring of the last headings, one per tick) is plain fields here.
import { KINDS } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { place, type Placed } from './place.ts';
import { MAX_STEP, NO_UPGRADES, TICKS_PER_SECOND, TUNING, type SpeedFeel, type Tuning, type Upgrades } from './tuning.ts';

export type Phase = 'ready' | 'playing' | 'won' | 'failed';

export type SimEvent =
  | { t: 'start' }
  | { t: 'lift'; i: number }
  | { t: 'step'; step: number }
  | { t: 'wobble'; i: number }
  | { t: 'won'; secondsLeft: number }
  | { t: 'failed' };

export interface GoalState {
  kind: number;
  n: number;
  got: number;
}

const CELL = 4;

export class Sim {
  readonly tuning: Tuning;
  readonly row: LevelRow;
  readonly upgrades: Upgrades;
  phase: Phase = 'ready';
  tick = 0;
  x = 0;
  z = 0;
  /** Where the saucer was before the last tick: the view draws between the two (TOR-T07-Q10). */
  px = 0;
  pz = 0;
  step: number;
  /** Meter points toward the next step. */
  fill = 0;
  /** Ticks left on the clock. */
  clockTicks: number;
  readonly goal: GoalState[];
  // Objects, by index (placement order).
  readonly kind: Int32Array;
  readonly ox: Float64Array;
  readonly oz: Float64Array;
  readonly alive: Uint8Array;
  private readonly lastWobble: Int32Array;
  // A uniform grid of object indices, built once (objects never move until lifted).
  private readonly gridN: number;
  private readonly cells: number[][];
  private dirX = 0;
  private dirZ = 0;
  /** The upgrade's speed factor times the link's `k` (TOR-T09-Q1). */
  private readonly speedMul: number;
  /** The speed variant (TOR-T09). */
  readonly feel: SpeedFeel;
  /** `momentum`: the bonus built so far, 0 to 1 of `tuning.feel.momentumTop`. */
  momentum = 0;
  // `momentum`: the headings of the last `momentumTurnTicks` ticks, a ring; `headAt` is the next slot to write.
  private readonly headX: Float64Array;
  private readonly headZ: Float64Array;
  private headAt = 0;
  private headN = 0;
  /** Real time not yet run, in ms times TICKS_PER_SECOND, so whole ticks come out exact. */
  private acc = 0;
  /** What happened since the reader last drained it; only kept when `record` is on. */
  events: SimEvent[] = [];
  record: boolean;

  constructor(row: LevelRow, opts: {
    upgrades?: Upgrades; tuning?: Tuning; objects?: Placed[]; record?: boolean;
    /** The speed variant (default `today`) and a factor on its speed (default 1), TOR-T09. */
    speed?: SpeedFeel; speedK?: number;
  } = {}) {
    this.row = row;
    this.tuning = opts.tuning ?? TUNING;
    this.upgrades = opts.upgrades ?? NO_UPGRADES;
    this.record = opts.record ?? false;
    const objs = opts.objects ?? place(row, this.tuning);
    const n = objs.length;
    this.kind = new Int32Array(n);
    this.ox = new Float64Array(n);
    this.oz = new Float64Array(n);
    this.alive = new Uint8Array(n).fill(1);
    this.lastWobble = new Int32Array(n).fill(-1_000_000);
    objs.forEach((o, i) => { this.kind[i] = o.kind; this.ox[i] = o.x; this.oz[i] = o.z; });

    this.step = Math.min(MAX_STEP, Math.max(1, row.startStep));
    const up = this.tuning.upgrade;
    if (this.step < MAX_STEP) this.fill = Math.floor(this.tuning.stepNeed[this.step - 1] * up.startFill * this.upgrades.startSize);
    this.speedMul = (1 + up.speed * this.upgrades.speed) * (opts.speedK ?? 1);
    this.feel = opts.speed ?? 'today';
    this.headX = new Float64Array(this.tuning.feel.momentumTurnTicks);
    this.headZ = new Float64Array(this.tuning.feel.momentumTurnTicks);
    this.clockTicks = Math.round((row.clock + up.time * this.upgrades.time) * TICKS_PER_SECOND);
    this.goal = row.goal.needs.map((need) => ({ kind: KINDS.findIndex((k) => k.id === need.kind), n: need.n, got: 0 }));
    this.stepUp();

    this.gridN = Math.ceil((row.half * 2) / CELL) + 1;
    this.cells = Array.from({ length: this.gridN * this.gridN }, () => []);
    for (let i = 0; i < n; i++) this.cells[this.cellOf(this.ox[i], this.oz[i])].push(i);
  }

  /** Size class of object i. */
  cls(i: number): number {
    return KINDS[this.kind[i]].cls;
  }

  get beamRadius(): number {
    return this.tuning.beamRadius[this.step - 1];
  }

  /** The meter's share toward the next step, 0 to 1 (1 at the top step). */
  get meter(): number {
    return this.step >= MAX_STEP ? 1 : this.fill / this.tuning.stepNeed[this.step - 1];
  }

  /** The variant's speed at a size step, m/s, before upgrades, `k` and momentum's bonus (the test bot plans by it). */
  baseSpeed(step: number): number {
    const t = this.tuning;
    const i = step - 1;
    switch (this.feel) {
      case 'flat': return t.speed[i] * t.feel.flatMul;
      case 'screen': return (t.speed[0] / t.viewRadius[0]) * t.viewRadius[i];
      default: return t.speed[i];
    }
  }

  /** The speed the next tick moves at, m/s: the variant's, upgrades, `k` and momentum's bonus included. */
  get speedNow(): number {
    return this.baseSpeed(this.step) * this.speedMul * (1 + this.tuning.feel.momentumTop * this.momentum);
  }

  get secondsLeft(): number {
    return this.clockTicks / TICKS_PER_SECOND;
  }

  /** The input: a direction on the ground (any length; zero stops). The first move starts the clock. */
  move(dx: number, dz: number): void {
    const len = Math.hypot(dx, dz);
    if (len < 1e-6) { this.dirX = 0; this.dirZ = 0; return; }
    this.dirX = dx / len;
    this.dirZ = dz / len;
    if (this.phase === 'ready') {
      this.phase = 'playing';
      this.emit({ t: 'start' });
    }
  }

  /** Runs the whole ticks that `ms` of real time holds (the view's frame loop). Returns the ticks run. */
  advance(ms: number): number {
    const n = this.advanceTicks(ms);
    for (let k = 0; k < n; k++) this.update();
    return n;
  }

  /** How many whole ticks `ms` of real time holds, taken from the time owed; the caller runs them (a test bot
   * thinks before each). At most 10: a long stall (a hidden tab) drops time instead of catching up in a burst. */
  advanceTicks(ms: number): number {
    this.acc += ms * TICKS_PER_SECOND;
    let n = 0;
    while (this.acc >= 1000 && n < 10) { this.acc -= 1000; n++; }
    if (n === 10) this.acc = 0;
    return n;
  }

  /** The share of a tick owed and not yet run, 0 to 1: how far the view may draw past the last tick toward the next. */
  get owed(): number {
    return this.acc / 1000;
  }

  /** One tick. */
  update(): void {
    this.px = this.x;
    this.pz = this.z;
    if (this.phase !== 'playing') return;
    this.tick++;
    const t = this.tuning;
    if (this.feel === 'momentum') this.buildMomentum();
    const v = this.speedNow / TICKS_PER_SECOND;
    const lim = this.row.half - 1;
    this.x = Math.max(-lim, Math.min(lim, this.x + this.dirX * v));
    this.z = Math.max(-lim, Math.min(lim, this.z + this.dirZ * v));

    // Lift: every live object whose centre is under the beam, in index order (TOR-T04-Q2).
    const beam = this.beamRadius;
    const reach = beam + t.objRadius[MAX_STEP - 1];
    this.forNear(this.x, this.z, reach, (i) => {
      const dx = this.ox[i] - this.x;
      const dz = this.oz[i] - this.z;
      const d2 = dx * dx + dz * dz;
      const c = this.cls(i);
      if (c <= this.step) {
        if (d2 <= beam * beam) this.lift(i);
      } else {
        const touch = beam + t.objRadius[c - 1];
        if (d2 < touch * touch && this.tick - this.lastWobble[i] >= t.wobbleTicks) {
          this.lastWobble[i] = this.tick;
          this.emit({ t: 'wobble', i });
        }
      }
    });

    if (this.goal.every((g) => g.got >= g.n)) {
      this.phase = 'won';
      this.emit({ t: 'won', secondsLeft: this.secondsLeft });
      return;
    }
    this.clockTicks--;
    if (this.clockTicks <= 0) {
      this.clockTicks = 0;
      this.phase = 'failed';
      this.emit({ t: 'failed' });
    }
  }

  /** `momentum` (TOR-T09-Q3, Q4): no direction resets the bonus; otherwise it grows by one ramp tick, capped at the
   * cosine of the turn since the heading `momentumTurnTicks` ago (the oldest in the ring while it fills). */
  private buildMomentum(): void {
    const f = this.tuning.feel;
    if (this.dirX === 0 && this.dirZ === 0) { this.momentum = 0; this.headN = 0; this.headAt = 0; return; }
    const n = f.momentumTurnTicks;
    let keep = 1;
    if (this.headN > 0) {
      const o = this.headN < n ? 0 : this.headAt;
      keep = Math.max(0, this.dirX * this.headX[o] + this.dirZ * this.headZ[o]);
    }
    this.headX[this.headAt] = this.dirX;
    this.headZ[this.headAt] = this.dirZ;
    this.headAt = (this.headAt + 1) % n;
    if (this.headN < n) this.headN++;
    this.momentum = Math.min(1, keep, this.momentum + 1 / f.momentumRampTicks);
  }

  /** Object indices in the grid cells a circle overlaps, each live one once, in index order. */
  forNear(x: number, z: number, radius: number, fn: (i: number) => void): void {
    const found: number[] = [];
    const h = this.row.half;
    const c0 = Math.max(0, Math.floor((x - radius + h) / CELL));
    const c1 = Math.min(this.gridN - 1, Math.floor((x + radius + h) / CELL));
    const r0 = Math.max(0, Math.floor((z - radius + h) / CELL));
    const r1 = Math.min(this.gridN - 1, Math.floor((z + radius + h) / CELL));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        for (const i of this.cells[r * this.gridN + c]) if (this.alive[i]) found.push(i);
      }
    }
    found.sort((a, b) => a - b);
    for (const i of found) fn(i);
  }

  private lift(i: number): void {
    this.alive[i] = 0;
    this.emit({ t: 'lift', i });
    for (const g of this.goal) if (g.kind === this.kind[i]) g.got++;
    if (this.step < MAX_STEP) {
      this.fill += this.tuning.liftPoints[this.cls(i) - 1];
      this.stepUp();
    }
  }

  private stepUp(): void {
    while (this.step < MAX_STEP && this.fill >= this.tuning.stepNeed[this.step - 1]) {
      this.fill -= this.tuning.stepNeed[this.step - 1];
      this.step++;
      this.emit({ t: 'step', step: this.step });
    }
    if (this.step >= MAX_STEP) this.fill = 0;
  }

  private cellOf(x: number, z: number): number {
    const h = this.row.half;
    const c = Math.min(this.gridN - 1, Math.max(0, Math.floor((x + h) / CELL)));
    const r = Math.min(this.gridN - 1, Math.max(0, Math.floor((z + h) / CELL)));
    return r * this.gridN + c;
  }

  private emit(e: SimEvent): void {
    if (this.record) this.events.push(e);
  }
}
