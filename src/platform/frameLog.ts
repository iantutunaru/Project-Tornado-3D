// Every frame of a guided round, for TOR-T07's measuring (TOR-T07-Q6): the frame's timestamp as received, its gap,
// the game's own work, the ticks the sim ran and the time still owed, and the pointer events since the frame before.
// The lines go to the PC as a frames file (browser-game-kit contract.md, "Round files"), read by
// `tools/jitter_read.ts` and the kit's `frame_read.py`. Nothing shows on screen. No DOM here except the sender.

/** One frame. Times in ms; `down` and `up` are ms from the last pointer down and up to this frame's timestamp. */
export interface FrameLine {
  /** requestAnimationFrame's timestamp, as received (WebKit floors it to whole ms, research A1). */
  at: number;
  /** ms since the frame before. */
  gap: number;
  /** ms from the timestamp to the start of the game's own work (other callbacks, event tasks before it). */
  lag: number;
  /** ms of the game's own work this frame (sim, view, render). */
  step: number;
  /** Ticks the sim ran, and the share of a tick still owed after them (0 to 1). */
  ticks: number;
  owed: number;
  /** Pointer down, move and up events since the frame before. */
  pd: number;
  pm: number;
  pu: number;
  /** ms since the last pointer down and up (left out before the first). */
  down?: number;
  up?: number;
  /** What else happened: `lift`, `resize`, `send` (this frame sent the file), comma separated. */
  ev: string;
  scene: string;
  /** The GPU's ms of the earlier frames whose timer answers came in by this one (gpuTimer.ts, TOR-T32-Q7); left out when none. */
  gpu?: number[];
}

/** A window of frames for `frame_read.py` (`n`, `ms`, `long`, `slow`, `step`) with the tick counts. */
export interface WindowLine {
  w: true;
  n: number;
  ms: number;
  long: number;
  slow: number;
  step: number;
  /** Frames that ran 0, 2, and 0 beside a 2 (zeroTwo). */
  t0: number;
  t2: number;
  z2: number;
  scene: string;
}

export const WINDOW_FRAMES = 600;
/** A gap this long counts as a long frame in the window lines (two refreshes at 60 Hz), as the kit's readers count;
 * `tools/jitter_read.ts` counts its own long frames from 25 ms (READ_LONG_MS). */
export const LONG_MS = 34;
/** A step this long counts as slow (the kit's default). */
export const SLOW_MS = 10;
/** A gap this long means the game stopped drawing (paused, hidden): the frame after starts afresh. */
export const STOP_MS = 500;
/** At most this many lines wait for a send that has not arrived (about 2 min at 60 a second, under 1 MB, below the
 * receiver's 2 MB a request): past it the oldest are dropped, and the reader shows them as a hole. */
export const MAX_PENDING = 8000;

/**
 * Frames that ran 0 ticks next to a frame that ran 2 (either side): a stall then a jump in a view that draws the
 * latest tick (research A2). The counter of `docs/research/tick_pattern.ts`, made the game's.
 */
