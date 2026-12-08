// The price plan with race prizes (TOR-T05-Q7; rules.md sections 6 and 7): how far the race's prizes move a racing
// player's upgrades ahead of the ones the price plan expects. The pacing player (economy.ts, planPurchases) wins every
// level first try; a race opens on a level win that does not count (TOR-T05-Q4), and with every level won it ends 5
// levels later: race 1 opens on level 1's win and ends at level 6, the next opens on the next win (TOR-T05-Q25), so
// races end at levels 6, 12 and 18. Each race pays the prize of one place, priced as the game prices it: from the
// upgrades the plan expects at the start of the next level (main.ts, racePrizes(buildUpgrades(unlocked))): the
// cheapest next upgrade level for 1st, half for 2nd, a quarter for 3rd. A practised player always
// takes 1st (ties go to the player, TOR-T05-Q3); 2nd and 3rd show smaller prizes on the same pace.
//
// Run: node tools/race_prizes.ts
// Prints, for no race and for a racer who takes 1st, 2nd or 3rd in every race: the upgrade levels owned at the start
// of each level (of 15), the level after which all 15 are owned, and the levels a racer is ahead of the plan.
import { expectedUpgrades, paceIncomes, planPurchases, racePrizes, UPGRADE_IDS } from '../src/meta/economy.ts';
import type { Upgrades } from '../src/sim/tuning.ts';

const RACE_ENDS = [6, 12, 18];
const incomes = paceIncomes();
const total = (u: Upgrades) => UPGRADE_IDS.reduce((a, id) => a + u[id], 0);

/** Upgrade levels owned at the start of each level 1 to 21 (the 21st: after level 20). */
function counts(place: number | null): number[] {
  const bonus = place === null ? undefined : (level: number) => RACE_ENDS.includes(level) ? racePrizes(expectedUpgrades(level + 1))[place - 1] : 0;
  const { owned, boughtAfter } = planPurchases([...incomes, 0], undefined, bonus);
  return owned.map(total).map((c, i) => (i === owned.length - 1 ? boughtAfter.length : c));
}

const allAfter = (c: number[]) => {
  const i = c.findIndex((x) => x >= 15);
  return i < 0 ? 'never' : String(i);
};

const plan = counts(null);
console.log('Upgrade levels owned at the start of each level (of 15); "after 20" is what 20 wins buy.');
console.log(`level:        ${plan.map((_, i) => (i < 20 ? String(i + 1) : 'after 20').padStart(i < 20 ? 3 : 9)).join('')}`);
for (const [name, place] of [['no race', null], ['1st every race', 1], ['2nd every race', 2], ['3rd every race', 3]] as const) {
  const c = counts(place);
  const ahead = c.map((x, i) => x - plan[i]);
  console.log(`${name.padEnd(14)}${c.map((x, i) => String(x).padStart(i < 20 ? 3 : 9)).join('')}   all 15 after level ${allAfter(c)}; ahead by at most ${Math.max(...ahead)} level(s), on ${ahead.filter((x) => x > 0).length} of 20 levels`);
}
console.log(`Prizes are paid after levels ${RACE_ENDS.join(', ')}.`);
