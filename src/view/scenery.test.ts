// The scenery's plan (TOR-T12-Q7, Q14): cover only on open ground inside the world, the backdrop only past its edge,
// the wall closed, the same plan for the same level. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type PatchRect } from '../sim/place.ts';
import { TUNING } from '../sim/tuning.ts';
import { KINDS } from '../sim/kinds.ts';
import { LANE_WIDTH } from './ground.ts';
import { planScenery, TREE_SETS, WALL, WALL_OFF, type Clear } from './scenery.ts';

const WALL_LENGTH = 5.4;

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}

const onPatch = (x: number, z: number, p: PatchRect) => x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1;

test('on a hand-placed world no cover stands on the patch, the lane or the thing', () => {
  const field: PatchRect = { type: 'field', x0: -5, z0: -5, x1: 5, z1: 5 };
  const lane = { x0: 0, z0: 5, x1: 0, z1: 20 };
  const crate: Clear = { x: 12, z: -12, r: 0.8 };
  const plan = planScenery(1, 25, { patches: [field], lanes: [lane] }, [crate], WALL_LENGTH);
  assert.ok(plan.cover.length > 50, `cover placed: ${plan.cover.length}`);
  for (const c of plan.cover) {
    assert.ok(!onPatch(c.x, c.z, field), `cover on the field at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
    assert.ok(distToSegment(c.x, c.z, lane.x0, lane.z0, lane.x1, lane.z1) > LANE_WIDTH / 2, `cover on the lane at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
    assert.ok(Math.hypot(c.x - crate.x, c.z - crate.z) > crate.r, `cover on the crate at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
    assert.ok(Math.abs(c.x) < 25 && Math.abs(c.z) < 25, 'cover inside the world');
  }
});

test('on the Farm levels cover keeps off patches, lanes and things; the backdrop stays past the edge, with either tree set', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: TUNING.objRadius[KINDS[o.kind].cls - 1] }));
    for (const set of Object.values(TREE_SETS)) {
    const plan = planScenery(row.seed, row.half, L, things, WALL_LENGTH, set);
    assert.ok(plan.cover.length > 0, `level ${row.id}: some cover`);
    for (const c of plan.cover) {
      for (const p of L.patches) assert.ok(!onPatch(c.x, c.z, p), `level ${row.id}: cover on a ${p.type}`);
      for (const l of L.lanes) assert.ok(distToSegment(c.x, c.z, l.x0, l.z0, l.x1, l.z1) > LANE_WIDTH / 2, `level ${row.id}: cover on a lane`);
      for (const t of things) assert.ok(Math.hypot(c.x - t.x, c.z - t.z) > t.r, `level ${row.id}: cover on a thing`);
    }
    for (const b of plan.backdrop) {
      assert.ok(Math.max(Math.abs(b.x), Math.abs(b.z)) > row.half, `level ${row.id}: ${b.model} inside the world at (${b.x.toFixed(1)}, ${b.z.toFixed(1)})`);
    }
    }
  }
});

test('the wall runs along all four edges with no gap', () => {
  const half = 30;
  const plan = planScenery(7, half, { patches: [], lanes: [] }, [], WALL_LENGTH);
  const line = half + WALL_OFF;
  const walls = plan.backdrop.filter((b) => b.model === WALL);
  const sides = [
    walls.filter((w) => Math.abs(w.z + line) < 1e-9).map((w) => w.x),
    walls.filter((w) => Math.abs(w.z - line) < 1e-9).map((w) => w.x),
    walls.filter((w) => Math.abs(w.x + line) < 1e-9).map((w) => w.z),
    walls.filter((w) => Math.abs(w.x - line) < 1e-9).map((w) => w.z),
  ];
  for (const side of sides) {
    side.sort((a, b) => a - b);
    assert.ok(side.length > 0, 'a side has wall');
    assert.ok(side[0] - WALL_LENGTH / 2 <= -line + 1e-9 && side[side.length - 1] + WALL_LENGTH / 2 >= line - 1e-9, 'the side reaches both corners');
    for (let k = 1; k < side.length; k++) assert.ok(side[k] - side[k - 1] <= WALL_LENGTH + 1e-9, `a gap of ${side[k] - side[k - 1]} m`);
  }
});

test('the same level gives the same scenery', () => {
  const row = LEVELS[5];
  const L = levelLayout(row);
  const a = planScenery(row.seed, row.half, L, [], WALL_LENGTH);
  const b = planScenery(row.seed, row.half, L, [], WALL_LENGTH);
  assert.deepEqual(a, b);
});
