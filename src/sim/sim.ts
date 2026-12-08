// The core loop (rules.md sections 2 to 5; TOR-T04-Q1, Q2): the saucer moves by a direction the input gives, the
// beam lifts what is at or below its size step, lifts fill the meter, the meter steps the size up, the goal wins,
// the clock fails. Fixed step at TICKS_PER_SECOND; no Three.js, no DOM, no clock of its own: the caller feeds it
// time or steps it. Objects are circles on the ground (TOR-T04-Q2), held in plain arrays by index.
// The sim never calls out (sim-patterns): what happened in a tick goes to `events`, which the view drains after.
// Order within a tick: the view radius eases, move, lift (objects by index), step up, win, clock, fail. A lift and the
// last tick of the clock in the same tick win.
import { KINDS } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { place, type Placed } from './place.ts';
import { easeView } from './sight.ts';
import { MAX_STEP, NO_UPGRADES, TICKS_PER_SECOND, TUNING, type Tuning, type Upgrades } from './tuning.ts';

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
  /** The view radius now, metres: it eases to the step's `viewRadius` after a step up (TOR-T10-Q21), one number the
   * camera, the test bot's seat and the arrow all read, so what is in sight is what the screen shows. */
  view: number;
  /** The view radius before the last tick: the camera draws between the two, like the saucer. */
  pview: number;
  /** Meter points toward the next step. */
  fill = 0;
  /** Ticks left on the clock. */
  clockTicks: number;
  /** The level's clock at the start, seconds: the row's clock with the time upgrade (what the screen shows first). */
  readonly clockSeconds: number;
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
  /** The speed upgrade's factor. */
  private readonly speedMul: number;
  /** Real time not yet run, in ms times TICKS_PER_SECOND, so whole ticks come out exact. */
  private acc = 0;
  /** What happened since the reader last drained it; only kept when `record` is on. */
  events: SimEvent[] = [];
  record: boolean;

  constructor(row: LevelRow, opts: { upgrades?: Upgrades; tuning?: Tuning; objects?: Placed[]; record?: boolean } = {}) {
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
    this.speedMul = 1 + up.speed * this.upgrades.speed;
    this.clockTicks = Math.round((row.clock + up.time * this.upgrades.time) * TICKS_PER_SECOND);
    this.clockSeconds = this.clockTicks / TICKS_PER_SECOND;
    this.goal = row.goal.needs.map((need) => ({ kind: KINDS.findIndex((k) => k.id === need.kind), n: need.n, got: 0 }));
    this.stepUp();
    this.view = this.pview = this.tuning.viewRadius[this.step - 1];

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

  /** The speed at a size step before the upgrade, m/s: the pace times the step's view radius (TOR-T09-Q10). The test
   * bot plans by it. */
  speedAt(step: number): number {
    return this.tuning.pace * this.tuning.viewRadius[step - 1];
  }

  /** The speed the next tick moves at, m/s, the upgrade included. */
  get speedNow(): number {
    return this.speedAt(this.step) * this.speedMul;
  }

  get secondsLeft(): number {
    return this.clockTicks / TICKS_PER_SECOND;
  }

  /** Seconds of the clock used so far, the time upgrade's seconds included (TOR-T10-Q19). */
  get secondsUsed(): number {
    return this.clockSeconds - this.secondsLeft;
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
    // Eases on every tick, so a step up on the winning tick still settles under the result card.
    this.pview = this.view;
    this.view = easeView(this.view, this.tuning.viewRadius[this.step - 1]);
    if (this.phase !== 'playing') return;
    this.tick++;
    const t = this.tuning;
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
