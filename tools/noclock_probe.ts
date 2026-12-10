// The test bots on levels 1 to 10 under the game's pull with no clock (99 min), with the upgrades expected per level:
// wins, median, 90th percentile and longest time per skill (TOR-T19, Done when 4). Usage:
// node tools/noclock_probe.ts [seeds, default 20] [longest rise, seconds, default the game's]
import { playOnce, SKILLS } from '../src/bot/bot.ts';
import { buildUpgrades } from '../src/meta/economy.ts';
import { LEVELS } from '../src/sim/levels.ts';
import { levelLayout } from '../src/sim/place.ts';
import { Sim } from '../src/sim/sim.ts';
import { TUNING } from '../src/sim/tuning.ts';

const [seedsArg, riseArg] = process.argv.slice(2);
const seeds = Number(seedsArg ?? 20);
const rise = Number(riseArg ?? TUNING.pull.rise);
if (!(seeds >= 1) || !(rise >= 0)) throw new Error('usage: node tools/noclock_probe.ts [seeds] [longest rise, s]');
const tuning = { ...TUNING, pull: { ...TUNING.pull, rise } };
for (const table of LEVELS.slice(0, 10)) {
  const row = { ...table, clock: 99 * 60 };
  const objects = levelLayout(row).objects;
  const parts = [`L${row.id}`];
  for (const skill of SKILLS) {
    const times: number[] = [];
    let won = 0;
    for (let s = 1; s <= seeds; s++) {
      const sim = new Sim(row, { objects, tuning, upgrades: buildUpgrades(row.id, false) });
      const r = playOnce(sim, skill, s);
      if (r.won) { won++; times.push(r.seconds); }
    }
    times.sort((a, b) => a - b);
    const med = times.length ? times[Math.floor(times.length / 2)] : NaN;
    const p90 = times.length ? times[Math.floor(times.length * 0.9)] : NaN;
    parts.push(`${skill.name} ${won}/${seeds} med ${med.toFixed(1)} p90 ${p90.toFixed(1)} max ${(times.at(-1) ?? NaN).toFixed(1)}`);
  }
  console.log(parts.join(' | '));
}
