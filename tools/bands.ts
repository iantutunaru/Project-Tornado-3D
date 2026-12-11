// The clock's bite by a level's role (rules.md section 5, TOR-T06-Q13) and where each clock is set inside its band
// (TOR-T10-Q5, Q8): one table that tools/bite_batch.ts and tools/row_search.ts both read. Win shares are with the
// upgrades a player is expected to own at the level (src/meta/economy.ts). Pure arithmetic, no sim.
import type { Role } from '../src/sim/levels.ts';

export type SkillName = 'low' | 'mid' | 'high';

/** A win share band, inclusive, 0 to 1. */
export interface Band { lo: number; hi: number }

/** rules.md section 5, "The clock's bite" (TOR-T06-Q13): the win share each bot must land in, by role; a skill with
 * no band is not judged on that role. */
export const BANDS: Readonly<Record<Role, Partial<Record<SkillName, Band>>>> = {
  teach: { low: { lo: 0.98, hi: 1 }, mid: { lo: 1, hi: 1 } },
  build: { low: { lo: 0.7, hi: 0.9 }, mid: { lo: 0.95, hi: 1 } },
  relief: { low: { lo: 0.9, hi: 1 }, mid: { lo: 1, hi: 1 } },
  peak: { low: { lo: 0.35, hi: 0.55 }, mid: { lo: 0.95, hi: 1 }, high: { lo: 0.95, hi: 1 } }, // TOR-T10-Q8
};

/** Screen clocks from level 6 lie within this, seconds (rules.md section 5, "Length"; TOR-T10-Q7); a relief level may run
 * down to RELIEF_LO (TOR-T30-Q3). */
export const LONG_FROM = 6;
export const LONG_CLOCK = { lo: 25, hi: 40 } as const;
export const RELIEF_LO = 20;

/** The length rule's shortest screen clock for a role, seconds. */
export const shortestClock = (role: Role): number => (role === 'relief' ? RELIEF_LO : LONG_CLOCK.lo);

/** The value at a share of a sorted list of times (Infinity for a run that did not win). */
export const quantile = (sorted: readonly number[], p: number): number =>
  sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];

/**
 * The screen clock a role asks for (TOR-T10-Q5), from each skill's sorted times to win with no clock: teach, the low
 * bot's 99th percentile times 1.2, rounded up to 5 s; build-up, the low bot wins 80%; relief, the low bot wins 95%;
 * peak, the low bot wins 40% (TOR-T10-Q8). Whole seconds, rounded up, so at least that share wins.
 */
export function fitClock(role: Role, times: Readonly<Record<SkillName, readonly number[]>>): number {
  switch (role) {
    case 'teach': return Math.ceil((quantile(times.low, 0.99) * 1.2) / 5) * 5;
    case 'build': return Math.ceil(quantile(times.low, 0.8));
    case 'relief': return Math.ceil(quantile(times.low, 0.95));
    case 'peak': return Math.ceil(quantile(times.low, 0.4));
  }
}

export interface Verdict { level: number; target: string; got: string; pass: boolean; borderline: boolean }

/** Wilson 95% interval for a share. */
export function wilson(k: number, n: number): [number, number] {
  const z = 1.96;
  const p = k / n;
  const den = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}

const pc = (x: number) => `${Math.round(x * 100)}%`;

/** Judges one level's wins (with the expected upgrades) against its role's bands, and its screen clock against the
 * length rule: one verdict a band, plus one for the length from level 6. A band is borderline when its Wilson
 * interval straddles an edge. */
export function judge(level: number, role: Role, screenClock: number,
  wins: Readonly<Record<SkillName, { wins: number; runs: number }>>): Verdict[] {
  const out: Verdict[] = [];
  for (const skill of ['low', 'mid', 'high'] as const) {
    const band = BANDS[role][skill];
    if (!band) continue;
    const { wins: k, runs: n } = wins[skill];
    const p = k / n;
    const [a, b] = wilson(k, n);
    const span = band.lo === band.hi ? pc(band.lo) : band.hi === 1 ? `at least ${pc(band.lo)}` : `${pc(band.lo)} to ${pc(band.hi)}`;
    out.push({
      level, target: `${role}: ${skill} wins ${span}`,
      got: `${(p * 100).toFixed(1)}% won (95%: ${(a * 100).toFixed(0)} to ${(b * 100).toFixed(0)})`,
      pass: p >= band.lo && p <= band.hi, borderline: (a < band.lo && b >= band.lo) || (a <= band.hi && b > band.hi),
    });
  }
  if (level >= LONG_FROM) {
    const lo = shortestClock(role);
    out.push({
      level, target: `length: screen clock ${lo} to ${LONG_CLOCK.hi} s`, got: `${screenClock} s`,
      pass: screenClock >= lo && screenClock <= LONG_CLOCK.hi, borderline: false,
    });
  }
  return out;
}
