// The meta layer's numbers (rules.md section 6): credits a win pays, upgrade prices, and the purchase plan of the
// pacing player, which gives the upgrades a player is expected to own at each level (TOR-T04-Q11, Q12). Pure data and
// arithmetic, no Three.js, no DOM. The prices and the pace table are printed by tools/price_table.ts, not set by
// feel; a price change means fitting the clocks again (`npm run bite -- --fit`).
import type { Upgrades } from '../sim/tuning.ts';

/** Credits a win pays: a base that grows with the level plus a bonus per whole leftover second (TOR-T02-Q12,
 * TOR-T04-Q13). The price script scales the prices to these. */
export const CREDITS = { base: 50, perLevel: 20, perSecond: 2 } as const;

/** Credits a win of a level (1-based) pays; the x2 ad doubles it (rules.md section 6). A fail pays nothing. */
export function winCredits(level: number, secondsLeft: number, doubled = false): number {
  const c = CREDITS.base + CREDITS.perLevel * (Math.max(1, level) - 1) + CREDITS.perSecond * Math.floor(Math.max(0, secondsLeft));
  return doubled ? c * 2 : c;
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

/** Until the shop exists, every build plays each level with the upgrades the price plan expects there, so a round's
 * or player 2's plain link meets the levels as the bite batch fitted them (TOR-T10-Q1, TOR-T06-Q8); `?ups=none` plays
 * with none. The shop's ticket turns this off. */
export const TEST_UPGRADES = true;

/** The upgrades a build plays a level (1-based) with: the expected ones while TEST_UPGRADES is on, unless the link
 * says none. */
export function buildUpgrades(level: number, none: boolean): Upgrades {
  return TEST_UPGRADES && !none ? expectedUpgrades(level) : { startSize: 0, speed: 0, time: 0 };
}

/** The upgrades a player is expected to own at the start of a level (1-based), for the bite batch (TOR-T04-Q11). */
export function expectedUpgrades(level: number): Upgrades {
  const { owned } = planPurchases(paceIncomes());
  return owned[Math.min(owned.length, Math.max(1, level)) - 1];
}
