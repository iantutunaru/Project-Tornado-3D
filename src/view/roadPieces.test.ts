// Synty's road pieces along the lanes (roadPieces.ts, TOR-T12 chat 11): pure placement, no bundle needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Lane } from '../sim/roads.ts';
import { END_EDGE, OVERLAP, PIECE_LENGTH, planRoads, scaleOf, T_CROSS, turn, yawFor } from './roadPieces.ts';

const near = (a: number, b: number, msg: string) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} against ${b}`);

test('planRoads: an L of branches gets an end at each end, a corner turned onto its two roads, a straight a run', () => {
  const lanes: Lane[] = [{ x0: 0, z0: 0, x1: 10, z1: 0, cls: 'branch' }, { x0: 10, z0: 0, x1: 10, z1: 10, cls: 'branch' }];
  const ps = planRoads(lanes);
  const of = (k: string) => ps.filter((p) => p.kind === k);
  assert.equal(of('end').length, 2);
  assert.equal(of('corner').length, 1);
  assert.equal(of('straight').length, 2);
  const c = of('corner')[0];
  assert.deepEqual([c.x, c.z], [10, 0]);
  assert.equal(c.model, 'SM_Env_Road_Dirt_Corner_01');
  // The corner's arms (-x and -z in its own frame) must point back along x and on along +z.
  const arms = [turn([-1, 0], c.yaw), turn([0, -1], c.yaw)].map(([x, z]) => `${x + 0},${z + 0}`).sort();
  assert.deepEqual(arms, ['-1,0', '0,1']);
  // The end at the start: its fan's edge at the node, so its pivot END_EDGE (scaled) along the road.
  const e = of('end').find((p) => p.x > 0 && p.z === 0)!;
  near(e.x, END_EDGE * scaleOf('branch'), 'end pivot');
  for (const s of of('straight')) near(s.along * PIECE_LENGTH * scaleOf('branch'), 10, 'straight length');
});

test('planRoads: a branch off the main road gets a gravel T whose roads meet at the node', () => {
  const lanes: Lane[] = [{ x0: 0, z0: 0, x1: 10, z1: 0, cls: 'main' }, { x0: 10, z0: 0, x1: 20, z1: 0, cls: 'main' },
    { x0: 10, z0: 0, x1: 10, z1: 8, cls: 'branch' }];
  const t = planRoads(lanes).filter((p) => p.kind === 't');
  assert.equal(t.length, 1);
  assert.equal(t[0].model, 'SM_Env_Road_Gravel_T_Section_01');
  const [ox, oz] = turn([0, T_CROSS.main * scaleOf('main')], t[0].yaw);
  near(t[0].x + ox, 10, 'T crossing x');
  near(t[0].z + oz, 0, 'T crossing z');
  // Its stem (local -z) turned onto the branch, which leaves along +z.
  assert.deepEqual(turn([0, -1], t[0].yaw).map((v) => v + 0), [0, 1]);
});

test('planRoads: where the main road runs on as a branch, the two straights overlap and pebbles cover the joint', () => {
  const lanes: Lane[] = [{ x0: 0, z0: 0, x1: 10, z1: 0, cls: 'main' }, { x0: 10, z0: 0, x1: 20, z1: 0, cls: 'branch' }];
  const ps = planRoads(lanes);
  assert.equal(ps.filter((p) => p.kind === 't' || p.kind === 'corner' || p.kind === 'cross').length, 0);
  const main = ps.find((p) => p.kind === 'straight' && p.cls === 'main')!;
  const branch = ps.find((p) => p.kind === 'straight' && p.cls === 'branch')!;
  const half = (p: typeof main) => (p.along * PIECE_LENGTH * scaleOf(p.cls)) / 2;
  // Each runs past the joint, so their cut ends lie under the other piece, never edge to edge.
  assert.ok(main.x + half(main) >= 10.5, `main ends at ${main.x + half(main)}`);
  assert.ok(branch.x - half(branch) <= 9.5, `branch starts at ${branch.x - half(branch)}`);
  near(main.x + half(main), 10 + OVERLAP, 'main runs past the joint by OVERLAP');
  assert.ok(ps.some((p) => p.kind === 'pebbles' && p.x === 10 && p.z === 0), 'pebbles on the joint');
});

test('yawFor: no quarter turn lays a corner on two roads in line', () => {
  assert.equal(yawFor('corner', [[1, 0], [-1, 0]]), null);
});