export function zeroTwo(ticks: readonly number[]): number {
  let n = 0;
  for (let k = 0; k < ticks.length; k++) {
    if (ticks[k] === 0 && (ticks[k - 1] === 2 || ticks[k + 1] === 2)) n++;
  }
  return n;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const r3 = (x: number) => Math.round(x * 1000) / 1000;

export class FrameLog {
  private readonly scene: () => string;
  private lines: (FrameLine | WindowLine)[] = [];
  private last = NaN;
  private lastDown = NaN;
  private lastUp = NaN;
  private pd = 0;
  private pm = 0;
  private pu = 0;
  private evs: string[] = [];
  private win: FrameLine[] = [];
  /** GPU answers that came in on a frame that only started the count: the next line carries them. */
  private gpuCarry: number[] = [];

  constructor(scene: () => string) {
    this.scene = scene;
  }

  /** A pointer event, with its own `timeStamp` (same clock as the frame's timestamp). */
  pointer(type: 'down' | 'move' | 'up', at: number): void {
    if (type === 'down') { this.pd++; this.lastDown = at; }
    else if (type === 'move') this.pm++;
    else { this.pu++; this.lastUp = at; }
  }

  /** Something that happened this frame (`lift`, `resize`, `send`); one of each kind a frame. */
  note(ev: string): void {
    if (!this.evs.includes(ev)) this.evs.push(ev);
  }

  /**
   * Call once a frame: the frame's timestamp, `performance.now()` when the game's work started and ended, the ticks
   * run and the share of a tick owed after them, and the GPU timer's answers that came in (none without the timer). The first frame, and the first after a stop, only start the count.
   */
  frame(at: number, start: number, end: number, ticks: number, owed: number, gpu: readonly number[] = []): void {
    const gap = at - this.last;
    const fresh = Number.isNaN(this.last) || gap > STOP_MS;
    this.last = at;
    if (fresh) {
      this.windowLine();
      this.clearFrame();
      this.gpuCarry.push(...gpu);
      return;
    }
    const line: FrameLine = {
      at: r3(at), gap: r3(gap), lag: r3(start - at), step: r3(end - start), ticks, owed: r3(owed),
      pd: this.pd, pm: this.pm, pu: this.pu, ev: this.evs.join(','), scene: this.scene(),
    };
    if (!Number.isNaN(this.lastDown)) line.down = r1(at - this.lastDown);
    if (!Number.isNaN(this.lastUp)) line.up = r1(at - this.lastUp);
    if (this.gpuCarry.length || gpu.length) line.gpu = [...this.gpuCarry, ...gpu];
    this.gpuCarry = [];
    this.lines.push(line);
    this.win.push(line);
    this.clearFrame();
    if (this.win.length >= WINDOW_FRAMES) this.windowLine();
  }

  /** The lines so far, emptied (the sender takes them); `all` also closes the window in hand. */
  take(all = false): (FrameLine | WindowLine)[] {
    if (all) this.windowLine();
    const out = this.lines;
    this.lines = [];
    return out;
  }

  /** Lines a send did not deliver, put back in front of the lines since (the next send carries them); at most
   * MAX_PENDING in all, the newest kept. */
  putBack(lines: (FrameLine | WindowLine)[]): void {
    this.lines = lines.concat(this.lines);
    if (this.lines.length > MAX_PENDING) this.lines = this.lines.slice(this.lines.length - MAX_PENDING);
  }

  private clearFrame(): void {
    this.pd = this.pm = this.pu = 0;
    this.evs = [];
  }

  private windowLine(): void {
    const f = this.win;
    if (f.length === 0) return;
    const ticks = f.map((l) => l.ticks);
    this.lines.push({
      w: true, n: f.length, ms: r1(f.reduce((a, l) => a + l.gap, 0)),
      long: f.filter((l) => l.gap > LONG_MS).length, slow: f.filter((l) => l.step >= SLOW_MS).length,
      step: r1(f.reduce((a, l) => a + l.step, 0)),
      t0: ticks.filter((t) => t === 0).length, t2: ticks.filter((t) => t === 2).length, z2: zeroTwo(ticks),
      scene: f[f.length - 1].scene,
    });
    this.win = [];
  }
}

/** The smallest step `performance.now()` takes on this page, ms (1 when WebKit floors it to whole ms). */
export function clockStep(samples = 20000): number {
  let best = Infinity;
  let prev = performance.now();
  for (let k = 0; k < samples; k++) {
    const t = performance.now();
    if (t > prev) { best = Math.min(best, t - prev); prev = t; }
  }
  return Number.isFinite(best) ? r3(best) : 0;
}

/** Sends a frames body to the PC's receiver; false when it did not arrive. */
export async function sendFrames(body: object, keepalive = false): Promise<boolean> {
  const text = JSON.stringify({ kind: 'frames', ...body });
  try {
    const r = await fetch('/__report', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: text, keepalive: keepalive && text.length < 60_000,
      // A send with no answer in 15 s is dropped (and put back by the caller): a held one keeps the browser's few connections to
      // the PC, and the next page could not load (TOR-T32 round 1's second check).
      signal: AbortSignal.timeout(15_000),
    });
    return r.ok;
  } catch {
    return false;
  }
}
