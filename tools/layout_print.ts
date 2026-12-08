// Prints each level's layout (TOR-T10): things and patches placed, each goal kind's count, how many stand inside the
// 9 m circle and in sight from the start (src/sim/sight.ts), the nearest, every kind's count, and rule 7's budget
// errors. Run: node tools/layout_print.ts
import { KINDS, kindIndex } from '../src/sim/kinds.ts';
import { LEVELS } from '../src/sim/levels.ts';
import { layout, layoutErrors } from '../src/sim/place.ts';
import { inSight } from '../src/sim/sight.ts';
for (const row of LEVELS) {
  try {
    const t0 = performance.now();
    const L = layout(row);
    const c: Record<string, number> = {};
    for (const o of L.objects) c[KINDS[o.kind].id] = (c[KINDS[o.kind].id] ?? 0) + 1;
    const goal = row.goal.needs.map((n) => {
      const k = kindIndex(n.kind);
      const g = L.objects.filter((o) => o.kind === k);
      const near = g.filter((o) => Math.hypot(o.x, o.z) <= 9).length;
      const sight = g.filter((o) => inSight(o.x, o.z, 9)).length;
      const nearest = Math.min(...g.map((o) => Math.hypot(o.x, o.z))).toFixed(1);
      return `${n.kind} ${g.length}/${n.n} in9m ${near} sight ${sight} nearest ${nearest}`;
    });
    console.log(`L${row.id} ${(performance.now() - t0).toFixed(0)}ms n=${L.objects.length} patches=${L.patches.length} lanes=${L.lanes.length} | ${goal.join(' ; ')} | ${JSON.stringify(c)} ${layoutErrors(row, L.objects).join('; ')}`);
  } catch (e) { console.log(`L${row.id} ERROR ${(e as Error).message}`); }
}
