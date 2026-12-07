// The frame rate in a guided round (TOR-T04 Done when 4): frames drawn per whole second, logged as one `fps` event per
// 10 s window, so the PC gets them with the round's event log (docs/sessions/events/) and the kit's `fps_read.py`
// reads them against the bar (an average of at least 58 over 30 s, no second under 50). Nothing shows on screen.
// From Sushi Parade's `platform/frameRate.ts`, with the two fixes TOR-T01's fresh read asked for (tickets index
// Notes): seconds are counted by the frames' own timestamps (requestAnimationFrame's, which keep to the display's
// beat) on a fixed grid from the first frame, and that first frame only starts the count, so a window holds one
// frame per interval drawn in it (the old count put 61 frames in a steady run's first second). No DOM here.

/** One window of frames, cut when it is full or when the game stops drawing (a pause, a hidden page). */
export interface FpsWindow {
  /** Frames in each whole second of the window. */
  s: number[];
  /** Frames over the whole seconds' length, per second. */
  avg: number;
  /** Frames that took longer than 34 ms (two frames at 60 Hz), and the longest gap, in ms. */
  long34: number;
  maxGap: number;
  /** Which screen drew: 'level', 'home'. */
  scene: string;
  /** The whole seconds' length, ms. */
  ms: number;
  /** The game's own work per frame (sim, view, render): average and longest, ms. */
  stepAvg: number;
  stepMax: number;
}

export const WINDOW_S = 10;
/** A gap this long means the game stopped drawing (paused, hidden); the window is cut there. */
export const STOP_MS = 500;
/** A frame this close past a second's edge still counts in that second: timestamps jitter by a fraction of a ms. */
const EDGE_MS = 1;

export class FrameRate {
  private readonly log: (w: FpsWindow) => void;
  private readonly scene: () => string;
  /** The window's start on the grid, the last frame's timestamp; NaN before the first frame. */
  private origin = NaN;
  private last = NaN;
  private counts: number[] = [];
  private frames = 0;
  private long34 = 0;
  private maxGap = 0;
  private stepSum = 0;
  private stepMax = 0;

  constructor(log: (w: FpsWindow) => void, scene: () => string) {
    this.log = log;
    this.scene = scene;
  }

  /**
   * Call once a frame with the frame's timestamp (requestAnimationFrame's argument) and how long the game's own work
   * took that frame (ms).
   */
  frame(at: number, stepMs = 0): void {
    if (Number.isNaN(this.origin)) {
      this.origin = this.last = at; // the first frame starts the count and is not one of its frames
      return;
    }
    const gap = at - this.last;
    if (gap > STOP_MS) {
      this.flush();
      this.origin = this.last = at;
      return;
    }
    let sec = Math.floor((at - this.origin - EDGE_MS) / 1000);
    if (sec >= WINDOW_S) {
      this.emit(WINDOW_S);
      this.origin += WINDOW_S * 1000;
      sec -= WINDOW_S;
    }
    this.last = at;
    this.counts[sec] = (this.counts[sec] ?? 0) + 1;
    this.frames++;
    if (gap > 34) this.long34++;
    this.maxGap = Math.max(this.maxGap, gap);
    this.stepSum += stepMs;
    this.stepMax = Math.max(this.stepMax, stepMs);
  }

  /** Log the window so far (its whole seconds only) and wait for a new first frame (a pause, a hidden page). */
  flush(): void {
    if (!Number.isNaN(this.origin)) this.emit(Math.floor((this.last - this.origin + EDGE_MS) / 1000));
    this.origin = this.last = NaN;
  }

  private emit(whole: number): void {
    if (whole >= 1) {
      const s = Array.from({ length: whole }, (_, k) => this.counts[k] ?? 0);
      const n = s.reduce((a, b) => a + b, 0);
      this.log({
        s,
        avg: Math.round((n / whole) * 100) / 100,
        long34: this.long34,
        maxGap: Math.round(this.maxGap * 10) / 10,
        scene: this.scene(),
        ms: whole * 1000,
        stepAvg: Math.round((this.stepSum / Math.max(1, this.frames)) * 100) / 100,
        stepMax: Math.round(this.stepMax * 10) / 10,
      });
    }
    this.counts = [];
    this.frames = 0;
    this.long34 = 0;
    this.maxGap = 0;
    this.stepSum = 0;
    this.stepMax = 0;
  }
}
