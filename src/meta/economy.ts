// The meta layer's numbers (rules.md section 6): credits a win pays, upgrade prices, and the purchase plan of the
// pacing player, which gives the upgrades a player is expected to own at each level (TOR-T04-Q11, Q12). Pure data and
// arithmetic, no Three.js, no DOM. The prices and the pace table are printed by tools/price_table.ts, not set by
// feel; a price change means fitting the clocks again (`npm run bite -- --fit`).
import type { Upgrades } from '../sim/tuning.ts';

/** Credits a win pays: a base that grows with the level plus a bonus per leftover second, rounded up as the clock shows it (TOR-T02-Q12,
 * TOR-T04-Q13, TOR-T25-Q4). The price script scales the prices to these. */
export const CREDITS = { base: 50, perLevel: 20, perSecond: 2 } as const;

/** A win's pay as its card shows it: the level's part, the seconds to spare and what they are worth, the sum (TOR-T25-Q4). */
export interface Pay { base: number; seconds: number; spare: number; total: number }

/** What a win of a level (1-based) pays (rules.md section 6). A fail pays nothing. */
export function winPay(level: number, secondsLeft: number): Pay {
  const base = CREDITS.base + CREDITS.perLevel * (Math.max(1, level) - 1);
  const seconds = Math.ceil(Math.max(0, secondsLeft));
  const spare = CREDITS.perSecond * seconds;
  return { base, seconds, spare, total: base + spare };
}

/** The pay's sum; the x2 ad doubles it. */
export function winCredits(level: number, secondsLeft: number, doubled = false): number {
  const { total } = winPay(level, secondsLeft);
  return doubled ? total * 2 : total;
}

export const UPGRADE_IDS = ['startSize', 'speed', 'time'] as const;
export type UpgradeId = (typeof UPGRADE_IDS)[number];
export const UPGRADE_TOP = 5;

/** The price of upgrade level 1 to 5, the same for each upgrade (printed by tools/price_table.ts). */
export const UPGRADE_PRICES: readonly number[] = [120, 170, 240, 350, 490];

/** The pacing player's leftover seconds per level, 1 to 20: the middle bot's mean when it wins (printed by
 * tools/price_table.ts from a bite batch's --out file). Now from the expected-upgrade batch on TOR-T10's fitted rows,
 * seeds 201 to 400 (TOR-T10 run log, chat 7, the refit for sight eased with the camera, TOR-T10-Q21); printed again
 * whenever the rows or the prices change. Levels 11 to 20 repeat level 10's: their rows' clocks are placeholders until
 * TOR-T30 fits them, and a pace is read off fitted clocks only. */
export const PACE_LEFT: readonly number[] = [10, 16, 11, 8, 11, 10, 13, 6, 16, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9];

/** The price of an upgrade's next level, or null at the top. */
export function nextPrice(owned: Upgrades, id: UpgradeId, prices: readonly number[] = UPGRADE_PRICES): number | null {
  const lvl = owned[id];
  return lvl >= UPGRADE_TOP ? null : prices[lvl];
}

/** What buys upgrades: the credits held and the upgrades owned (src/meta/save.ts). */
export interface Wallet { credits: number; upgrades: Upgrades }

/** Whether the next level of this upgrade can be paid for now; with no id, whether any can (the green mark, TOR-T25-Q2). */
export function canBuy(w: Readonly<Wallet>, id?: UpgradeId): boolean {
  return (id ? [id] : UPGRADE_IDS).some((i) => {
    const p = nextPrice(w.upgrades, i);
    return p !== null && p <= w.credits;
  });
}

/** Buys one upgrade's next level: the price paid, or null with nothing changed when it is out of reach or at the top. */
export function buyUpgrade(w: Wallet, id: UpgradeId): number | null {
  const price = nextPrice(w.upgrades, id);
  if (price === null || price > w.credits) return null;
  w.credits -= price;
  w.upgrades = { ...w.upgrades, [id]: w.upgrades[id] + 1 };
  return price;
}

/** The race's prizes for 1st, 2nd and 3rd (TOR-T05-Q7): 1st the price of the cheapest next upgrade level the player
 * faces with these upgrades (the top price once all are bought), 2nd half, 3rd a quarter, each rounded to 10. */
export function racePrizes(owned: Upgrades, prices: readonly number[] = UPGRADE_PRICES): number[] {
  let first = Infinity;
  for (const id of UPGRADE_IDS) {
    const p = nextPrice(owned, id, prices);
    if (p !== null && p < first) first = p;
  }
  if (first === Infinity) first = prices[UPGRADE_TOP - 1];
  return [1, 0.5, 0.25].map((f) => Math.round((first * f) / 10) * 10);
}

/**
 * The pacing player (TOR-T04-Q12): wins every level first try, no ads, and after each win buys the cheapest next
 * upgrade level while it can pay, ties in UPGRADE_IDS order. Returns the upgrades owned at the start of each level
 * (index 0 = level 1) and the level after which each purchase was made. `bonus` adds credits after a level (1-based)
 * on top of its income, priced from the upgrades owned then (the race's prize, tools/race_prizes.ts).
 */
export function planPurchases(incomes: readonly number[], prices: readonly number[] = UPGRADE_PRICES,
  bonus?: (level: number, owned: Upgrades) => number): { owned: Upgrades[]; boughtAfter: number[] } {
  let wallet = 0;
  const cur: Upgrades = { startSize: 0, speed: 0, time: 0 };
  const owned: Upgrades[] = [];
  const boughtAfter: number[] = [];
  for (let n = 0; n < incomes.length; n++) {
    owned.push({ ...cur });
    wallet += incomes[n] + (bonus?.(n + 1, { ...cur }) ?? 0);
    for (;;) {
      let best: UpgradeId | null = null;
      let bestPrice = Infinity;
      for (const id of UPGRADE_IDS) {
        const p = nextPrice(cur, id, prices);
        if (p !== null && p < bestPrice) { best = id; bestPrice = p; }
      }
      if (best === null || bestPrice > wallet) break;
      wallet -= bestPrice;
      cur[best]++;
      boughtAfter.push(n + 1);
    }
  }
  return { owned, boughtAfter };
}

/** The pacing player's income per level, from PACE_LEFT. */
export const paceIncomes = (left: readonly number[] = PACE_LEFT): number[] => left.map((s, i) => winCredits(i + 1, s));

/** The upgrades a link asks for, for a round or a check: `?ups=none`, `?ups=plan` (the expected ones for the level) or
 * `?ups=2/1/1` (start size, speed, extra time); null for a plain link, which plays with what the player owns. */
export function linkUpgrades(ups: string | null, level: number): Upgrades | null {
  if (ups === 'none') return { startSize: 0, speed: 0, time: 0 };
  if (ups === 'plan') return expectedUpgrades(level);
  const m = /^([0-5])\/([0-5])\/([0-5])$/.exec(ups ?? '');
  return m ? { startSize: +m[1], speed: +m[2], time: +m[3] } : null;
}

/** The upgrades a player is expected to own at the start of a level (1-based), for the bite batch (TOR-T04-Q11). */
export function expectedUpgrades(level: number): Upgrades {
  const { owned } = planPurchases(paceIncomes());
  return owned[Math.min(owned.length, Math.max(1, level)) - 1];
}
