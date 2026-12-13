// The GPU's own time a frame, for the phone rounds (TOR-T32-Q7): WebGL2's timer query (EXT_disjoint_timer_query_webgl2), which
// Safari has behind its "WebGL Timer Queries" feature flag (docs/research/mobile-3d.md, C3; the user switched it on, TOR-T32-Q6).
// A frame rate stops at 60, so it cannot say how much room is left; the GPU's milliseconds can. Each frame's draw is wrapped in a
// query; the answer comes some frames later, so `poll` gives what has come in since the last poll. A disjoint (the GPU's clock
// was disturbed) throws away every query in flight; a lost context's queries are forgotten when it comes back (`restart`).
// Rounds only; nothing shows on screen.

/** What the extension gives, as far as this module uses it (the WebGL2 constants, so a test can stand in for it). */
interface TimerExt {
  TIME_ELAPSED_EXT: number;
  GPU_DISJOINT_EXT: number;
}

/** At most this many queries wait for their answer; past it a frame goes untimed. */
export const MAX_IN_FLIGHT = 8;

export class GpuTimer {
  private readonly gl: WebGL2RenderingContext;
  private ext: TimerExt | null;
  private readonly waiting: WebGLQuery[] = [];
  private open: WebGLQuery | null = null;
  /** How many answers a disjoint threw away. */
  dropped = 0;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.ext = (gl.getExtension('EXT_disjoint_timer_query_webgl2') as TimerExt | null) ?? null;
  }

  /** After a lost context comes back (`webglcontextrestored`): the old queries and extension belong to the lost context
   * and never answer, so they are forgotten, counted as dropped, and the extension is asked for again. Without this the
   * waiting list stays full and no frame is timed again (the read of the diff, chat 13). */
  restart(): void {
    this.dropped += this.waiting.length + (this.open ? 1 : 0);
    this.waiting.length = 0;
    this.open = null;
    this.ext = (this.gl.getExtension('EXT_disjoint_timer_query_webgl2') as TimerExt | null) ?? null;
  }

  /** Whether this browser gives the timer (a round's frames head says so). */
  get available(): boolean { return this.ext !== null; }

  /** Starts timing what is drawn next; nothing when the timer is not there or too many wait. */
  begin(): void {
    if (!this.ext || this.open || this.waiting.length >= MAX_IN_FLIGHT) return;
    const q = this.gl.createQuery();
    if (!q) return;
    this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q);
    this.open = q;
  }

  /** Ends the timing begun by `begin`. */
  end(): void {
    if (!this.ext || !this.open) return;
    this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
    this.waiting.push(this.open);
    this.open = null;
  }

  /** The GPU milliseconds of the frames whose answers have come in, oldest first (answers come in order). */
  poll(): number[] {
    const out: number[] = [];
    if (!this.ext) return out;
    const gl = this.gl;
    while (this.waiting.length) {
      const q = this.waiting[0];
      if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
      if (gl.getParameter(this.ext.GPU_DISJOINT_EXT)) {
        this.dropped += this.waiting.length;
        for (const w of this.waiting) gl.deleteQuery(w);
        this.waiting.length = 0;
        return [];
      }
      out.push(Math.round((gl.getQueryParameter(q, gl.QUERY_RESULT) as number) / 1e4) / 100);
      gl.deleteQuery(q);
      this.waiting.shift();
    }
    return out;
  }
}
