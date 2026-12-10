// The stuck probe (TOR-T20 Done when 4): the test bot plays each level at three skills with the expected upgrades and
// an open clock (the page's `&noclock`, TOR-T09-Q9), and every run is watched for the saucer stuck against a building:
// in contact with walls (`Sim.blocked`) on each of the last second's ticks and moved under a metre over them. A run
// counts as stuck when that lasts past one second; a run not won within the play limit counts as not won.
// A seed here is the bot's own random stream (seed * 1009 + the skill's index, as the bite batch); the layout is the row's.
//
// Run: node tools/stuck_probe.ts [--seeds 200] [--seed-start 1] [--levels 1-10] [--limit 300]
//   (--limit: seconds of play before a run counts as not won.) At 200 seeds, split --levels over parallel processes.
// Exit code 1 when a run is stuck or not won, or when the options leave nothing to run.
import { Bot, SKILLS } from '../src/bot/bot.ts';
import { expectedUpgrades } from '../src/meta/economy.ts';
import { LEVELS } from '../src/sim/levels.ts';
import { Sim } from '../src/sim/sim.ts';
import { TICKS_PER_SECOND } from '../src/sim/tuning.ts';

/** Watches one run tick by tick: `longest` is the longest stretch, in ticks past the first second, that the saucer
 * spent in contact with walls on every tick of the last second and moved under `still` metres over it. */
export class StuckWatch {
  private readonly hx: number[] = [];
  private readonly hz: number[] = [];
  private streak = 0;
  private run = 0;
  longest = 0;
  /** Ticks in contact with walls. */
  contact = 0;
  /** Where the longest stretch was, for the report. */
  where = '';

  private readonly window: number;
  private readonly still: number;

  constructor(window = TICKS_PER_SECOND, still = 1) {
    this.window = window;
    this.still = still;
  }

  /** After each `sim.update()`. */
  tick(sim: Sim): void {
    this.hx.push(sim.x);
    this.hz.push(sim.z);
    this.streak = sim.blocked >= 0 ? this.streak + 1 : 0;
    if (sim.blocked >= 0) this.contact++;
    const n = this.hx.length;
    if (this.streak >= this.window && Math.hypot(sim.x - this.hx[n - 1 - this.window], sim.z - this.hz[n - 1 - this.window]) < this.still) {
      this.run++;
      if (this.run > this.longest) {
        this.longest = this.run;
        this.where = `(${sim.x.toFixed(1)}, ${sim.z.toFixed(1)}) step ${sim.step} at ${(sim.tick / TICKS_PER_SECOND).toFixed(1)} s`;
      }
    } else this.run = 0;
  }

  get stuck(): boolean {
    return this.longest > 0;
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const opt = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const seeds = Number(opt('--seeds') ?? 200);
  const seedFrom = Number(opt('--seed-start') ?? 1);
  const [lo, hi] = (opt('--levels') ?? `1-${LEVELS.length}`).split('-').map(Number);
  const limit = Number(opt('--limit') ?? 300) * TICKS_PER_SECOND;
  const rows = LEVELS.filter((r) => r.id >= lo && r.id <= (hi ?? lo));
  if (!(seeds >= 1) || !(seedFrom >= 0) || !(limit > 0) || !rows.length) {
    console.log('FAIL: nothing to run: --seeds 1 or more, --seed-start a number, --limit over 0, --levels of the table');
    process.exit(1);
  }
  let failed = 0;
  for (const row of rows) {
    const parts: string[] = [];
    for (const [s, skill] of SKILLS.entries()) {
      let won = 0;
      let stuck = 0;
      let worst = 0;
      let contact = 0;
      let ticks = 0;
      let example = '';
      const times: number[] = [];
      for (let seed = seedFrom; seed < seedFrom + seeds; seed++) {
        const sim = new Sim({ ...row, clock: 99 * 60 }, { upgrades: expectedUpgrades(row.id) });
        const bot = new Bot(sim, skill, seed * 1009 + s);
        const watch = new StuckWatch();
        while (sim.phase !== 'won' && sim.phase !== 'failed' && sim.tick < limit) {
          bot.think();
          sim.update();
          watch.tick(sim);
        }
        contact += watch.contact;
        ticks += sim.tick;
        if (sim.phase === 'won') { won++; times.push(sim.tick / TICKS_PER_SECOND); }
        if (watch.stuck) {
          stuck++;
          if (!example) example = ` (seed ${seed}: ${watch.where})`;
        }
        worst = Math.max(worst, watch.longest);
      }
      failed += seeds - won + stuck;
      times.sort((a, b) => a - b);
      const med = times.length ? times[Math.floor(times.length / 2)].toFixed(1) : '-';
      const worstText = worst ? `, worst 1 + ${(worst / TICKS_PER_SECOND).toFixed(1)} s${example}` : '';
      parts.push(`${skill.name} won ${won}/${seeds}, median ${med} s, contact ${(100 * contact / Math.max(1, ticks)).toFixed(1)}%, stuck ${stuck}${worstText}`);
    }
    console.log(`L${row.id} | ${parts.join(' | ')}`);
  }
  console.log(failed ? `FAIL: ${failed} runs stuck or not won` : 'PASS: every run won, none stuck');
  process.exit(failed ? 1 : 0);
}
