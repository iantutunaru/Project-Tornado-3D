// Row search (TOR-T04 Done when 2; rules.md section 5): tries variants of one level's row and fits each the way
// `bite_batch.ts --fit` does from level 6 (the middle bot's 72nd percentile time to win, with the upgrades a player
// is expected to own at that level), then prints the clock on screen and each skill's win share at that clock, marking
// the variants that meet every target: a screen clock of 45 to 60 s (TOR-T04-Q9), the low bot fails at least 30%,
// the high bot wins at least 95%. The middle bot wins about 72% by construction.
// Levers (TOR-T04 run log, chat 2: a bigger world at the same density does not lengthen a level):
//   --density a,b   multipliers on the counts of every kind that is not a goal kind (fewer things, slower growth)
//   --goal a,b      added to each goal need (collect and mix goals; the goal kind's count grows by as much)
//   --seeds-row a,b layout seeds (the row's own seed when left out)
// Run one process per level, in parallel: node tools/row_search.ts --level 7 [--seeds 100] [--density 0.7,0.85,1]
//   [--goal 0,1,2] [--seeds-row 707,708,709]. Prints one line per variant and the row of the best one as JSON.
import { playOnce, SKILLS } from '../src/bot/bot.ts';
import { expectedUpgrades } from '../src/meta/economy.ts';
import { LEVELS, type LevelRow } from '../src/sim/levels.ts';
import { Sim } from '../src/sim/sim.ts';
import { TUNING } from '../src/sim/tuning.ts';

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
  const goalKinds = new Set(base!.goal.needs.map((n) => n.kind));
  const counts: Record<string, number> = {};
  for (const [k, n] of Object.entries(base!.counts)) counts[k] = goalKinds.has(k) ? n : Math.max(1, Math.round(n * density));
  const landmark = base!.goal.type === 'landmark';
  const needs = base!.goal.needs.map((n) => ({ kind: n.kind, n: landmark ? n.n : n.n + goalAdd }));
  if (!landmark) for (const n of base!.goal.needs) counts[n.kind] += goalAdd;
  return { ...base!, seed, counts, goal: { ...base!.goal, needs } };
}

const q = (a: number[], p: number) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
interface Result { density: number; goalAdd: number; seed: number; screen: number; low: number; mid: number; high: number; ok: boolean; row: LevelRow }
const results: Result[] = [];
for (const seed of layouts) {
  for (const density of densities) {
    for (const goalAdd of goals) {
      if (base.goal.type === 'landmark' && goalAdd !== goals[0]) continue;
      const row = variant(density, goalAdd, seed);
      const times = SKILLS.map((skill, s) => {
        const t: number[] = [];
        for (let k = 1; k <= seeds; k++) {
          // A cap on the open clock, so a bot that never wins cannot hold the search: 4 times the row's clock.
          const res = playOnce(new Sim({ ...row, clock: row.clock * 4 + timeUp }, { upgrades: ups }), skill, k * 1009 + s);
          t.push(res.won ? res.seconds : Infinity);
        }
        return t.sort((a, b) => a - b);
      });
      const screen = Math.ceil(q(times[1], 0.72));
      const share = (t: number[]) => t.filter((x) => x <= screen).length / t.length;
      const [low, mid, high] = times.map(share);
      const ok = screen >= 45 && screen <= 60 && low <= 0.7 && high >= 0.95;
      results.push({ density, goalAdd, seed, screen, low, mid, high, ok, row: { ...row, clock: screen - timeUp } });
      const pct = (x: number) => `${(x * 100).toFixed(0)}%`.padStart(4);
      console.log(`level ${level} seed ${seed} density ${density} goal +${goalAdd}: screen ${screen} s (row ${screen - timeUp}) | low ${pct(low)} mid ${pct(mid)} high ${pct(high)}${ok ? '  MEETS ALL' : ''}`);
    }
  }
}
// The best: meets every target, then the high bot's margin, then the screen clock nearest the band's middle.
const best = [...results].sort((a, b) => Number(b.ok) - Number(a.ok) || b.high - a.high || Math.abs(a.screen - 52) - Math.abs(b.screen - 52))[0];
console.log(`BEST ${JSON.stringify(best.row)}`);
