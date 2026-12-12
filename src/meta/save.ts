// Progress kept between visits in localStorage (rules.md section 6; criterion 4): whether this is a first visit
// (TOR-T04-Q5: a first visit opens on level 1, later ones on home), the highest level unlocked, the credits (a win's pay
// and the race's prize pay in, TOR-T25-Q4), the upgrades owned, whether the Upgrades screen has shown itself, the shop's packs
// taken (TOR-T25-Q10), the album's cards (TOR-T25-Q11), the best stars per level (TOR-T30-Q6, Q7), the best pay per level
// and whether the pause warns before a lost level in the race (TOR-T34-Q2, Q4), the saucer and the hat worn and the looks seen on
// the looks screen (TOR-T27).
import { NO_UPGRADES, type Upgrades } from '../sim/tuning.ts';
import { CARDS, type CardHolder } from './album.ts';
import { paceIncomes, UPGRADE_IDS, UPGRADE_TOP, winPay, type Pay, type Wallet } from './economy.ts';
import { LADDER, wornId } from './looks.ts';
import { PACKS, type PackHolder } from './shop.ts';
import { readStars, totalStars, type StarHolder } from './stars.ts';

const KEY = 'tor.progress.v1';

export interface Progress extends Wallet, PackHolder, CardHolder, StarHolder {
  /** The highest level the player may start, 1-based. */
  unlocked: number;
  /** The Upgrades screen has been seen: it opens by itself once (TOR-T25-Q2). */
  metUpgrades: boolean;
  /** Each level's best pay before the ad, index 0 = level 1, 0 for a level not won: a replay pays only what beats it (TOR-T34-Q2). */
  bestPay: number[];
  /** The pause warns before a Restart or Home that counts as a lost level in the race, until "Don't ask again" (TOR-T34-Q4). */
  warnRace: boolean;
  /** The saucer look and the hat worn (src/meta/looks.ts ids): a locked or unknown one reads as the free look (TOR-T27). */
  saucer: string;
  hat: string;
  /** The ladder's looks the looks screen has shown open: the others open carry the green mark (TOR-T27-Q4, Q9). */
  seenLooks: string[];
}

/** A win's pay as its card shows it, with the level's best before it and what goes into the credits now (TOR-T34-Q2). */
export interface WinPay extends Pay { best: number; paid: number }

export const newProgress = (): Progress => ({ unlocked: 1, credits: 0, upgrades: { ...NO_UPGRADES }, metUpgrades: false,
  packs: [], cards: [], newCards: [], stars: [], bestPay: [], warnRace: true, saucer: 'teal', hat: 'none', seenLooks: [] });

const whole = (v: unknown, least: number, most = Infinity): number => Math.min(most, Math.max(least, Math.floor(Number(v) || 0)));

/** A saved list's known ids, each once; absent or odd reads as none. */
const ids = (v: unknown, known: readonly { id: string }[]): string[] => (Array.isArray(v) ? known.map((k) => k.id).filter((id) => v.includes(id)) : []);

/** A saved text as progress; null when there is none or it cannot be read. One from before the upgrades (TOR-T25) gets the
 * credits its won levels would have paid at the plan's pace, so nobody meets a later level with nothing. */
export function readProgress(raw: string | null): Progress | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Progress> | null;
    if (typeof p !== 'object' || p === null) return null;
    const unlocked = whole(p.unlocked, 1);
    let credits = whole(p.credits, 0);
    const old = typeof p.upgrades !== 'object' || p.upgrades === null;
    if (old) credits += paceIncomes().slice(0, unlocked - 1).reduce((a, b) => a + b, 0);
    const upgrades: Upgrades = { ...NO_UPGRADES };
    if (!old) for (const id of UPGRADE_IDS) upgrades[id] = whole(p.upgrades![id], 0, UPGRADE_TOP);
    const cards = ids(p.cards, CARDS);
    const stars = readStars(p.stars, unlocked - 1);
    // A save from before the best pay: each level with stars counts as won at the plan's pace, as the old save's credits are paid.
    const bestPay = Array.isArray(p.bestPay) ? p.bestPay.slice(0, unlocked).map((v) => whole(v, 0))
      : stars.map((n, i) => (n > 0 ? paceIncomes()[i] ?? 0 : 0));
    const won = totalStars({ stars });
    return { unlocked, credits, upgrades, metUpgrades: p.metUpgrades === true, packs: ids(p.packs, PACKS), cards,
      newCards: ids(p.newCards, CARDS).filter((id) => cards.includes(id)), stars, bestPay, warnRace: p.warnRace !== false,
      saucer: wornId('saucer', p.saucer, won), hat: wornId('hat', p.hat, won), seenLooks: ids(p.seenLooks, LADDER) };
  } catch {
    return null;
  }
}

/** A level won (rules.md section 6): the next one opens, up to `last`, and what the pay beats the level's best by goes into the
 * credits, the best kept (TOR-T34-Q2); the card shows the pay returned. `secondsLeft` is 0 after the ad's 15 seconds, which are no
 * bonus (TOR-T25-Q8). */
export function winLevel(p: Progress, level: number, secondsLeft: number, last: number): WinPay {
  p.unlocked = Math.max(p.unlocked, Math.min(last, level + 1));
  const pay = winPay(level, secondsLeft);
  while (p.bestPay.length < level) p.bestPay.push(0);
  const best = p.bestPay[level - 1];
  const paid = Math.max(0, pay.total - best);
  p.bestPay[level - 1] = Math.max(best, pay.total);
  p.credits += paid;
  return { ...pay, best, paid };
}

/** Whether a level played now moves the race (TOR-T34-Q1): a won level below the newest open one is a replay and does not; the
 * newest open one does, level 20 again once all are won, and so does a level never won that a link opens. */
export const countsInRace = (p: Readonly<Progress>, level: number): boolean => !(level < p.unlocked && (p.stars[level - 1] ?? 0) > 0);

export function loadProgress(): Progress | null {
  try { return readProgress(localStorage.getItem(KEY)); } catch { return null; }
}

export function saveProgress(p: Progress): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress lasts the visit */ }
}
