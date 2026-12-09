// How much of each level's lane length lies under a patch, by patch type, sampled every 0.25 m along each lane; level
// 6 also lists its crossings, patches and lanes (TOR-T12 chat 9, before the lanes are re-laid, TOR-T12-Q38).
// Run: node tools/lanes_under.ts. One lane checked by hand: level 6's (13,8)->(13,20) lies under the field
// [12,2..18,14] from z 8 to 14, and the script gives 6.0 m.
import { LEVELS } from '../src/sim/levels.ts';
import { levelLayout } from '../src/sim/place.ts';
for (const row of LEVELS) {
  const L = levelLayout(row);
  let total = 0, under = 0;
  const byType: Record<string, number> = {};
  const crossings: string[] = [];
  L.lanes.forEach((l, li) => {
    const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
    const n = Math.max(1, Math.round(len / 0.25));
    total += len;
    const hit = new Map<number, number>();
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const x = l.x0 + (l.x1 - l.x0) * t, z = l.z0 + (l.z1 - l.z0) * t;
      const pi = L.patches.findIndex((p) => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1);
      if (pi >= 0) { under += len / n; hit.set(pi, (hit.get(pi) ?? 0) + len / n); byType[L.patches[pi].type] = (byType[L.patches[pi].type] ?? 0) + len / n; }
    }
    for (const [pi, m] of hit) if (m > 1.5) crossings.push(`lane${li}(${len.toFixed(0)}m)x${L.patches[pi].type}:${m.toFixed(1)}m`);
  });
  console.log(`L${row.id} half=${row.half} patches=${L.patches.length} lanes=${L.lanes.length} laneLen=${total.toFixed(0)}m under=${under.toFixed(0)}m (${(100 * under / total).toFixed(0)}%) byType=${JSON.stringify(Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, +v.toFixed(0)])))}`);
  if (row.id === 6) { console.log('  crossings>1.5m:', crossings.join(' ')); console.log('  patches:', L.patches.map((p) => `${p.type}[${p.x0.toFixed(0)},${p.z0.toFixed(0)}..${p.x1.toFixed(0)},${p.z1.toFixed(0)}]`).join(' ')); console.log('  lanes:', L.lanes.map((l) => `(${l.x0.toFixed(0)},${l.z0.toFixed(0)})->(${l.x1.toFixed(0)},${l.z1.toFixed(0)})`).join(' ')); }
}
