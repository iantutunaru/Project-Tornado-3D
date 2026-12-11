// The bite batch (TOR-T04 Done when 2; TOR-T02-Q18, Q12; TOR-T04-Q11): the test bot plays every level at three
// skills over many seeds, with no upgrades and with the upgrades a player is expected to own at that level
// (src/meta/economy.ts, expectedUpgrades), and the expected-upgrade wins are checked against the bands of each row's
// role, and the screen clocks from level 6 against 25 to 40 s (tools/bands.ts; rules.md section 5, TOR-T06-Q13). The
// no-upgrade columns are information only.
// A seed here is the bot's own random stream; each level's layout is fixed by its row's seed, as the player sees it.
//
// Run: node tools/bite_batch.ts [--seeds 200] [--seed-start 1] [--levels 1-10] [--table rows.json] [--out result.json]
//        [--upgrade startFill,speed,time]   (other upgrade strengths per level than tuning.ts, to tune them)
//      node tools/bite_batch.ts --dump-table > rows.json     (the level table as JSON, to edit a scratch copy)
//      node tools/bite_batch.ts --fit [--seeds 200] [--seed-start 1] [--out fit.json]   (time to win per skill with the
//        expected upgrades; the screen clock each role's fit point asks for, TOR-T10-Q5, and the row's clock: the screen
//        clock less the time upgrade's seconds; each band's verdict at that clock, on the fitting seeds; --out writes each
//        level's clocks, the screen clock its row holds now (`levelClock`) and the middle bot's times for tools/star_table.ts,
//        TOR-T30-Q4)
// Exit code 1 when a target fails.
import { readFileSync, writeFileSync } from 'node:fs';
import { playOnce, SKILLS } from '../src/bot/bot.ts';
import { LEVELS, type LevelRow } from '../src/sim/levels.ts';
import { Sim } from '../src/sim/sim.ts';
import { expectedUpgrades } from '../src/meta/economy.ts';
import { NO_UPGRADES, TUNING, type Tuning, type Upgrades } from '../src/sim/tuning.ts';
import { fitClock, judge, quantile as q, type SkillName, type Verdict } from './bands.ts';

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


// --fit: each skill's time to win with no clock, with the expected upgrades, and the screen clock the row's role asks
// for (tools/bands.ts, fitClock). The clocks go into src/sim/levels.ts by hand, and a batch on fresh seeds confirms them;
// --out writes the fit for tools/star_table.ts.
if (args.includes('--fit')) {
  let missed = 0;
  const fits: { level: number; role: string; screenClock: number; rowClock: number; levelClock: number; mid: { p50: number; p90: number } }[] = [];
  for (const row of rows) {
    const fitUps = expectedUpgrades(row.id);
    const extra = tuning.upgrade.time * fitUps.time;
    const times = SKILLS.map((skill, s) => {
      const t: number[] = [];
      for (let seed = seedFrom; seed < seedFrom + seeds; seed++) {
        const res = playOnce(new Sim({ ...row, clock: 9999 }, { upgrades: fitUps, tuning }), skill, seed * 1009 + s);
        t.push(res.won ? res.seconds : Infinity);
      }
      return t.sort((a, b) => a - b);
    });
    const byName = { low: times[0], mid: times[1], high: times[2] } as Record<SkillName, number[]>;
    const clock = fitClock(row.role, byName);
    const wins = (t: number[]) => ({ wins: t.filter((x) => x <= clock).length, runs: t.length });
    const desc = times.map((t, s) => `${SKILLS[s].name} p50 ${q(t, 0.5).toFixed(1)} p95 ${q(t, 0.95).toFixed(1)} wins ${((wins(t).wins / t.length) * 100).toFixed(0)}%`);
    const vs = judge(row.id, row.role, clock, { low: wins(times[0]), mid: wins(times[1]), high: wins(times[2]) });
    const bad = vs.filter((v) => !v.pass);
    missed += bad.length;
    fits.push({ level: row.id, role: row.role, screenClock: clock, rowClock: clock - extra, levelClock: row.clock + extra, mid: { p50: q(times[1], 0.5), p90: q(times[1], 0.9) } });
    console.log(`level ${row.id} (${row.role}): upgrades ${upText(fitUps)}, clock on screen ${clock} s, row clock ${clock - extra} s | ${desc.join(' | ')}${bad.length ? ' | MISS: ' + bad.map((v) => `${v.target} (${v.got})`).join('; ') : ''}`);
  }
  console.log(missed ? `${missed} band or length checks missed at the fitted clocks` : 'every band and length check met at the fitted clocks');
  const fitOut = opt('--out');
  if (fitOut) writeFileSync(fitOut, JSON.stringify({ seeds, seedFrom, fits }, null, 1));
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

// The check: the expected-upgrade wins against the row's role (tools/bands.ts).
const verdicts: Verdict[] = [];
const get = (level: number, skill: string, upgrades: UpSet) => cells.find((c) => c.level === level && c.skill === skill && c.upgrades === upgrades)!;
for (const row of rows) {
  const w = (sk: SkillName) => ({ wins: get(row.id, sk, 'expected').wins, runs: seeds });
  const screen = row.clock + tuning.upgrade.time * expectedUpgrades(row.id).time;
  verdicts.push(...judge(row.id, row.role, screen, { low: w('low'), mid: w('mid'), high: w('high') }));
}

const pct = (c: Cell) => `${((c.wins / c.runs) * 100).toFixed(0).padStart(3)}%`;
const lines: string[] = [];
lines.push(`Upgrade strengths per level: start fill ${tuning.upgrade.startFill}, speed +${tuning.upgrade.speed}, time +${tuning.upgrade.time} s`);
lines.push(`Bite batch: ${rows.length} levels x ${SKILLS.length} skills x 2 upgrade sets x ${seeds} seeds, ${((Date.now() - started) / 1000).toFixed(1)} s`);
lines.push('');
lines.push('level | role   | screen clock | row clock | expected upgrades (start/speed/time) | none: low  mid  high | expected: low  mid  high | mid secs left when won (expected)');
for (const row of rows) {
  const c = (sk: string, up: UpSet) => cells.find((x) => x.level === row.id && x.skill === sk && x.upgrades === up)!;
  const screen = row.clock + tuning.upgrade.time * expectedUpgrades(row.id).time;
  lines.push(`${String(row.id).padStart(5)} | ${row.role.padEnd(6)} | ${String(screen).padStart(12)} | ${String(row.clock).padStart(9)} | ${upText(expectedUpgrades(row.id)).padStart(5)} | ${pct(c('low', 'none'))} ${pct(c('mid', 'none'))} ${pct(c('high', 'none'))} | ${pct(c('low', 'expected'))} ${pct(c('mid', 'expected'))} ${pct(c('high', 'expected'))} | ${c('mid', 'expected').meanLeft.toFixed(1).padStart(5)}`);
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
