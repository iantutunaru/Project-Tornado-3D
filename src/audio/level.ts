// A level's sounds and buzzes (TOR-T26-Q4 to Q6, Q14 to Q17): reads the sim once a frame, its events and what has no event (a
// goal's kind finished, the last seconds, something rising in the beam), and plays the cues. No Web Audio: it speaks to
// a SoundOut, the game's player (sound.ts) or a test's.
import { KINDS } from '../sim/kinds.ts';
import type { Sim, SimEvent } from '../sim/sim.ts';
import { LiftRun, farmerCry, liftCue, liftRate, type Cue } from './cues.ts';
import type { Buzz } from './haptics.ts';

export interface Playing {
  stop(): void;
}

export interface SoundOut {
  /** Plays a cue now, or `after` seconds from now; null when nothing sounds. */
  play(cue: Cue, opts?: { rate?: number; after?: number }): Playing | null;
  /** A cue with the music dipped under it, the win's and the fail's. */
  jingle(cue: Cue, after: number): void;
  /** The level's end gives way to the next level: its jingle fades out, the music comes back up. */
  cutEnding(): void;
  /** The beam's hum, on while something rises. */
  hum(on: boolean): void;
  /** The last seconds: the music faster and higher. */
  rush(on: boolean): void;
}

/** How long after the level's end its jingle starts, seconds, as the listening page played them. */
const WIN_AFTER = 0.15;
const FAIL_AFTER = 0.05;

export class LevelSounds {
  private readonly out: SoundOut;
  private readonly buzz: (b: Buzz) => void;
  /** The clock is in its last seconds from this many down: the dial's own number (src/ui/order.ts). */
  private readonly lowSeconds: number;
  private readonly run = new LiftRun();
  private lift: Playing | null = null;
  /** The lift sounding now already has a farmer's cry. */
  private cried = false;
  private cries = 0;
  private done: boolean[] = [];
  private second = -1;

  constructor(out: SoundOut, buzz: (b: Buzz) => void, lowSeconds: number) {
    this.out = out;
    this.buzz = buzz;
    this.lowSeconds = lowSeconds;
  }

  /** A level starts, or one is put away for home: nothing of the last one goes on. */
  start(): void {
    this.run.reset();
    this.lift = null;
    this.done = [];
    this.second = -1;
    this.out.cutEnding();
    this.out.hum(false);
    this.out.rush(false);
  }

  /** Once a frame, after the sim's ticks and before its events are cleared. */
  frame(sim: Sim, events: readonly SimEvent[]): void {
    const s = Math.ceil(sim.secondsLeft);
    const last = sim.phase === 'playing' && s <= this.lowSeconds && s > 0;
    this.lifts(sim, events, last);
    for (const e of events) {
      if (e.t === 'wobble' || e.t === 'drop' || e.t === 'bump') this.out.play(e.t);
      else if (e.t === 'step') { this.out.play('step'); this.buzz('step'); }
      else if (e.t === 'won') { this.out.jingle('win', WIN_AFTER); this.buzz('win'); }
      else if (e.t === 'failed') this.out.jingle('fail', FAIL_AFTER);
    }

    let finished = false;
    sim.goal.forEach((g, i) => {
      if (g.got >= g.n && !this.done[i]) { this.done[i] = true; finished = true; }
    });
    if (finished) this.out.play('goal');

    this.out.rush(last);
    if (last && s !== this.second) this.out.play((this.lowSeconds - s) % 2 === 0 ? 'tick1' : 'tick2');
    this.second = last ? s : -1;

    this.out.hum(sim.phase === 'playing' && sim.rising.length > 0);
  }

  /** A frame's lifts are one sound, the biggest thing's; a farmer among them cries over it. */
  private lifts(sim: Sim, events: readonly SimEvent[], rushed: boolean): void {
    let cls = 0;
    let farmer = false;
    for (const e of events) {
      if (e.t !== 'lift') continue;
      cls = Math.max(cls, sim.cls(e.i));
      farmer ||= KINDS[sim.kind[e.i]].person === true;
    }
    if (cls === 0) return;
    const r = this.run.next(sim.tick, cls);
    if (r) {
      if (r.bigger) this.lift?.stop();
      else this.cried = false;
      this.lift = this.out.play(liftCue(cls), { rate: liftRate(cls, r.step, rushed) });
    }
    if (farmer && !this.cried) {
      this.cried = true;
      const cry = farmerCry(this.cries++);
      this.out.play(cry.cue, { rate: cry.rate });
    }
  }
}
