// TOR-T37 research: every bot run's time to win with no clock, per level and skill, for two upgrade sets:
// "exp" = the level's expected start size and speed (time 0: with no clock the time upgrade changes nothing),
// "none" = no upgrades (a fresh player or a ?level= link). Writes JSON for stars_rules.ts.
// Run: node win_times.ts <projectRoot> <levelFrom> <levelTo> <seeds> <out.json>
const [root, lo, hi, seedsArg, out] = process.argv.slice(2);
const u = (p: string) => `file:///${root}/${p}`;
const { playOnce, SKILLS } = await import(u('src/bot/bot.ts'));
const { LEVELS } = await import(u('src/sim/levels.ts'));
const { Sim } = await import(u('src/sim/sim.ts'));
const { expectedUpgrades } = await import(u('src/meta/economy.ts'));
const { writeFileSync } = await import('node:fs');
const seeds = Number(seedsArg);
const started = Date.now();
const res: Record<string, Record<string, Record<string, number[]>>> = {};
for (const row of LEVELS.filter((r: any) => r.id >= Number(lo) && r.id <= Number(hi))) {
  const e = expectedUpgrades(row.id);
  const sets = { exp: { startSize: e.startSize, speed: e.speed, time: 0 }, none: { startSize: 0, speed: 0, time: 0 } };
  res[row.id] = {};
  for (const [name, ups] of Object.entries(sets)) {
    res[row.id][name] = {};
    SKILLS.forEach((skill: any, s: number) => {
      const t: number[] = [];
      // The same seeds as the fit (seed * 1009 + s), so "exp" mid p90 should match the table's 3-star time.
      for (let seed = 1; seed <= seeds; seed++) {
        const r = playOnce(new Sim({ ...row, clock: 9999 }, { upgrades: ups }), skill, seed * 1009 + s);
        t.push(r.won ? r.seconds : -1);
      }
      res[row.id][name][skill.name] = t;
    });
  }
  console.log(`level ${row.id} done at ${((Date.now() - started) / 1000).toFixed(0)} s`);
}
writeFileSync(out, JSON.stringify(res));
console.log(`wrote ${out}`);
