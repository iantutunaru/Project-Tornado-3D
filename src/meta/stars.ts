// Stars inside the clock (TOR-Q27; rules.md section 4): any win gives 1 star; 3 for a win within the middle bot's 90%
// time, 2 within halfway between that and the fitted clock, both in seconds played;
// a win after the "+15 s" ad is 1 (TOR-T30-Q4, Q5). The times per level are written by tools/star_table.ts from the
// fit's batch (src/meta/starTimes.ts). On a clock shorter than the one they were fitted on (fewer time upgrades than the
// level expects) the marks scale with the clock (TOR-T37-Q5). Pure data and arithmetic, no DOM.
import { LEVELS } from '../sim/levels.ts';
import { TUNING, type Upgrades } from '../sim/tuning.ts';
import { expectedUpgrades, UPGRADE_TOP } from './economy.ts';
import { STAR_TIMES } from './starTimes.ts';

/** A level's star times, seconds played: a win within `three` gives 3 stars, within `two` 2, later 1. */
export interface StarTimes { three: number; two: number }

/** A level's star times from its fitted screen clock and the middle bot's 90% time to win (TOR-T30-Q4, Q5): the 3-star
 * time rounded up to a whole second, the 2-star time halfway to the clock, rounded down. */
export function starTimesFrom(screenClock: number, mid90: number): StarTimes {
  const three = Math.ceil(mid90);
  return { three, two: Math.floor((three + screenClock) / 2) };
}

/** The clock a level's star times were fitted on (TOR-T30-Q4): the row's clock with the time upgrades the level expects. */
export function fittedClock(level: number, rowClock: number): number {
  return rowClock + TUNING.upgrade.time * expectedUpgrades(level).time;
}

/** A player's own marks on their clock, seconds played (TOR-T37-Q5): on a clock shorter than the fitted one each mark keeps
 * its share of the clock (the table's mark times clock over fitted), so the row of stars drops before the clock ends; on the
 * fitted clock or a longer one the table's marks stand, so the time upgrade buys stars only up to the count expected. */
export function marksOn(times: StarTimes, fitted: number, clock: number): StarTimes {
  if (clock >= fitted) return times;
  const k = clock / fitted;
  return { three: times.three * k, two: times.two * k };
}

/** A level's marks on the clock a player has (the row's clock with their time upgrades), or null past the table. The fitted
 * clock is the level table's, so a round's `&noclock` (a row clock of 99 minutes) keeps the table's marks, whatever the upgrades. */
export function levelMarks(level: number, clock: number): StarTimes | null {
  const times = STAR_TIMES[level - 1];
  const row = LEVELS[level - 1];
  return times && row ? marksOn(times, fittedClock(level, row.clock), clock) : null;
}

/** The win card's upgrade sentence (TOR-T34-Q6, TOR-T37-Q6): Speed and Start size while either can still be bought, Extra
 * time while the player owns fewer time upgrades than the level expects (below that count it moves the marks later). */
export function upgradeTip(u: Upgrades, level: number): string {
  const faster = u.speed < UPGRADE_TOP || u.startSize < UPGRADE_TOP;
  const longer = u.time < expectedUpgrades(level).time;
  if (faster && longer) return 'Speed, Start size and Extra time get you there.';
  if (faster) return 'Speed and Start size get you there faster.';
  return longer ? 'Extra time gets you there.' : '';
}

/** The stars a win gives, by the seconds it took; `extended`: won after the ad's 15 more seconds. */
export function starsFor(times: StarTimes, seconds: number, extended: boolean): 1 | 2 | 3 {
  if (extended) return 1;
  if (seconds <= times.three) return 3;
  if (seconds <= times.two) return 2;
  return 1;
}

/** What keeps the stars: the best per level, index 0 = level 1, 0 for a level not won (src/meta/save.ts). */
export interface StarHolder { stars: number[] }

/** Keeps a level's (1-based) best. */
export function recordStars(p: StarHolder, level: number, stars: number): void {
  while (p.stars.length < level) p.stars.push(0);
  p.stars[level - 1] = Math.max(p.stars[level - 1], stars);
}

export const totalStars = (p: Readonly<StarHolder>): number => p.stars.reduce((a, b) => a + b, 0);

/** A saved list of stars, each 0 to 3, no longer than the levels open (`won` + 1: the last level open may be won once it
 * is the last level); absent: 1 for each level won, as a save from before the stars has them (TOR-T30-Q7). */
export function readStars(v: unknown, won: number): number[] {
  if (!Array.isArray(v)) return Array.from({ length: Math.max(0, won) }, () => 1);
  return v.slice(0, Math.max(0, won) + 1).map((x) => Math.min(3, Math.max(0, Math.floor(Number(x) || 0))));
}
