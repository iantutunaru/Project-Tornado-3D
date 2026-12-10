// TOR-T26: three real runs of the test bot as timed sound moments, for the listening page (art/sheets/TOR-T26-sounds.html):
// what a level sounds like is judged on the lifts a level really has, not on an even beat.
//
//   node art/audio/page_runs.ts > <file>.json
//
// Each run: the middle bot with the upgrades the price plan expects, the level's own clock. Times are seconds from the
// first tick. Moments: lift (c: size class, k: kind), step, wobble, drop, bump, goal (a goal kind finished), won, failed;
// `hum` holds the spans in which something rises in the beam.
import { Bot, SKILLS } from '../../src/bot/bot.ts';
import { buildUpgrades } from '../../src/meta/economy.ts';
import { KINDS } from '../../src/sim/kinds.ts';
import { LEVELS } from '../../src/sim/levels.ts';
import { levelLayout } from '../../src/sim/place.ts';
import { Sim } from '../../src/sim/sim.ts';
import { TICKS_PER_SECOND } from '../../src/sim/tuning.ts';

interface Moment { t: number; e: string; c?: number; k?: string; step?: number }
const skill = SKILLS.find((s) => s.name === 'mid')!;

function run(level: number, seed: number) {
  const row = LEVELS[level - 1];
  const sim = new Sim(row, { record: true, upgrades: buildUpgrades(level, false), objects: levelLayout(row).objects });
  const bot = new Bot(sim, skill, seed);
  const moments: Moment[] = [];
  const hum: [number, number][] = [];
  const done = new Set<number>();
  let humFrom = -1;
  let n = 0;
  const at = () => +(n / TICKS_PER_SECOND).toFixed(3);
  while (sim.phase !== 'won' && sim.phase !== 'failed' && n < 120 * TICKS_PER_SECOND) {
    bot.think();
    sim.update();
    n++;
    for (const e of sim.events) {
      if (e.t === 'lift') moments.push({ t: at(), e: 'lift', c: sim.cls(e.i), k: KINDS[sim.kind[e.i]].id });
      else if (e.t === 'step') moments.push({ t: at(), e: 'step', step: e.step });
      else if (e.t !== 'start') moments.push({ t: at(), e: e.t });
    }
    sim.events.length = 0;
    sim.goal.forEach((g, i) => {
      if (g.got >= g.n && !done.has(i)) { done.add(i); moments.push({ t: at(), e: 'goal' }); }
    });
    const rising = sim.rise.some((r, i) => r > 0 && sim.alive[i] === 1);
    if (rising && humFrom < 0) humFrom = at();
    if (!rising && humFrom >= 0) { hum.push([humFrom, at()]); humFrom = -1; }
  }
  if (humFrom >= 0) hum.push([humFrom, at()]);
  return { level, seed, seconds: at(), clock: sim.clockSeconds, left: +sim.secondsLeft.toFixed(2), end: sim.phase, moments, hum };
}

const runs = [1, 4, 6].map((level) => run(level, level * 1009));
process.stdout.write(JSON.stringify(runs) + '\n');
