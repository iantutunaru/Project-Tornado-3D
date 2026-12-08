// The race batch (TOR-T05 Done when 3; rules.md section 7): the player's place by bot skill and A/B arm, on the race
// module itself (src/race/race.ts), so it measures the rules the game runs. The player plays the levels in order from
// the level the race opens on, winning each try at its skill's rate from a bite batch (a fail replays the level); the
// rivals move by the module's own rules and table. The window never runs out here (a minute a level).
//
// Run: node tools/race_batch.ts --rates a.json[,b.json...] [--races 20000] [--seed-start 1] [--starts 2,5,8] [--out r.json]
//   --rates: bite batch --out files (`npm run bite -- --out`), their cells merged; the expected-upgrade cells give the
//   rivals' table (low and middle) and the player's chance per skill. Past the last level its rate repeats.
// Prints a table per start level: each skill and arm, the share of races at each place and the levels finished.
import { readFileSync, writeFileSync } from 'node:fs';
import { levelEnded, waitingState, type Arm, type WinTable } from '../src/race/race.ts';
import { rng } from '../src/sim/rng.ts';

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const ratesArg = opt('--rates');
if (!ratesArg) {
  console.error('race_batch: --rates <bite batch --out files, comma separated> is needed');
  process.exit(2);
}
const races = Number(opt('--races') ?? 20000);
const seedFrom = Number(opt('--seed-start') ?? 1);
const starts = (opt('--starts') ?? '2,5,8').split(',').map(Number);

interface Cell { level: number; skill: string; upgrades: string; wins: number; runs: number }
const cells: Cell[] = ratesArg.split(',').flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')) as { cells: Cell[] }).cells)
  .filter((c) => c.upgrades === 'expected');
const levels = [...new Set(cells.map((c) => c.level))].sort((a, b) => a - b);
levels.forEach((l, i) => { if (l !== i + 1) throw new Error(`race_batch: the rates miss level ${i + 1}`); });
const rates = (skill: string) => levels.map((l) => {
  const c = cells.find((x) => x.level === l && x.skill === skill);
  if (!c) throw new Error(`race_batch: no ${skill} cell for level ${l}`);
  return c.wins / c.runs;
});
const table: WinTable = { low: rates('low'), mid: rates('mid') };
const SKILLS = ['low', 'mid', 'high'];
const player = Object.fromEntries(SKILLS.map((s) => [s, rates(s)])) as Record<string, number[]>;
const chanceOf = (skill: string, level: number) => player[skill][Math.min(level, levels.length) - 1];
const PRIZES = [3, 2, 1];
const T0 = Date.UTC(2026, 11, 8);

interface Row { start: number; skill: string; arm: Arm; places: number[]; finished: number }
const rows: Row[] = [];
const began = Date.now();
for (const start of starts) {
  for (const skill of SKILLS) {
    for (const arm of ['A', 'B'] as const) {
      const r = rng(seedFrom * 7919 + start * 131 + SKILLS.indexOf(skill) * 17 + (arm === 'B' ? 1 : 0));
      const places = [0, 0, 0, 0, 0];
      let finished = 0;
      for (let k = 0; k < races; k++) {
        let now = T0 + (seedFrom + k) * 1000;
        // The win that opens the race, on the level before the start.
        let s = levelEnded(waitingState(arm), start - 1, true, now, table, PRIZES, arm).state;
        let level = start;
        while (s.status === 'running' && s.finished < 500) {
          now += 60_000;
          const won = r() < chanceOf(skill, level);
          s = levelEnded(s, level, won, now, table, PRIZES, arm).state;
          if (won) level++;
        }
        if (!s.result) throw new Error('race_batch: a race did not end in 500 levels');
        places[s.result.place - 1]++;
        finished += s.finished;
      }
      rows.push({ start, skill, arm, places: places.map((p) => p / races), finished: finished / races });
    }
  }
}

const pct = (x: number) => (x * 100).toFixed(1).padStart(5);
console.log(`Race batch: ${races} races a cell, seeds from ${seedFrom}, ${((Date.now() - began) / 1000).toFixed(1)} s; rates from ${ratesArg}`);
for (const start of starts) {
  console.log(`\nRace opens on level ${start} | skill arm |   1st   2nd   3rd   4th   5th | levels finished`);
  for (const row of rows.filter((x) => x.start === start)) {
    console.log(`                     | ${row.skill.padEnd(4)}  ${row.arm}  | ${row.places.map(pct).join(' ')} | ${row.finished.toFixed(2)}`);
  }
}
const out = opt('--out');
if (out) writeFileSync(out, JSON.stringify({ races, seedFrom, rates: ratesArg, rows }, null, 1));
