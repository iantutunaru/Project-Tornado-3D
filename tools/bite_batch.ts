// The bite batch (TOR-T04 Done when 2; TOR-T02-Q18, Q12; TOR-T04-Q11): the test bot plays every level at three
// skills over many seeds, with no upgrades and with the upgrades a player is expected to own at that level
// (src/meta/economy.ts, expectedUpgrades), and the result is checked against the clock's bite targets (rules.md 5):
//   levels 1 to 3, no upgrades: the middle bot always wins;
//   from level 6, expected upgrades: the middle bot wins 60 to 85%, the low bot fails at least 30%, the high bot
//   wins at least 95%.
// A seed here is the bot's own random stream; each level's layout is fixed by its row's seed, as the player sees it.
//
// Run: node tools/bite_batch.ts [--seeds 200] [--seed-start 1] [--levels 1-10] [--table rows.json] [--out result.json]
//        [--upgrade startFill,speed,time]   (other upgrade strengths per level than tuning.ts, to tune them)
//      node tools/bite_batch.ts --dump-table > rows.json     (the level table as JSON, to edit a scratch copy)
//      node tools/bite_batch.ts --fit [--seeds 200] [--seed-start 1]   (time to win per skill; the clock to set,
//        with the expected upgrades: the row's clock is the fitted time less the time upgrade's seconds)
// Exit code 1 when a target fails.
import { readFileSync, writeFileSync } from 'node:fs';
import { playOnce, SKILLS } from '../src/bot/bot.ts';
import { LEVELS, type LevelRow } from '../src/sim/levels.ts';
import { Sim } from '../src/sim/sim.ts';
import { expectedUpgrades } from '../src/meta/economy.ts';
import { NO_UPGRADES, TUNING, type Tuning, type Upgrades } from '../src/sim/tuning.ts';

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

if (args.includes('--dump-table')) {
  process.stdout.write(JSON.stringify(LEVELS, null, 1) + '\n');
  process.exit(0);
}

const seeds = Number(opt('--seeds') ?? 200);
const seedFrom = Number(opt('--seed-start') ?? 1);
const table: LevelRow[] = opt('--table') ? JSON.parse(readFileSync(opt('--table')!, 'utf8')) : [...LEVELS];
const [lo, hi] = (opt('--levels') ?? `1-${table.length}`).split('-').map(Number);
const rows = table.filter((r) => r.id >= lo && r.id <= (hi ?? lo));
const up = opt('--upgrade')?.split(',').map(Number);
const tuning: Tuning = up ? { ...TUNING, upgrade: { startFill: up[0], speed: up[1], time: up[2] } } : TUNING;

type UpSet = 'none' | 'expected';
const upsFor = (level: number, set: UpSet): Upgrades => (set === 'none' ? NO_UPGRADES : expectedUpgrades(level));
const upText = (u: Upgrades) => `${u.startSize}/${u.speed}/${u.time}`;
interface Cell { level: number; skill: string; upgrades: UpSet; wins: number; runs: number; meanLeft: number; meanSeconds: number }

/** Wilson 95% interval for a share. */
function wilson(k: number, n: number): [number, number] {
  const z = 1.96;
  const p = k / n;
  const den = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}

const q = (a: number[], p: number) => a[Math.min(a.length - 1, Math.floor(p * a.length))];

// --fit: each skill's time to win with no clock, and the clock the targets ask for (TOR-T04 run log): levels 1 to 3
// get 1.4 times the middle bot's slowest run, rounded up to 5 s (it always wins); levels 4 and 5 the middle bot's
// 90th percentile (a ramp); from level 6 its 72nd percentile, the middle of the 60 to 85% band. Prints only: the
// clocks go into src/sim/levels.ts by hand, and a batch on fresh seeds confirms them.
if (args.includes('--fit')) {
  const seedStart = Number(opt('--seed-start') ?? 1);
  for (const row of rows) {
    // Levels 1 to 3 are fitted with no upgrades (the middle bot always wins them, upgrades or not); from level 4 with
    // the expected upgrades (TOR-T04-Q11).
    const fitUps = row.id <= 3 ? NO_UPGRADES : expectedUpgrades(row.id);
    const extra = tuning.upgrade.time * fitUps.time;
    const times = SKILLS.map((skill, s) => {
      const t: number[] = [];
      for (let seed = seedStart; seed < seedStart + seeds; seed++) {
        const res = playOnce(new Sim({ ...row, clock: 9999 }, { upgrades: fitUps, tuning }), skill, seed * 1009 + s);
        t.push(res.won ? res.seconds : Infinity);
      }
      return t.sort((a, b) => a - b);
    });
    const mid = times[1];
    const clock = row.id <= 3 ? Math.ceil((mid[mid.length - 1] * 1.4) / 5) * 5 : Math.ceil(q(mid, row.id <= 5 ? 0.9 : 0.72));
    const share = (t: number[]) => t.filter((x) => x <= clock).length / t.length;
    const desc = times.map((t, s) => `${SKILLS[s].name} p50 ${q(t, 0.5).toFixed(1)} p95 ${q(t, 0.95).toFixed(1)} wins ${(share(t) * 100).toFixed(0)}%`);
    console.log(`level ${row.id}: upgrades ${upText(fitUps)}, clock on screen ${clock} s, row clock ${clock - extra} s | ${desc.join(' | ')}`);
  }
  process.exit(0);
}

