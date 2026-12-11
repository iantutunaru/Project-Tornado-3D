// The scenery's plan (TOR-T12-Q7, Q14): cover only on open ground inside the world, the backdrop only past its edge,
// the wall closed, the same plan for the same level. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type Lane, type PatchRect } from '../sim/place.ts';
import { radiusOf, TUNING } from '../sim/tuning.ts';
import { WHEAT } from './fillers.ts';
import { LANE_WIDTH } from './ground.ts';
import { BORDER_FROM, BORDER_TO, FARM_TREES, GATE_ROOM, gates, offFarm, offRoad, planScenery, WALL_OFF, wallSpots, type Clear,
  type Gate, type Prop } from './scenery.ts';
import { WALL } from './wall.ts';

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
  const field: PatchRect = { type: 'field', x0: -5, z0: -5, x1: 5, z1: 5, fx: 0, fz: 1 };
  const lane: Lane = { x0: 0, z0: 5, x1: 0, z1: 20, cls: 'branch' };
  const crate: Clear = { x: 12, z: -12, r: 0.8 };
  const plan = planScenery(1, 25, { patches: [field], lanes: [lane] }, [crate], WALL_LENGTH);
  // 0.41 of the tries place something since the short grass left the cover (chat 16; 46 here, against over 50 before).
  assert.ok(plan.cover.length > 20, `cover placed: ${plan.cover.length}`);
  for (const c of plan.cover) {
    assert.ok(!onPatch(c.x, c.z, field), `cover on the field at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
    assert.ok(distToSegment(c.x, c.z, lane.x0, lane.z0, lane.x1, lane.z1) > LANE_WIDTH / 2, `cover on the lane at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
    assert.ok(Math.hypot(c.x - crate.x, c.z - crate.z) > crate.r, `cover on the crate at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
    assert.ok(Math.abs(c.x) < 25 && Math.abs(c.z) < 25, 'cover inside the world');
  }
});

test('on the Farm levels cover keeps off patches, lanes and things; the backdrop stays past the edge', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: radiusOf(TUNING, o.kind) }));
    {
    const plan = planScenery(row.seed, row.half, L, things, WALL_LENGTH);
    // The wheat fills a field of its own (fillers.ts); the rest of the cover keeps off every plot.
    const wheat = plan.cover.filter((c) => c.model === WHEAT);
    assert.equal(wheat.length, L.patches.filter((p) => p.fill?.kind === 'wheat').length, `level ${row.id}: a mat a wheat field`);
    const cover = plan.cover.filter((c) => c.model !== WHEAT);
    // On the smallest worlds the fields leave next to no open grass (TOR-T21): levels 1 and 3 get no cover at all.
    assert.ok(row.half < 40 || cover.length > 0, `level ${row.id}: some cover`);
    for (const c of cover) {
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

/** What of a backdrop stands in a road's way: the wall's pieces reaching into a gate, the trees over a road or in front
 * of it. */
function inTheWay(backdrop: readonly Prop[], half: number, open: readonly Gate[]): string[] {
  return backdrop.flatMap((b) => {
    const at = `${b.model} at (${b.x.toFixed(1)}, ${b.z.toFixed(1)})`;
    if (b.model === WALL) {
      const [t, line, along] = Math.abs(Math.abs(b.z) - half - WALL_OFF) < 1e-9 ? [b.x, b.z, 'x'] : [b.z, b.x, 'z'];
      return open.some((g) => g.along === along && g.side === Math.sign(line) && t + WALL_LENGTH / 2 > g.a0 + 1e-6 && t - WALL_LENGTH / 2 < g.a1 - 1e-6) ? [at] : [];
    }
    const [, , , r, h] = FARM_TREES.models.find(([m]) => m === b.model)!;
    return open.every((g) => offRoad(b.x, b.z, r * b.scale, h * b.scale, g.road)) ? [] : [at];
  });
}

test('a lane has a gate at each of its ends on the world\'s edge, none inside', () => {
  const g = gates(30, [{ x0: -30, z0: 0, x1: 30, z1: 0, cls: 'main' }, { x0: 10, z0: 0, x1: 10, z1: -30, cls: 'branch' }]);
  assert.deepEqual(g.map(({ along, side, a0, a1 }) => ({ along, side, a0, a1 })), [
    { along: 'z', side: -1, a0: -2 - GATE_ROOM, a1: 2 + GATE_ROOM }, { along: 'z', side: 1, a0: -2 - GATE_ROOM, a1: 2 + GATE_ROOM },
    { along: 'x', side: -1, a0: 8.5 - GATE_ROOM, a1: 11.5 + GATE_ROOM },
  ]);
  assert.ok(g[2].road.z1 === -30 && g[2].road.z0 < -30 && g[2].road.x0 === 8.5 && g[2].road.x1 === 11.5, 'the road goes on past the edge');
});

test('the wall stops on both sides of a gap and is closed elsewhere', () => {
  const at = wallSpots(30, 5, [{ a0: 4, a1: 9 }]);
  const ends = at.map((t) => [t - 2.5, t + 2.5]);
  assert.equal(ends[0][0], -30);
  assert.equal(ends[ends.length - 1][1], 30);
  const holes = ends.slice(1).flatMap(([a], k) => (a - ends[k][1] > 1e-9 ? [[ends[k][1], a]] : []));
  assert.deepEqual(holes, [[4, 9]], 'one hole, the gap');
});

test('on the Farm levels no wall and no tree stands in the way of a road that goes on past the edge', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const open = gates(row.half, L.lanes);
    assert.ok(open.length >= 2, `level ${row.id}: the main road leaves at both ends`);
    assert.deepEqual(inTheWay(planScenery(row.seed, row.half, L, [], WALL_LENGTH).backdrop, row.half, open), [], `level ${row.id}`);
    // The case it must find: the backdrop planned as if no road reached the edge, as it was before.
    const closed = inTheWay(planScenery(row.seed, row.half, { ...L, lanes: [] }, [], WALL_LENGTH).backdrop, row.half, open);
    assert.ok(closed.some((s) => s.startsWith(WALL)) && closed.some((s) => !s.startsWith(WALL)), `level ${row.id}: a closed wall is found`);
  }
});

test('on the Farm levels no tree past the edge stands over or in front of the farm or its wall', () => {
  const size = new Map([...FARM_TREES.models, FARM_TREES.beside].map(([m, , , r, h]) => [m, { r, h }]));
  for (const row of LEVELS) {
    const line = row.half + WALL_OFF;
    const trees = planScenery(row.seed, row.half, levelLayout(row), [], WALL_LENGTH).backdrop.filter((p) => p.model !== WALL);
    assert.ok(trees.length > 50, `level ${row.id}: ${trees.length} trees`);
    for (const p of trees) {
      const { r, h } = size.get(p.model)!;
      assert.ok(offFarm(p.x, p.z, r * p.scale, h * p.scale, line), `level ${row.id}: ${p.model} at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`);
    }
  }
  // The cases it must find: round 1's clump over level 1's corner (its middle 5 m out, its canopy 9 m), and a tree south of the
  // wall, off it but drawn over it; the same tree north of the wall hides nothing.
  assert.ok(!offFarm(30, -20, 9, 8, 26.5));
  assert.ok(!offFarm(0, 31, 4, 5, 26.5));
  assert.ok(offFarm(0, -31, 4, 5, 26.5));
});

test('the same level gives the same scenery', () => {
  const row = LEVELS[5];
  const L = levelLayout(row);
  const a = planScenery(row.seed, row.half, L, [], WALL_LENGTH);
  const b = planScenery(row.seed, row.half, L, [], WALL_LENGTH);
  assert.deepEqual(a, b);
});

test('border cover (option d): today\'s plan kept, each added tuft 0.5 to 2 m off a patch edge or a lane side', () => {
  const field: PatchRect = { type: 'field', x0: -5, z0: -5, x1: 5, z1: 5, fx: 0, fz: 1 };
  const lane: Lane = { x0: 0, z0: 5, x1: 0, z1: 20, cls: 'branch' };
  const crate: Clear = { x: 12, z: -12, r: 0.8 };
  const L = { patches: [field], lanes: [lane] };
  const plain = planScenery(1, 25, L, [crate], WALL_LENGTH);
  const bordered = planScenery(1, 25, L, [crate], WALL_LENGTH, undefined, 0, 0.6);
  assert.deepEqual(bordered.backdrop, plain.backdrop, 'the backdrop unchanged');
  assert.deepEqual(bordered.cover.slice(0, plain.cover.length), plain.cover, 'the cover as before, the border\'s after it');
  const added = bordered.cover.slice(plain.cover.length);
  // 40 m of field edge and 2 x 15 m of lane side at 0.6 a metre: 42 tries, some dropped on the lane or at the corner.
  // 0.2 of the border's tries place something since the short grass left it (chat 16; 11 here, 25 or more before).
  assert.ok(added.length >= 5, `border tufts: ${added.length}`);
  // How far outside the field's rectangle a point is (0 inside), and how far off the lane's strip.
  const offField = (x: number, z: number) => Math.hypot(Math.max(field.x0 - x, 0, x - field.x1), Math.max(field.z0 - z, 0, z - field.z1));
  const offLane = (x: number, z: number) => distToSegment(x, z, lane.x0, lane.z0, lane.x1, lane.z1) - LANE_WIDTH / 2;
  for (const c of added) {
    const d = Math.min(offField(c.x, c.z), offLane(c.x, c.z));
    assert.ok(d >= BORDER_FROM - 1e-9 && d <= BORDER_TO + 1e-9, `a tuft ${d.toFixed(2)} m off the nearest border at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
  }
});
