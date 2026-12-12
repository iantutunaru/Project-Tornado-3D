// TOR-T32 chat 6: which size step each level is won at by the test bot, three skills, with no upgrades and with the
// upgrades expected per level, and how many things still stand when step 5 is first reached. Run from the project root:
// node docs/research/t32/steps.ts [--seeds 40] [--levels 1-20]. Prints one line a level and skill.
import { Bot, SKILLS } from '../../../src/bot/bot.ts';
import { expectedUpgrades } from '../../../src/meta/economy.ts';
import { LEVELS } from '../../../src/sim/levels.ts';
import { Sim } from '../../../src/sim/sim.ts';

const args = process.argv.slice(2);
const opt = (n: string): string | undefined => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const seeds = Number(opt('--seeds') ?? 40);
const [lo, hi] = (opt('--levels') ?? '1-20').split('-').map(Number);
const NAMES = ['low', 'mid', 'high'];
for (const row of LEVELS.filter((r) => r.id >= lo && r.id <= (hi ?? lo))) {
  for (const [ups, name] of [[null, 'none'], [expectedUpgrades(row.id), 'plan']] as const) {
    const parts: string[] = [];
    for (const [s, skill] of SKILLS.entries()) {
      const ends = [0, 0, 0, 0, 0, 0];
      let won = 0; let at5 = 0; let standing5 = 0; const total = new Sim({ ...row, clock: 99 * 60 }).alive.length;
      for (let seed = 1; seed <= seeds; seed++) {
        const sim = new Sim({ ...row, clock: 99 * 60 }, ups ? { upgrades: ups } : {});
        const bot = new Bot(sim, skill, seed * 1009 + s);
        let seen5 = false;
        while (sim.phase !== 'won' && sim.phase !== 'failed' && sim.tick < 300 * 60) {
          bot.think();
          sim.update();
          if (!seen5 && sim.step >= 5) { seen5 = true; at5++; standing5 += sim.alive.reduce((a, b) => a + b, 0); }
        }
        if (sim.phase === 'won') won++;
        ends[sim.step]++;
      }
      parts.push(`${NAMES[s]}: won ${won}/${seeds}, ends at step ${ends.map((n, k) => n ? `${k}x${n}` : '').filter(Boolean).join(' ')}, step 5 reached ${at5}${at5 ? `, ${Math.round(standing5 / at5)} of ${total} things left then` : ''}`);
    }
    console.log(`L${row.id} ups ${name} | ${parts.join(' | ')}`);
  }
}
