// The dressing's plan (TOR-T12-Q36, Q40, Q42): plants, rocks and fixed props never on a lane, a thing or (plants) a
// plot; no tree in front of a plot or a thing on screen; the switch's levels; the fixed props where Q42 puts them; the
// same plan for the same level. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type Lane, type PatchRect } from '../sim/place.ts';
import { TUNING } from '../sim/tuning.ts';
import { KINDS } from '../sim/kinds.ts';
import { laneWidth } from './ground.ts';
import { FIXED, hides, LOW, planFixed, planGreen, TREES, type Plant } from './dressing.ts';
import type { Clear, Prop } from './scenery.ts';

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}

const PLANTS = new Map<string, Plant>([...TREES, ...LOW].map((p) => [p.model, p]));
const isTree = (p: Prop) => TREES.some((t) => t.model === p.model);
/** How far a point is outside a rectangle (0 inside). */
const offRect = (x: number, z: number, p: PatchRect) => Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.z0 - z, 0, z - p.z1));

/** Checks a green plan against the rules, from the plants' own sizes, not the planner's helpers. */
function checkGreen(plan: Prop[], patches: PatchRect[], lanes: Lane[], things: Clear[], where: string): void {
  for (const g of plan) {
    const p = PLANTS.get(g.model);
    assert.ok(p, `${where}: ${g.model} is not a plant`);
    const r = p.clear * g.scale;
    const at = `${where}: ${g.model} at (${g.x.toFixed(1)}, ${g.z.toFixed(1)})`;
    for (const q of patches) assert.ok(offRect(g.x, g.z, q) >= r, `${at} reaches a ${q.type}`);
    for (const l of lanes) assert.ok(distToSegment(g.x, g.z, l.x0, l.z0, l.x1, l.z1) >= laneWidth(l) / 2 + r, `${at} reaches a lane`);
    for (const t of things) assert.ok(Math.hypot(g.x - t.x, g.z - t.z) >= t.r + r, `${at} reaches a thing`);
    if (isTree(g)) {
      // The strip the tree hides on screen, back from its trunk by its height over tan(pitch) and its canopy.
      const back = g.z - hides(p.height! * g.scale) - r;
      // A plot's empty margin may be hidden, 1 m deep at most (chat 16); the things inside have their own check below.
      for (const q of patches) {
        const across = q.x1 > g.x - r && q.x0 < g.x + r;
        const deep = Math.min(q.z1, g.z) - Math.max(q.z0, back);
        assert.ok(!(across && deep > 1 + 1e-9), `${at} hides ${deep.toFixed(2)} m of a ${q.type}`);
      }
      for (const t of things) {
        const across = Math.abs(t.x - g.x) < r + t.r;
        assert.ok(!(across && t.z + t.r > back && t.z - t.r < g.z), `${at} stands in front of a thing at (${t.x}, ${t.z})`);
      }
    }
  }
}

const field: PatchRect = { type: 'field', x0: -6, z0: -6, x1: 6, z1: 6 };
const yard: PatchRect = { type: 'yard', x0: 12, z0: -20, x1: 22, z1: -10 };
const lane: Lane = { x0: 0, z0: 6, x1: 0, z1: 30, cls: 'branch' };
const crate: Clear = { x: 16, z: -15, r: 0.8 };
const W = { patches: [field, yard], lanes: [lane] };

test('on a hand-placed world plants keep off the plots, the lane and the thing, and no tree stands in front of them', () => {
  const plan = planGreen(3, 30, W, [crate], 2);
  assert.ok(plan.filter(isTree).length >= 5, `trees placed: ${plan.filter(isTree).length}`);
  assert.ok(plan.length >= 100, `plants placed: ${plan.length}`);
  checkGreen(plan, W.patches, W.lanes, [crate], 'hand-placed');
});

test('the switch: none at 0, about half the plants at 1 of those at 2', () => {
  assert.deepEqual(planGreen(3, 30, W, [crate], 0), []);
  assert.deepEqual(planFixed(3, 30, W, [crate], 0), []);
  const full = planGreen(3, 30, W, [crate], 2).length;
  const half = planGreen(3, 30, W, [crate], 1).length;
  assert.ok(half > full * 0.35 && half < full * 0.65, `dress 1 ${half} against dress 2 ${full}`);
});

test('on the Farm levels plants and fixed props keep off the lanes and things; fixed props in their plots', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: TUNING.objRadius[KINDS[o.kind].cls - 1] }));
    const green = planGreen(row.seed, row.half, L, things, 2);
    assert.ok(green.length > 0, `level ${row.id}: some plants`);
    checkGreen(green, L.patches, L.lanes, things, `level ${row.id}`);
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
