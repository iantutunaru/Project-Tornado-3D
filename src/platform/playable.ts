// When the game became playable (criterion 13: within about 3 s): the time after its first frame was drawn, in ms
// since the page started loading. TOR-T01's spike logged it with the frame's timestamp, before the first render, so
// Three's shader compiling (done in that render) was left out; this mark is taken after the render with the clock
// (tickets index Notes, "The frame sender"; TOR-T01-Q11). No DOM here.

export class PlayableMark {
  private done = false;
  private readonly clock: () => number;
  private readonly onPlayable: (ms: number) => void;

  constructor(onPlayable: (ms: number) => void, clock: () => number = () => performance.now()) {
    this.onPlayable = onPlayable;
    this.clock = clock;
  }

  /** Call after each frame's draw with the frame's timestamp; the first call marks the game playable. */
  afterDraw(_frameAt: number): void {
    if (this.done) return;
    this.done = true;
    this.onPlayable(Math.round(this.clock()));
  }

  get marked(): boolean {
    return this.done;
  }
}
