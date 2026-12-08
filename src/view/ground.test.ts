// The ground tints (TOR-T08-Q4): every patch drawn over its footprint in its type's tint, every lane as a strip of
// the lane's tint under the patches, on the Farm's real layouts. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout } from '../sim/place.ts';
import { groundMesh, groundQuads, LANE_WIDTH, LANE_Y, PATCH_Y } from './ground.ts';
import { GROUND_PALETTES } from './look.ts';

const tints = GROUND_PALETTES.A;

test('each patch is a quad over its footprint in its type tint, above the lanes', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const quads = groundQuads(L, tints);
    const patchQuads = quads.filter((q) => q.y === PATCH_Y);
    assert.equal(patchQuads.length, L.patches.length, `level ${row.id}: one quad a patch`);
    L.patches.forEach((p, k) => {
      const q = patchQuads[k];
      assert.equal(q.color, tints.patch[p.type], `level ${row.id}: patch ${k} (${p.type}) in its tint`);
      const xs = q.corners.map((c) => c[0]);
      const zs = q.corners.map((c) => c[1]);
      assert.deepEqual([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], [p.x0, p.x1, p.z0, p.z1],
        `level ${row.id}: patch ${k} covers its footprint`);
    });
    assert.ok(LANE_Y < PATCH_Y && PATCH_Y < 0.04, 'lanes under the patches, both under the ring meter');
  }
});

test('each lane is a strip of the lane tint, 3 m wide, from end to end', () => {
  const L = levelLayout(LEVELS[7]);
  assert.ok(L.lanes.length > 0, 'level 8 has lanes');
  const laneQuads = groundQuads(L, tints).filter((q) => q.y === LANE_Y);
  const strips = laneQuads.filter((q) => q.corners.length === 4);
  const caps = laneQuads.filter((q) => q.corners.length > 4);
  assert.equal(strips.length, L.lanes.length, 'a strip a lane');
  // A round cap at each point two or more lanes share, none at a lone end.
  const uses = new Map<string, number>();
  for (const l of L.lanes) for (const k of [`${l.x0.toFixed(3)},${l.z0.toFixed(3)}`, `${l.x1.toFixed(3)},${l.z1.toFixed(3)}`]) uses.set(k, (uses.get(k) ?? 0) + 1);
  const joints = [...uses.values()].filter((n) => n >= 2).length;
  assert.ok(joints > 0 && joints < uses.size, 'level 8 has joints and lone ends');
  assert.equal(caps.length, joints, 'a cap at each joint only');
  L.lanes.forEach((l, k) => {
    const s = strips[k];
    assert.equal(s.color, tints.lane);
    const [a, b, c] = s.corners;
    assert.ok(Math.abs(Math.hypot(b[0] - c[0], b[1] - c[1]) - LANE_WIDTH) < 1e-9, `lane ${k} is 3 m wide`);
    const mid0 = [(s.corners[0][0] + s.corners[3][0]) / 2, (s.corners[0][1] + s.corners[3][1]) / 2];
    const mid1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    assert.ok(Math.hypot(mid0[0] - l.x0, mid0[1] - l.z0) < 1e-9 && Math.hypot(mid1[0] - l.x1, mid1[1] - l.z1) < 1e-9,
      `lane ${k} runs end to end`);
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0);
  });
});

test('the mesh holds each polygon as a fan, coloured per vertex', () => {
  const quads = groundQuads(levelLayout(LEVELS[5]), tints);
  const mesh = groundMesh(quads);
  const corners = quads.reduce((a, q) => a + q.corners.length, 0);
  assert.equal(mesh.geometry.getAttribute('position').count, corners);
  assert.equal(mesh.geometry.getIndex()!.count, (corners - 2 * quads.length) * 3);
  assert.ok(mesh.geometry.getAttribute('color'));
});
