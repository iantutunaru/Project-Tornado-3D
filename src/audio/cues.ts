// What sounds, and how high (TOR-T26-Q4, Q5, Q14 to Q17): the cues' names, and the run of quick lifts that climbs a scale. Pure,
// no Web Audio. The sounds themselves are made and packed by art/audio/ship.py, which maps each cue to its file.
import LOOPS from '../../art/audio/game/loops.json' with { type: 'json' };
import { TICKS_PER_SECOND } from '../sim/tuning.ts';

export const CUES = [
  'lift1', 'lift2', 'lift3', 'lift4', 'lift5', 'farmer1', 'farmer2', 'farmer3', 'farmer4', 'farmer5',
  'wobble', 'drop', 'bump', 'step', 'goal', 'win', 'fail', 'tick1', 'tick2', 'hum', 'button', 'race', 'buy',
] as const;
export type Cue = (typeof CUES)[number];

/** The lift's cue by size class, 1 to 5. */
export const liftCue = (cls: number): Cue => `lift${Math.min(5, Math.max(1, cls))}` as Cue;

/** A cue does not sound again sooner than this, seconds: two things too big at once are one "nuh-uh", and a saucer
 * knocking along a wall does not rattle. The lifts have their own rule (LiftRun). */
export const GAP_S: Partial<Record<Cue, number>> = { wobble: 0.4, bump: 0.2, drop: 0.1, button: 0.05 };

const NOTES = 'C C# D D# E F F# G G# A A# B'.split(' ');
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const STEPS = 8;

/** Eight steps up a major key from a note (semitones above C), as semitones above that note: the first is the note itself,
 * or the one beside it where the key has no such note. The listening page's own rule (art/sheets/TOR-T26-music.html). */
export function scale(from: number, key: string): number[] {
  const root = NOTES.indexOf(key);
  if (root < 0) throw new Error(`no such key: ${key}`);
  const has = (n: number) => MAJOR.includes((((from + n - root) % 12) + 12) % 12);
  const out: number[] = [];
  for (let n = [0, -1, 1].find(has)!; out.length < STEPS; n++) if (has(n)) out.push(n);
  return out;
}

// Quick lifts climb the play loop's own key: class 1, 3 and 5 were recorded on D, 2 and 4 on A, so any two classes in a
// row stay in it.
const FROM_D = scale(2, LOOPS.play.key);
const FROM_A = scale(9, LOOPS.play.key);

/** The last seconds' music: two semitones higher, so 12% faster (TOR-T26-Q16). */
export const RUSH_RATE = 2 ** (2 / 12);

/** The playback rate of a lift's sound: its class and its step in the run, 0 to 7; in the last seconds it goes up with the
 * music, or the two would be in different keys. */
export const liftRate = (cls: number, step: number, rushed = false): number =>
  2 ** ((cls % 2 === 1 ? FROM_D : FROM_A)[step] / 12) * (rushed ? RUSH_RATE : 1);

/** Lifts closer together than this are one sound, the biggest thing's (about 50 ms, TOR-T26-Q5). */
const MERGE_TICKS = 0.05 * TICKS_PER_SECOND;
/** A pause longer than this starts the run again from its first step (half a second, TOR-T26-Q5). */
const RESET_TICKS = 0.5 * TICKS_PER_SECOND;
const TOP = STEPS - 1;

/** The run of quick lifts (TOR-T26-Q5), told each lift's tick and class as it happens. */
export class LiftRun {
  private at = -Infinity;
  private cls = 0;
  private step = 0;

  /** What this lift does: a new sound; `bigger`, a sound in place of the one just started; or null, part of that one. */
  next(tick: number, cls: number): { bigger: boolean; step: number } | null {
    if (tick - this.at < MERGE_TICKS) {
      if (cls <= this.cls) return null;
      this.cls = cls;
      return { bigger: true, step: this.step };
    }
    this.step = tick - this.at > RESET_TICKS ? 0 : Math.min(TOP, this.step + 1);
    this.at = tick;
    this.cls = cls;
    return { bigger: false, step: this.step };
  }

  reset(): void {
    this.at = -Infinity;
  }
}

/** The farmer's cries play this much faster than recorded, the toy height picked (TOR-T26-Q15), each a little off it. */
export const FARMER_RATE = 1.5;
export const FARMERS = 5;
/** The n-th cry of the visit: the next voice in turn, up to 4% lower or higher. */
export const farmerCry = (n: number): { cue: Cue; rate: number } =>
  ({ cue: `farmer${(n % FARMERS) + 1}` as Cue, rate: FARMER_RATE * (0.96 + 0.02 * (((n + 1) * 7) % 5)) });
