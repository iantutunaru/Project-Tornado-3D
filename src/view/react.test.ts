import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REACT, Reactions, STRAIN_SECONDS, strainAt, joltAt, type ReactStyle } from './react.ts';
import { Sim } from '../sim/sim.ts';
import { LEVELS } from '../sim/levels.ts';
import { kindIndex } from '../sim/kinds.ts';

const at = (id: string, x: number, z: number) => ({ kind: kindIndex(id), x, z });
/** A world with the saucer at the middle, size 1, and these things; run for `seconds`. */
function run(things: ReturnType<typeof at>[], style: ReactStyle | null, seconds = 1, step = 1) {
  const sim = new Sim({ ...LEVELS[0], startStep: step }, { objects: things });
  const r = new Reactions(things.length);
  for (let t = 0; t < seconds; t += 1 / 60) r.frame(1 / 60, sim, 9, style);
  return { sim, r };
}
/** The mean lean over a second, so the tremble goes out of it. */
function mean(things: ReturnType<typeof at>[], style: ReactStyle | null): { x: number; z: number } {
  const { sim, r } = run(things, style);
  let x = 0;
  let z = 0;
  for (let k = 0; k < 60; k++) { r.frame(1 / 60, sim, 9, style); x += r.x[0] / 60; z += r.z[0] / 60; }
  return { x, z };
}

test('a small thing just outside the beam tips toward it, one far off and one with the reactions off stand still', () => {
  const near = mean([at('crop', 1.6, 0)], REACT);
  assert.ok(near.x < -0.04 && Math.abs(near.z) < 0.02, `${near.x} ${near.z}`);
  assert.equal(mean([at('crop', 6, 0)], REACT).x, 0);
  assert.equal(mean([at('crop', 1.6, 0)], null).x, 0);
});

test('a too-big thing does not tip by itself, but strains toward the beam on a wobble and is level again', () => {
  const { sim, r } = run([at('fence', 0, 2.5)], REACT);
  assert.equal(r.z[0], 0);
  r.strain(sim, 0, 0.2);
  let most = 0;
  for (let t = 0; t < STRAIN_SECONDS + 0.1; t += 1 / 60) { r.frame(1 / 60, sim, 9, REACT); most = Math.min(most, r.z[0]); }
  assert.ok(most < -0.18, `strains ${most}`);
  assert.equal(r.z[0], 0);
});

test('people turn to face the saucer and hop', () => {
  const { r, sim } = run([at('farmer', 3, 0)], REACT, 2);
  const front = r.turn[0] + sim.yaw[0]; // the way its front (+z) points: (sin, cos)
  assert.ok(Math.sin(front) < -0.99, `faces (${Math.sin(front)}, ${Math.cos(front)})`);
  r.spun[0] = 0.6; // it went up, spun and landed
  for (let k = 0; k < 120; k++) r.frame(1 / 60, sim, 9, REACT);
  assert.ok(Math.sin(r.turn[0] + sim.yaw[0] + 0.6) < -0.99);
  let high = 0;
  for (let k = 0; k < 60; k++) { r.frame(1 / 60, sim, 9, REACT); high = Math.max(high, r.up[0]); }
  assert.ok(high > 0.3 && high <= REACT.hop, `${high}`);
});

test('a person near the saucer is marked near; a farmer playing clips turns to it but does not hop (TOR-T14-Q6)', () => {
  const sim = new Sim({ ...LEVELS[0], startStep: 1 }, { objects: [at('farmer', 3, 0), at('farmer', 30, 0)] });
  const r = new Reactions(2);
  r.hopless[0] = 1;
  let high = 0;
  for (let k = 0; k < 120; k++) { r.frame(1 / 60, sim, 9, REACT); high = Math.max(high, r.up[0]); }
  assert.deepEqual([r.near[0], r.near[1]], [1, 0]);
  assert.equal(high, 0);
  assert.ok(Math.sin(r.turn[0] + sim.yaw[0]) < -0.99, 'it still faces the saucer');
  sim.x = -40;
  r.frame(1 / 60, sim, 9, REACT);
  assert.equal(r.near[0], 0, 'the saucer gone, it is near no more');
});

test('what the beam has left is drawn at rest once more and then left alone', () => {
  const { r, sim } = run([at('crop', 1.6, 0)], REACT);
  assert.ok(r.active.has(0));
  sim.x = -20;
  for (let k = 0; k < 120; k++) r.frame(1 / 60, sim, 9, REACT);
  assert.equal(r.active.size, 0);
  assert.ok(r.x[0] === 0 && r.z[0] === 0 && r.up[0] === 0);
});

test('a hit building shakes away from the hit first, and both moves begin and end level', () => {
  const sim = run([at('barn', 0, -9)], null).sim;
  const r = new Reactions(1);
  r.jolt(0, 0, -1, 0.1);
  for (let k = 0; k < 3; k++) r.frame(1 / 60, sim, 9, null);
  assert.ok(r.z[0] < -0.05, `${r.z[0]}`);
  for (const f of [strainAt, joltAt]) assert.ok(Math.abs(f(0.001)) < 0.03 && Math.abs(f(0.999)) < 0.03);
});