const started = Date.now();
const cells: Cell[] = [];
for (const row of rows) {
  for (const upgrades of ['none', 'expected'] as const) {
    for (let s = 0; s < SKILLS.length; s++) {
      const skill = SKILLS[s];
      let wins = 0;
      let left = 0;
      let secs = 0;
      for (let seed = seedFrom; seed < seedFrom + seeds; seed++) {
        const sim = new Sim(row, { upgrades: upsFor(row.id, upgrades), tuning });
        const res = playOnce(sim, skill, seed * 1009 + s);
        if (res.won) { wins++; left += res.secondsLeft; }
        secs += res.seconds;
      }
      cells.push({ level: row.id, skill: skill.name, upgrades, wins, runs: seeds, meanLeft: wins ? left / wins : 0, meanSeconds: secs / seeds });
    }
  }
}

// The check.
interface Verdict { level: number; target: string; got: string; pass: boolean; borderline: boolean }
const verdicts: Verdict[] = [];
const get = (level: number, skill: string, upgrades: UpSet) => cells.find((c) => c.level === level && c.skill === skill && c.upgrades === upgrades)!;
const judge = (level: number, skill: string, target: string, lo: number, hi: number, upgrades: UpSet) => {
  const c = get(level, skill, upgrades);
  const p = c.wins / c.runs;
  const [a, b] = wilson(c.wins, c.runs);
  verdicts.push({ level, target, got: `${(p * 100).toFixed(1)}% won (95%: ${(a * 100).toFixed(0)} to ${(b * 100).toFixed(0)})`,
    pass: p >= lo && p <= hi, borderline: (a < lo && b >= lo) || (a <= hi && b > hi) });
};
for (const row of rows) {
  if (row.id <= 3) judge(row.id, 'mid', 'no upgrades: mid always wins', 1, 1, 'none');
  if (row.id >= 6) {
    judge(row.id, 'mid', 'expected upgrades: mid wins 60 to 85%', 0.6, 0.85, 'expected');
    judge(row.id, 'low', 'expected upgrades: low fails at least 30%', 0, 0.7, 'expected');
    judge(row.id, 'high', 'expected upgrades: high wins at least 95%', 0.95, 1, 'expected');
  }
}

const pct = (c: Cell) => `${((c.wins / c.runs) * 100).toFixed(0).padStart(3)}%`;
const lines: string[] = [];
lines.push(`Upgrade strengths per level: start fill ${tuning.upgrade.startFill}, speed +${tuning.upgrade.speed}, time +${tuning.upgrade.time} s`);
lines.push(`Bite batch: ${rows.length} levels x ${SKILLS.length} skills x 2 upgrade sets x ${seeds} seeds, ${((Date.now() - started) / 1000).toFixed(1)} s`);
lines.push('');
lines.push('level | row clock | expected upgrades (start/speed/time) | none: low  mid  high | expected: low  mid  high | mid secs left when won (expected)');
for (const row of rows) {
  const c = (sk: string, up: UpSet) => cells.find((x) => x.level === row.id && x.skill === sk && x.upgrades === up)!;
  lines.push(`${String(row.id).padStart(5)} | ${String(row.clock).padStart(9)} | ${upText(expectedUpgrades(row.id)).padStart(5)} | ${pct(c('low', 'none'))} ${pct(c('mid', 'none'))} ${pct(c('high', 'none'))} | ${pct(c('low', 'expected'))} ${pct(c('mid', 'expected'))} ${pct(c('high', 'expected'))} | ${c('mid', 'expected').meanLeft.toFixed(1).padStart(5)}`);
}
lines.push('');
for (const v of verdicts) lines.push(`${v.pass ? 'PASS' : 'FAIL'}${v.borderline ? ' (borderline)' : ''}  level ${v.level}: ${v.target}: ${v.got}`);
const failed = verdicts.filter((v) => !v.pass).length;
lines.push('');
lines.push(failed ? `FAIL: ${failed} of ${verdicts.length} targets missed` : `PASS: all ${verdicts.length} targets met`);
process.stdout.write(lines.join('\n') + '\n');

const out = opt('--out');
if (out) writeFileSync(out, JSON.stringify({ seeds, rows: rows.map((r) => r.id), cells, verdicts }, null, 1));
process.exit(failed ? 1 : 0);
