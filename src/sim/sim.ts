// The core loop (rules.md sections 2 to 5; TOR-T04-Q1, Q2): the saucer moves by a direction the input gives, the
// beam pulls what is at or below its size step to its centre and lifts it over a rise time (the pull, TOR-Q25,
// tuning.ts `Pull`), lifts fill the meter, the meter steps the size up, the goal wins, the clock fails. Fixed step at TICKS_PER_SECOND; no Three.js, no DOM, no clock of its own: the caller feeds it
// time or steps it. Objects are circles on the ground (TOR-T04-Q2), held in plain arrays by index; a building the
// saucer cannot lift yet is also a box of walls, turned as it stands, that stops the saucer's disc (TOR-T20-Q5 to Q7).
// The sim never calls out (sim-patterns): what happened in a tick goes to `events`, which the view drains after.
// Order within a tick: the view radius eases, move, the walls (the saucer slides along any it would go into), the beam (things inside it by index: rise, lift or slide; too-big
// ones wobble), things rising outside it (by index: they sink), step up, win, clock,
// fail. A lift and the last tick of the clock in the same tick win. Things in the beam pass through each other
// (TOR-T19-Q5): each moves on its own, in place.
import { KINDS } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { place, type Placed } from './place.ts';
import { easeView } from './sight.ts';
import { MAX_STEP, NO_UPGRADES, TICKS_PER_SECOND, TUNING, boxOf, maxRadius, radiusOf, type Tuning, type Upgrades } from './tuning.ts';

export type Phase = 'ready' | 'playing' | 'won' | 'failed';

