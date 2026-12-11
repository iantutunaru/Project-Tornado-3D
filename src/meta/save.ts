// Progress kept between visits in localStorage (rules.md section 6; criterion 4): whether this is a first visit
// (TOR-T04-Q5: a first visit opens on level 1, later ones on home), the highest level unlocked, the credits (a win's pay
// and the race's prize pay in, TOR-T25-Q4), the upgrades owned, whether the Upgrades screen has shown itself, the shop's packs
// taken (TOR-T25-Q10), the album's cards (TOR-T25-Q11) and the best stars per level (TOR-T30-Q6, Q7).
import { NO_UPGRADES, type Upgrades } from '../sim/tuning.ts';
import { CARDS, type CardHolder } from './album.ts';
import { paceIncomes, UPGRADE_IDS, UPGRADE_TOP, winPay, type Pay, type Wallet } from './economy.ts';
import { PACKS, type PackHolder } from './shop.ts';
import { readStars, type StarHolder } from './stars.ts';

const KEY = 'tor.progress.v1';

export interface Progress extends Wallet, PackHolder, CardHolder, StarHolder {
  /** The highest level the player may start, 1-based. */
  unlocked: number;
  /** The Upgrades screen has been seen: it opens by itself once (TOR-T25-Q2). */
  metUpgrades: boolean;
}

export const newProgress = (): Progress => ({ unlocked: 1, credits: 0, upgrades: { ...NO_UPGRADES }, metUpgrades: false,
  packs: [], cards: [], newCards: [], stars: [] });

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
    return { unlocked, credits, upgrades, metUpgrades: p.metUpgrades === true, packs: ids(p.packs, PACKS), cards,
      newCards: ids(p.newCards, CARDS).filter((id) => cards.includes(id)), stars: readStars(p.stars, unlocked - 1) };
  } catch {
    return null;
  }
}

/** A level won (rules.md section 6): the next one opens, up to `last`, and the pay goes into the credits; the card shows the pay
 * returned. `secondsLeft` is 0 after the ad's 15 seconds, which are no bonus (TOR-T25-Q8). */
export function winLevel(p: Progress, level: number, secondsLeft: number, last: number): Pay {
  p.unlocked = Math.max(p.unlocked, Math.min(last, level + 1));
  const pay = winPay(level, secondsLeft);
  p.credits += pay.total;
  return pay;
}

export function loadProgress(): Progress | null {
  try { return readProgress(localStorage.getItem(KEY)); } catch { return null; }
}

export function saveProgress(p: Progress): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress lasts the visit */ }
}
