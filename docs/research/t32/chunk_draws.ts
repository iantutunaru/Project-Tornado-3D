// Scratch: how many (kind:variant, 32 m chunk) groups each level's things would make if chunked like the scenery,
// against today's one group per kind:variant. Run from the project root.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const root = process.cwd();
const { LEVELS } = await import(pathToFileURL(root + '/src/sim/levels.ts').href);
const { Sim } = await import(pathToFileURL(root + '/src/sim/sim.ts').href);
const { KINDS } = await import(pathToFileURL(root + '/src/sim/kinds.ts').href);
const json = JSON.parse(readFileSync(root + '/art/synty-converted/farm_kinds.json', 'utf8'));
const variants = new Map<string, number>();
for (const m of json.models) if (m.role === 'kind') variants.set(m.kind, (variants.get(m.kind) ?? 0) + 1);
for (const row of LEVELS) {
  const sim = new Sim({ ...row, clock: 600 }, {});
  const keys = new Set<string>(); const chunked = new Set<string>();
  for (let i = 0; i < sim.kind.length; i++) {
    const id = KINDS[sim.kind[i]].id; const v = i % (variants.get(id) ?? 1);
    keys.add(`${id}:${v}`);
    chunked.add(`${id}:${v}@${Math.floor(sim.ox[i] / 32)},${Math.floor(sim.oz[i] / 32)}`);
  }
  console.log(`level ${row.id}: things ${sim.kind.length}, groups now ${keys.size}, chunked ${chunked.size}`);
}
