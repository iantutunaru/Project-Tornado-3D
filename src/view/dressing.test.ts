// The dressing's plan (TOR-T12-Q36, Q42): the fixed props never on a lane or a thing and where Q42 puts them; the
// switch's levels; the same plan for the same level. What grows has tests of its own (woods, fillers, hedges). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type Lane, type PatchRect } from '../sim/place.ts';
import { radiusOf, TUNING } from '../sim/tuning.ts';
import { laneWidth } from './ground.ts';
import { FIXED, planFixed, planGreen } from './dressing.ts';
import type { Clear } from './scenery.ts';

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}

/** How far a point is outside a rectangle (0 inside). */
const offRect = (x: number, z: number, p: PatchRect) => Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.z0 - z, 0, z - p.z1));

const field: PatchRect = { type: 'field', x0: -6, z0: -6, x1: 6, z1: 6, fx: 0, fz: 1 };
const yard: PatchRect = { type: 'yard', x0: 12, z0: -20, x1: 22, z1: -10, fx: 0, fz: 1 };
const lane: Lane = { x0: 0, z0: 6, x1: 0, z1: 30, cls: 'branch' };
const crate: Clear = { x: 16, z: -15, r: 0.8 };
const W = { patches: [field, yard], lanes: [lane] };

test('the switch: none at 0, about half the plants at 1 of those at 2', () => {
  assert.deepEqual(planGreen(3, 30, W, [crate], 0), []);
  assert.deepEqual(planFixed(3, 30, W, [crate], 0), []);
  const full = planGreen(3, 30, W, [crate], 2).length;
  const half = planGreen(3, 30, W, [crate], 1).length;
  assert.ok(half > full * 0.35 && half < full * 0.65, `dress 1 ${half} against dress 2 ${full}`);
});

test('on the Farm levels the fixed props keep off the lanes and things, and in their plots', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: radiusOf(TUNING, o.kind) }));
    const fixed = planFixed(row.seed, row.half, L, things, 2);
    for (const f of fixed) {
      const at = `level ${row.id}: ${f.model} at (${f.x.toFixed(1)}, ${f.z.toFixed(1)})`;
      for (const l of L.lanes) assert.ok(distToSegment(f.x, f.z, l.x0, l.z0, l.x1, l.z1) > laneWidth(l) / 2, `${at} on a lane`);
      for (const t of things) assert.ok(Math.hypot(f.x - t.x, f.z - t.z) > t.r, `${at} on a thing`);
      const home = f.model === FIXED.well.model ? 'farmstead' : f.model === FIXED.trough.model ? 'yard'
        : f.model === FIXED.bench.model ? 'housePlot' : null;
      if (home) assert.ok(L.patches.some((p) => p.type === home && offRect(f.x, f.z, p) === 0), `${at} outside every ${home}`);
      else assert.ok(L.patches.every((p) => offRect(f.x, f.z, p) > 0), `${at} inside a plot`);
    }
    const crossings = L.lanes.filter((l) => l.cls === 'branch').length;
    assert.equal(fixed.filter((f) => f.model === FIXED.sign.model).length, crossings, `level ${row.id}: a signpost at each crossing`);
    // Level 6 has a farmstead, yards and house plots: each gets its prop.
    if (row.id === 6) {
      for (const [type, model] of [['farmstead', FIXED.well.model], ['yard', FIXED.trough.model], ['housePlot', FIXED.bench.model]] as const) {
        const plots = L.patches.filter((p) => p.type === type).length;
        const props = fixed.filter((f) => f.model === model).length;
        assert.ok(props >= plots - 1 && props <= plots, `level 6: ${props} ${model} for ${plots} ${type}`);
      }
      assert.ok(fixed.some((f) => f.model === FIXED.pole.model), 'level 6: power poles along the main road');
    }
  }
});

test('the same level gives the same dressing', () => {
  const row = LEVELS[5];
  const L = levelLayout(row);
  assert.deepEqual(planGreen(row.seed, row.half, L, [], 2), planGreen(row.seed, row.half, L, [], 2));
  assert.deepEqual(planFixed(row.seed, row.half, L, [], 1), planFixed(row.seed, row.half, L, [], 1));
});
