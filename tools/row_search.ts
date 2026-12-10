// Row search (TOR-T04 Done when 2; rules.md section 5): tries variants of one level's row and fits each the way
// `bite_batch.ts --fit` does (the screen clock its role's fit point asks for, with the upgrades a player is expected
// to own at that level; tools/bands.ts), then prints the clock on screen and each skill's win share at that clock,
// marking the variants that meet every band of the row's role, the placement rules (place.ts `layoutErrors`) and, from
// level 6, a screen clock of 25 to 40 s (TOR-T10-Q7). A variant that cannot place is printed and skipped. The sight
// tests (goals in the first screen, the landmark in sight) are npm test's: run it on the row picked.
// Levers (TOR-T04 run log, chat 2: a bigger world at the same density does not lengthen a level):
//   --density a,b   multipliers on how many of the row's own fields and of its holdings (the last ones go first)
//   --goal a,b      added to each goal need (collect and mix goals; the layout must still place enough)
//   --seeds-row a,b layout seeds (the row's own seed when left out)
// Run one process per level, in parallel: node tools/row_search.ts --level 7 [--seeds 100] [--density 0.7,0.85,1]
//   [--goal 0,1,2] [--seeds-row 707,708,709]. Prints one line per variant and the row of the best one as JSON.
import { playOnce, SKILLS } from '../src/bot/bot.ts';
import { expectedUpgrades } from '../src/meta/economy.ts';
import { LEVELS, type LevelRow } from '../src/sim/levels.ts';
import { layoutErrors, place } from '../src/sim/place.ts';
import { Sim } from '../src/sim/sim.ts';
import { TUNING } from '../src/sim/tuning.ts';
import { fitClock, judge, LONG_CLOCK, quantile as q } from './bands.ts';

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const list = (name: string, dflt: number[]) => opt(name)?.split(',').map(Number) ?? dflt;

const level = Number(opt('--level'));
const base = LEVELS.find((r) => r.id === level);
if (!base) throw new Error(`no level ${opt('--level')}`);
const seeds = Number(opt('--seeds') ?? 100);
const densities = list('--density', [1]);
const goals = list('--goal', [0]);
const layouts = list('--seeds-row', [base.seed]);
const ups = expectedUpgrades(level);
const timeUp = TUNING.upgrade.time * ups.time;

function variant(density: number, goalAdd: number, seed: number): LevelRow {
  const patches = base!.patches.map((p) => (p.at || p.type === 'farmstead' ? p : { ...p, n: Math.max(1, Math.round((p.n ?? 1) * density)) }));
  // Above 1 the first holdings come again after the last.
  const hold = base!.holdings ?? [];
  const holdings = Array.from({ length: hold.length && Math.max(1, Math.round(hold.length * density)) }, (_, k) => hold[k % hold.length]);
  const landmark = base!.goal.type === 'landmark';
  const needs = base!.goal.needs.map((n) => ({ kind: n.kind, n: landmark ? n.n : n.n + goalAdd }));
  return { ...base!, seed, patches, holdings, goal: { ...base!.goal, needs } };
}

interface Result { density: number; goalAdd: number; seed: number; screen: number; low: number; mid: number; high: number; ok: boolean; row: LevelRow }
const results: Result[] = [];
for (const seed of layouts) {
  for (const density of densities) {
    for (const goalAdd of goals) {
      if (base.goal.type === 'landmark' && goalAdd !== goals[0]) continue;
      const row = variant(density, goalAdd, seed);
      let errs: string[];
      try { errs = layoutErrors(row, place(row)); } catch (e) {
        console.log(`level ${level} seed ${seed} density ${density} goal +${goalAdd}: cannot place (${(e as Error).message})`);
        continue;
      }
      const times = SKILLS.map((skill, s) => {
        const t: number[] = [];
        for (let k = 1; k <= seeds; k++) {
          // A cap on the open clock, so a bot that never wins cannot hold the search: 4 times the longest clock.
          const res = playOnce(new Sim({ ...row, clock: LONG_CLOCK.hi * 4 }, { upgrades: ups }), skill, k * 1009 + s);
          t.push(res.won ? res.seconds : Infinity);
        }
        return t.sort((a, b) => a - b);
      });
      const screen = fitClock(row.role, { low: times[0], mid: times[1], high: times[2] });
      const share = (t: number[]) => t.filter((x) => x <= screen).length / t.length;
      const [low, mid, high] = times.map(share);
      const w = (t: number[]) => ({ wins: t.filter((x) => x <= screen).length, runs: t.length });
      const ok = errs.length === 0 && Number.isFinite(screen) && judge(level, row.role, screen, { low: w(times[0]), mid: w(times[1]), high: w(times[2]) }).every((v) => v.pass);
      results.push({ density, goalAdd, seed, screen, low, mid, high, ok, row: { ...row, clock: screen - timeUp } });
      const pct = (x: number) => `${(x * 100).toFixed(0)}%`.padStart(4);
      console.log(`level ${level} seed ${seed} density ${density} goal +${goalAdd}: screen ${screen} s (row ${screen - timeUp}) | low ${pct(low)} mid ${pct(mid)} high ${pct(high)} | mid p50 ${q(times[1], 0.5).toFixed(1)}${errs.length ? ` | ${errs.join('; ')}` : ''}${ok ? '  MEETS ALL' : ''}`);
    }
  }
}
// The best: meets every target, then the high bot's margin, then the screen clock nearest the length band's middle.
const mid = (LONG_CLOCK.lo + LONG_CLOCK.hi) / 2;
const best = [...results].sort((a, b) => Number(b.ok) - Number(a.ok) || b.high - a.high || Math.abs(a.screen - mid) - Math.abs(b.screen - mid))[0];
console.log(best ? `BEST ${JSON.stringify(best.row)}` : 'BEST none: no variant placed');
