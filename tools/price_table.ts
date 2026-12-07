// The price table (rules.md section 6; TOR-T04-Q12): solves the upgrade prices from the pacing targets and checks the
// prices in src/meta/economy.ts against them. The pacing player wins every level first try with no ads, earns
// winCredits(the middle bot's mean leftover seconds), and buys the cheapest next upgrade level whenever it can pay.
// Targets: the first upgrade level is affordable after level 2, all 15 are owned after level 18 (17 to 19 passes).
// Prices: level 1 sits halfway between what levels 1 and 2 pay in total, each next level costs g times the last,
// g solved so the total of all 15 lands halfway between what 17 and 18 levels pay; rounded to 10.
//
// Run: node tools/price_table.ts [--batch result.json]
//   --batch: a bite batch's --out file; its middle bot's mean leftover seconds (expected upgrades, else none) give
//   the pace; without it the PACE_LEFT in economy.ts is used. Levels the batch lacks repeat its last level.
// Prints the solved prices and pace table to paste into economy.ts, the plan, and the check of economy.ts as it is.
// Exit code 1 when economy.ts misses a target.
import { readFileSync } from 'node:fs';
import { CREDITS, PACE_LEFT, planPurchases, UPGRADE_IDS, UPGRADE_PRICES, UPGRADE_TOP, winCredits } from '../src/meta/economy.ts';

const LEVELS = 20;
const FIRST_AFTER = 2;
const ALL_AFTER = 18;

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

function paceFromBatch(file: string): number[] {
  const data = JSON.parse(readFileSync(file, 'utf8')) as { cells: { level: number; skill: string; upgrades: string; meanLeft: number }[] };
  const mid = (up: string) => data.cells.filter((c) => c.skill === 'mid' && c.upgrades === up);
  const cells = mid('expected').length ? mid('expected') : mid('none');
  const left: number[] = [];
  for (let n = 1; n <= LEVELS; n++) {
    const c = cells.find((x) => x.level === n);
    left.push(c ? Math.round(c.meanLeft) : left[left.length - 1] ?? 0);
  }
  return left;
}

const pace = opt('--batch') ? paceFromBatch(opt('--batch')!) : [...PACE_LEFT];
const incomes = pace.map((s, i) => winCredits(i + 1, s));
const cum = incomes.reduce<number[]>((a, x) => [...a, (a[a.length - 1] ?? 0) + x], []);

const round10 = (x: number) => Math.max(10, Math.round(x / 10) * 10);
const prices = (p1: number, g: number) => Array.from({ length: UPGRADE_TOP }, (_, l) => round10(p1 * g ** l));
const total = (ps: number[]) => UPGRADE_IDS.length * ps.reduce((a, b) => a + b, 0);

const p1 = round10((cum[FIRST_AFTER - 2] + cum[FIRST_AFTER - 1]) / 2);
const want = (cum[ALL_AFTER - 2] + cum[ALL_AFTER - 1]) / 2;
let lo = 1.01;
let hi = 5;
for (let k = 0; k < 60; k++) {
  const g = (lo + hi) / 2;
  if (total(prices(p1, g).map(Number)) < want) lo = g; else hi = g;
}
const g = (lo + hi) / 2;
const solved = prices(p1, g);

interface Verdict { first: number; last: number; pass: boolean }
function judge(ps: readonly number[]): Verdict {
  const { boughtAfter } = planPurchases(incomes, ps);
  const first = boughtAfter[0] ?? Infinity;
  const last = boughtAfter.length === UPGRADE_IDS.length * UPGRADE_TOP ? boughtAfter[boughtAfter.length - 1] : Infinity;
  return { first, last, pass: first === FIRST_AFTER && last >= ALL_AFTER - 1 && last <= ALL_AFTER + 1 };
}

const lines: string[] = [];
lines.push(`Credits a win: ${CREDITS.base} + ${CREDITS.perLevel} a level past the first + ${CREDITS.perSecond} a leftover second`);
lines.push(`Pace (leftover seconds, levels 1 to ${LEVELS}): ${pace.join(', ')}${opt('--batch') ? ` (from ${opt('--batch')})` : ' (economy.ts)'}`);
lines.push(`Income per level: ${incomes.join(', ')}`);
lines.push(`Total after level: ${cum.map((c, i) => `${i + 1}:${c}`).join(' ')}`);
lines.push('');
lines.push(`Solved: level 1 costs ${p1}, each next level x${g.toFixed(3)}; all 15 cost ${total(solved)} (aim ${Math.round(want)})`);
lines.push('Paste into src/meta/economy.ts:');
lines.push(`export const UPGRADE_PRICES: readonly number[] = [${solved.join(', ')}];`);
lines.push(`export const PACE_LEFT: readonly number[] = [${pace.join(', ')}];`);
const plan = planPurchases(incomes, solved);
lines.push('');
lines.push('Upgrades owned at the start of each level (start size / speed / time), solved prices:');
lines.push(plan.owned.map((u, i) => `${i + 1}:${u.startSize}/${u.speed}/${u.time}`).join(' '));
const s = judge(solved);
lines.push(`Solved prices: first purchase after level ${s.first}, all 15 after level ${s.last}: ${s.pass ? 'PASS' : 'FAIL'}`);
const e = judge(UPGRADE_PRICES);
lines.push(`economy.ts prices [${UPGRADE_PRICES.join(', ')}]: first purchase after level ${e.first}, all 15 after level ${e.last}: ${e.pass ? 'PASS' : 'FAIL'}`);
process.stdout.write(lines.join('\n') + '\n');
process.exit(e.pass ? 0 : 1);
