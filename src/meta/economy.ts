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
export const UPGRADE_PRICES: readonly number[] = [160, 200, 260, 330, 420];

/** The pacing player's leftover seconds per level, 1 to 20: the middle bot's mean when it wins (printed by
 * tools/price_table.ts from a bite batch's --out file). Now from the no-upgrade batch on seeds 201 to 400 (TOR-T04
 * run log, chat 2); to be printed again from an expected-upgrade batch once the rows are fitted with upgrades.
 * Levels 11 to 20 repeat level 10 until the city's rows exist. */
export const PACE_LEFT: readonly number[] = [26, 22, 26, 5, 4, 9, 6, 4, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7];

/** The price of an upgrade's next level, or null at the top. */
export function nextPrice(owned: Upgrades, id: UpgradeId, prices: readonly number[] = UPGRADE_PRICES): number | null {
  const lvl = owned[id];
  return lvl >= UPGRADE_TOP ? null : prices[lvl];
}

/**
 * The pacing player (TOR-T04-Q12): wins every level first try, no ads, and after each win buys the cheapest next
 * upgrade level while it can pay, ties in UPGRADE_IDS order. Returns the upgrades owned at the start of each level
 * (index 0 = level 1) and the level after which each purchase was made.
 */
export function planPurchases(incomes: readonly number[], prices: readonly number[] = UPGRADE_PRICES):
  { owned: Upgrades[]; boughtAfter: number[] } {
  let wallet = 0;
  const cur: Upgrades = { startSize: 0, speed: 0, time: 0 };
  const owned: Upgrades[] = [];
  const boughtAfter: number[] = [];
  for (let n = 0; n < incomes.length; n++) {
    owned.push({ ...cur });
    wallet += incomes[n];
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

/** The upgrades a player is expected to own at the start of a level (1-based), for the bite batch (TOR-T04-Q11). */
export function expectedUpgrades(level: number): Upgrades {
  const { owned } = planPurchases(paceIncomes());
  return owned[Math.min(owned.length, Math.max(1, level)) - 1];
}
