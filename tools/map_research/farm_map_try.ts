// The ten Farm levels through farmMap() before place.ts uses it (TOR-T21 chat 2): each row's holdings as drafted here,
// their sizes from the real templates; prints cover, unplaced rows and rings past 48 m, writes the maps as JSON.
// Goes once the rows themselves carry their holdings. Run: node tools/map_research/farm_map_try.ts <out.json>
import { writeFileSync } from 'node:fs';
import { farmMap, type Lot, type LotRole } from '../../src/sim/farmMap.ts';
import { LEVELS, type PatchType } from '../../src/sim/levels.ts';
import { planOf } from '../../src/sim/place.ts';
import { rng } from '../../src/sim/rng.ts';

const T: Record<string, PatchType> = { y: 'yard', m: 'machineYard', h: 'housePlot', g: 'greenhouseRow' };
/** Per level: road B's crossings, the patch up the screen or the trail, the holdings (small to big, a letter a patch). */
const DRAFT: Record<number, { roads?: number[]; up?: string; trail?: string; hamlet?: number; hold: string[] }> = {
  1: { hold: [] }, 2: { up: 'y', hold: ['y', 'y'] }, 3: { hold: ['y'] }, 4: { roads: [24], up: 'm', hold: ['y', 'ym', 'y'] },
  5: { roads: [-26], up: 'h', hold: ['yh', 'mh', 'yh', 'm'] },
  6: { roads: [32], trail: 'my', hold: ['ymh', 'ymh', 'ymh', 'ymh', 'h', 'h', 'h'] },
  7: { roads: [-22], hold: ['ym', 'ym', 'ym', 'm', 'm'] }, 8: { hamlet: 5, hold: ['ym', 'ym', 'y'] },
  9: { roads: [-34], up: 'g', hold: ['yg', 'mg', 'ymh', 'y', 'y'] },
  10: { roads: [40], trail: 'my', hold: ['ymh', 'mh', 'ymh', 'mh', 'yg'] },
};
const out = LEVELS.map((row) => {
  const d = DRAFT[row.id];
  const lots: Lot[] = [];
  let seed = row.seed;
  const add = (type: PatchType, role: LotRole, holding?: number) => {
    const p = planOf(type, seed++, type === 'farmstead' && row.id === 10 ? { silo: [1, 1] } : {});
    const field = type === 'field' || type === 'fencedField';
    lots.push({ type, role, holding, w: field ? 9.5 : p.w + 2, d: field ? 8 : p.d + 2 });
  };
  add(row.patches[0].type, 'start');
  if (d.trail) { add('farmstead', 'farmstead'); for (const c of d.trail) add(T[c], 'trail'); }
  if (d.up) add(T[d.up], 'up');
  for (let k = 0; k < (d.hamlet ?? 0); k++) add('housePlot', 'hamlet');
  d.hold.forEach((h, k) => { for (const c of h) add(T[c], 'holding', k + 1); });
  for (const p of row.patches.slice(1)) if (p.type === 'field' || p.type === 'fencedField') for (let k = 0; k < (p.n ?? 1); k++) add(p.type, 'field');
  try {
    const m = farmMap({ half: row.half, roads: d.roads, spread: row.spread, lots }, rng(row.seed));
    const cover = m.plots.reduce((a, p) => a + (p.x1 - p.x0) * (p.z1 - p.z0), 0) / (2 * row.half) ** 2;
    const far = m.plots.filter((p) => p.holding > 0).map((p) => Math.round(Math.hypot((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2)));
    console.log(`L${row.id} cover ${(100 * cover).toFixed(0)}%, fields to lift nothing from ${m.plots.filter((p) => p.lot < 0).length}, holdings' plots at ${far.join(' ')} m`);
    return { id: row.id, half: row.half, ...m };
  } catch (e) { console.log(`L${row.id} ${(e as Error).message}`); return { id: row.id, half: row.half, plots: [], lanes: [], windbreak: [] }; }
});
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out));
