// The game's one AudioContext and, until the sound pass, a placeholder blip on each lift, made in code with no sound
// file (TOR-T04-Q14), so the phone round can check mute when hidden (criterion 12). iOS starts and resumes a context
// only inside a user gesture: the first touchend or mouseup unlocks it, and the pause's tap resumes it.

/** Blips closer together than this are one blip: a sweep can lift many things in a frame. */
const MIN_GAP_S = 0.05;

export interface SoundState {
  /** The context's state ('none' before the first gesture), whether the game is paused, blips played. */
  context: string;
  paused: boolean;
  blips: number;
}

export class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private paused = false;
  private blips = 0;
  private lastAt = -1;

  /** Told each time the context's state changes ('running', 'suspended'), so a round's log shows the mute. */
  onState: ((state: string) => void) | null = null;

  constructor() {
    const unlock = () => this.unlock();
    window.addEventListener('touchend', unlock, { capture: true, passive: true });
    window.addEventListener('mouseup', unlock, { capture: true, passive: true });
  }

  /** Inside a gesture: make the context, or resume it, unless the game is paused. */
  unlock(): void {
    if (this.paused) return;
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.25;
      this.master.connect(this.ctx.destination);
      const ctx = this.ctx;
      ctx.onstatechange = () => this.onState?.(ctx.state);
      this.onState?.(ctx.state);
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
  }

  /** Paused: the context is suspended, so nothing sounds. Resumed (inside the pause's tap): it runs again. */
  setPaused(on: boolean): void {
    this.paused = on;
    if (!this.ctx) return;
    if (on) void this.ctx.suspend().catch(() => undefined);
    else void this.ctx.resume().catch(() => undefined);
  }

  /** A short blip for a lift; higher for a smaller thing (size class 1 to 5). */
  lift(cls: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.paused || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (t - this.lastAt < MIN_GAP_S) return;
    this.lastAt = t;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880 / Math.max(1, cls) ** 0.5, t);
    osc.frequency.exponentialRampToValueAtTime(1320 / Math.max(1, cls) ** 0.5, t + 0.06);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(1, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(env).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.1);
    this.blips++;
  }

  state(): SoundState {
    return { context: this.ctx?.state ?? 'none', paused: this.paused, blips: this.blips };
  }
}