export type SimEvent =
  | { t: 'start' }
  | { t: 'lift'; i: number }
  | { t: 'step'; step: number }
  | { t: 'wobble'; i: number }
  /** A thing that sank back out of the beam reached the ground (TOR-T19-Q4). */
  | { t: 'drop'; i: number }
  /** The saucer came up against building i's walls (TOR-T20-Q7): once a contact with each building, not while it
   * slides on. `hit` is for the view (TOR-T23-Q7): the way into the walls, a unit vector on the ground, and how much of the flight goes
   * that way, 0 (along the walls) to 1 (head on). */
  | { t: 'bump'; i: number; hit?: { x: number; z: number; hard: number } }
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
  /** Seconds given after the clock ran out (`keepGoing`). */
  private added = 0;
  readonly goal: GoalState[];
  // Objects, by index (placement order).
  readonly kind: Int32Array;
  readonly ox: Float64Array;
  readonly oz: Float64Array;
  /** Each thing's turn about the vertical axis, radians (place.ts, turn.ts): a building's walls stand so. */
  readonly yaw: Float64Array;
  readonly alive: Uint8Array;
  /** The building whose walls stopped the saucer in the last tick, or -1 (TOR-T20-Q7). */
  blocked = -1;
  /** How far up the beam each thing is, 0 (on the ground) to 1 (taken). */
  readonly rise: Float64Array;
  /** Where each thing was, and how far up, before the last tick: the view draws between the two, as for the saucer. */
  readonly pox: Float64Array;
  readonly poz: Float64Array;
  readonly prise: Float64Array;
  private readonly lastWobble: Int32Array;
  /** The tick each thing was last inside the beam. */
  private readonly inBeam: Int32Array;
  /** Things off the ground, by index. */
  private readonly risingList: number[] = [];
  /** Things changed in the last tick (their previous place and rise are set from it at the next tick's start). */
  private moved: number[] = [];
  private readonly movedTick: Int32Array;
  // A uniform grid of object indices; a thing that slides changes cell (moveTo).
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
    this.yaw = new Float64Array(n);
    this.alive = new Uint8Array(n).fill(1);
    this.rise = new Float64Array(n);
    this.prise = new Float64Array(n);
    this.lastWobble = new Int32Array(n).fill(-1_000_000);
    this.inBeam = new Int32Array(n).fill(-1);
    this.movedTick = new Int32Array(n).fill(-1);
    objs.forEach((o, i) => { this.kind[i] = o.kind; this.ox[i] = o.x; this.oz[i] = o.z; this.yaw[i] = o.yaw ?? 0; });
    this.pox = Float64Array.from(this.ox);
    this.poz = Float64Array.from(this.oz);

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

  /** Footprint radius of object i, metres (its kind's, tuning.ts `kindRadius`). */
  radius(i: number): number {
    return radiusOf(this.tuning, this.kind[i]);
  }

  get beamRadius(): number {
    return this.tuning.beamRadius[this.step - 1];
  }

  /** The saucer's disc radius now, metres: what a building's walls stop (TOR-T20-Q7). */
  get saucerRadius(): number {
    return this.beamRadius * this.tuning.disc;
  }

  /** Whether object i stops the saucer now: a building it cannot lift yet (TOR-T20-Q5, Q6). */
  blocks(i: number): boolean {
    return KINDS[this.kind[i]].building === true && this.cls(i) > this.step;
  }

  /** Seconds object i takes to rise at the size step now (tuning.ts `Pull`; 0: taken at once). */
  riseTime(i: number): number {
    const t = this.tuning;
    if (t.pull.rise <= 0) return 0;
    const q = this.radius(i) / this.beamRadius / t.pull.share;
    return t.pull.rise * Math.min(1, q * q);
  }

  /** How far from the saucer's centre object i's pull starts: the beam's radius plus the edge share of its own. */
  pullReach(i: number): number {
    return this.beamRadius + this.tuning.pull.edge * this.radius(i);
  }

  /** The things off the ground now, by index (the view draws them rising). */
  get rising(): readonly number[] {
    return this.risingList;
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
    return this.clockSeconds + this.added - this.secondsLeft;
  }

  /** "+15 s, keep going" (TOR-T25-Q8): a failed level goes on from where it stood with this much on the clock, which waits
   * for the next move as at the level's start. Once a try is the caller's to keep; false when the level has not failed. */
  keepGoing(seconds: number): boolean {
    if (this.phase !== 'failed' || !(seconds > 0)) return false;
    this.clockTicks = Math.round(seconds * TICKS_PER_SECOND);
    this.added += this.secondsLeft;
    this.dirX = this.dirZ = 0;
    this.phase = 'ready';
    return true;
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
    for (const i of this.moved) { this.pox[i] = this.ox[i]; this.poz[i] = this.oz[i]; this.prise[i] = this.rise[i]; }
    this.moved = [];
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
    this.stopAtWalls(lim);

    // The beam: every live object near it, in index order (TOR-T04-Q2). One the saucer can lift rises while its centre
    // is inside the pull's reach, sliding to the beam's centre; at the top it is lifted (TOR-Q25).
    const beam = this.beamRadius;
    const reach = beam + maxRadius(t);
    const pull = t.pull;
    this.forNear(this.x, this.z, reach, (i) => {
      const dx = this.ox[i] - this.x;
      const dz = this.oz[i] - this.z;
      const d2 = dx * dx + dz * dz;
      const c = this.cls(i);
      if (c <= this.step) {
        const r = beam + pull.edge * this.radius(i);
        if (d2 > r * r) return;
        this.inBeam[i] = this.tick;
        this.raise(i, 1);
        if (this.rise[i] >= 1) this.lift(i);
        else this.slideTo(i, pull.slide * beam);
      } else {
        const touch = beam + this.radius(i);
        if (d2 < touch * touch && this.tick - this.lastWobble[i] >= t.wobbleTicks) {
          this.lastWobble[i] = this.tick;
          this.emit({ t: 'wobble', i });
        }
      }
    });

    // Things rising outside the beam, by index: each sinks `fall` times faster than it rose and stays where it
    // lands (TOR-T19-Q4); there is no point of no return (TOR-T19-Q10).
    if (this.risingList.length) {
      for (const i of [...this.risingList]) {
        if (!this.alive[i] || this.inBeam[i] === this.tick) continue;
        this.raise(i, -pull.fall);
        if (this.rise[i] <= 0) this.emit({ t: 'drop', i });
      }
    }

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

  /** The walls (TOR-T20-Q7): each building the saucer cannot lift yet stops its disc. Where the move took the disc
   * further into a building's walls than it was before the move, it goes back out along the walls' normal, so the
   * rest of the move slides along them. A disc already into the walls (grown by a step up beside a building) is
   * never pushed out: only kept from going further in (the ticket's goal: a wall never pushes the saucer). */
  private stopAtWalls(lim: number): void {
    const R = this.saucerRadius;
    const near: number[] = [];
    const allow: number[] = [];
    this.forNear(this.x, this.z, R + maxRadius(this.tuning) + 1, (i) => {
      if (!this.blocks(i)) return;
      near.push(i);
      allow.push(Math.max(0, this.into(i, this.px, this.pz, R)));
    });
    const was = this.stops;
    this.stops = [];
    this.blocked = -1;
    // Several passes, for a corner between two buildings: each wall's way out can lead into the other's.
    let moved = near.length > 0;
    for (let pass = 0; pass < 12 && moved; pass++) {
      moved = false;
      for (let k = 0; k < near.length; k++) {
        const pen = this.into(near[k], this.x, this.z, R) - allow[k];
        if (pen <= 1e-9) continue;
        this.x += this.nx * pen;
        this.z += this.nz * pen;
        this.blocked = near[k];
        if (!this.stops.includes(near[k])) this.stops.push(near[k]);
        moved = true;
      }
      // The world's edge is one more wall: a way out that leads past it is no way out.
      const x = Math.max(-lim, Math.min(lim, this.x));
      const z = Math.max(-lim, Math.min(lim, this.z));
      if (x !== this.x || z !== this.z) { this.x = x; this.z = z; moved = true; }
    }
    // The passes found no place clear of every wall (a gap narrower than the disc, or a wall too near the world's edge): the saucer stays where it was,
    // which was clear. What was left over would be let in as the next tick's `allow`, and the disc would creep through.
    if (moved && near.some((i, k) => this.into(i, this.x, this.z, R) - allow[k] > 1e-9)) {
      this.x = this.px;
      this.z = this.pz;
    }
    for (const i of this.stops) {
      if (was.includes(i) || !this.record) continue;
      this.into(i, this.x, this.z, R); // the way out, read where it stopped
      const hit = { x: -this.nx, z: -this.nz, hard: Math.max(0, -(this.dirX * this.nx + this.dirZ * this.nz)) };
      this.emit({ t: 'bump', i, hit });
    }
  }

  /** The buildings whose walls stopped the saucer on the last tick. */
  private stops: number[] = [];

  /** The way out of the last walls `into` measured, a unit vector on the ground. */
  private nx = 0;
  private nz = 0;

  /** How far a disc of radius R at (x, z) reaches into building i's walls, metres (below 0: clear by that much); the
   * way out goes to (nx, nz). */
  private into(i: number, x: number, z: number, R: number): number {
    const [hx, hz, ahead] = boxOf(this.tuning, this.kind[i]);
    const c = Math.cos(this.yaw[i]);
    const s = Math.sin(this.yaw[i]);
    const dx = x - this.ox[i];
    const dz = z - this.oz[i];
    // In the building's own axes, from its walls' middle: three's turn puts its (u, v) at (u cos + v sin, -u sin + v cos) (turn.ts).
    const u = dx * c - dz * s;
    const v = dx * s + dz * c - ahead;
    const qu = Math.max(-hx, Math.min(hx, u));
    const qv = Math.max(-hz, Math.min(hz, v));
    let pen: number;
    let nu: number;
    let nv: number;
    if (qu === u && qv === v) {
      // The centre inside the walls: out through the nearest side.
      const eu = hx - Math.abs(u);
      const ev = hz - Math.abs(v);
      if (eu < ev) { pen = R + eu; nu = u >= 0 ? 1 : -1; nv = 0; } else { pen = R + ev; nu = 0; nv = v >= 0 ? 1 : -1; }
    } else {
      const d = Math.hypot(u - qu, v - qv);
      pen = R - d;
      nu = (u - qu) / d;
      nv = (v - qv) / d;
    }
    this.nx = nu * c + nv * s;
    this.nz = -nu * s + nv * c;
    return pen;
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

  /** Moves object i's rise by `rate` times its rise speed for one tick (a rise time of 0 or under a tick: at once),
   * keeping the rising list. */
  private raise(i: number, rate: number): void {
    const ticks = this.riseTime(i) * TICKS_PER_SECOND;
    const was = this.rise[i];
    const now = ticks <= 1 ? (rate > 0 ? 1 : 0) : Math.min(1, Math.max(0, was + rate / ticks));
    if (now === was) return;
    this.touch(i);
    this.rise[i] = now;
    if (was === 0) {
      let k = this.risingList.length;
      while (k > 0 && this.risingList[k - 1] > i) k--;
      this.risingList.splice(k, 0, i);
    } else if (now === 0) {
      this.risingList.splice(this.risingList.indexOf(i), 1);
    }
  }

  /** Slides object i toward the saucer's centre by up to `speed` metres a second for one tick. */
  private slideTo(i: number, speed: number): void {
    const dx = this.x - this.ox[i];
    const dz = this.z - this.oz[i];
    const d = Math.hypot(dx, dz);
    if (d < 1e-9 || speed <= 0) return;
    const k = Math.min(1, speed / TICKS_PER_SECOND / d);
    this.moveTo(i, this.ox[i] + dx * k, this.oz[i] + dz * k);
  }

  /** Puts object i at a new place, keeping the grid. */
  private moveTo(i: number, x: number, z: number): void {
    this.touch(i);
    const from = this.cellOf(this.ox[i], this.oz[i]);
    const to = this.cellOf(x, z);
    this.ox[i] = x;
    this.oz[i] = z;
    if (from !== to) {
      const cell = this.cells[from];
      cell.splice(cell.indexOf(i), 1);
      this.cells[to].push(i);
    }
  }

  /** Marks object i changed in this tick, so its previous place and rise are set from it at the next tick's start. */
  private touch(i: number): void {
    if (this.movedTick[i] === this.tick) return;
    this.movedTick[i] = this.tick;
    this.moved.push(i);
  }

  private lift(i: number): void {
    if (this.rise[i] > 0) {
      const k = this.risingList.indexOf(i);
      if (k >= 0) this.risingList.splice(k, 1);
    }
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
