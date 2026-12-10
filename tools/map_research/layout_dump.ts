// Dumps each Farm level's layout (patches, lanes, things with class) to JSON for the plan drawings and the diagnosis.
// Run from the project root: node tools/map_research/layout_dump.ts <out.json>
import { writeFileSync } from 'node:fs';
import { KINDS } from '../../src/sim/kinds.ts';
import { LEVELS } from '../../src/sim/levels.ts';
import { layout } from '../../src/sim/place.ts';
const out = LEVELS.map((row) => {
  const L = layout(row);
  return {
    id: row.id, half: row.half, goal: row.goal.needs.map((n) => n.kind),
    patches: L.patches, lanes: L.lanes, windbreak: L.windbreak,
    things: L.objects.map((o) => ({ k: KINDS[o.kind].id, c: KINDS[o.kind].cls, x: +o.x.toFixed(2), z: +o.z.toFixed(2), yaw: +(o.yaw ?? 0).toFixed(3) })),
  };
});
writeFileSync(process.argv[2], JSON.stringify(out));
console.log('levels', out.length);
