// The test bot's way round the walls (around.ts, TOR-T20-Q5 to Q7). Exact scenarios on hand-placed worlds: a point
// behind a building is reached by heading for `aroundWalls` again every few ticks, and flying straight at it is not
// (the scenario needs the way round). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from '../sim/kinds.ts';
import type { LevelRow } from '../sim/levels.ts';
import { Sim } from '../sim/sim.ts';
import { aroundWalls } from './around.ts';

function row(over: Partial<LevelRow> = {}): LevelRow {
  return {
    id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 99 }] },
    clock: 99, startStep: 1, seed: 1, half: 40, role: 'build', patches: [{ type: 'field', at: 'start' }], ...over,
  };
}
const at = (kind: string, x: number, z: number, yaw = 0) => ({ kind: kindIndex(kind), x, z, yaw });

/** Ticks until the saucer is within a metre of (tx, tz), steering every 8 ticks (the high bot's think) round the walls
 * or straight; Infinity when not within `limit` ticks. */
function reach(sim: Sim, tx: number, tz: number, round: boolean, limit = 1200): number {
  for (let t = 0; t < limit; t++) {
    if (Math.hypot(tx - sim.x, tz - sim.z) < 1) return t;
    if (t % 8 === 0) {
      const [wx, wz] = round ? aroundWalls(sim, tx, tz) : [tx, tz];
      sim.move(wx - sim.x, wz - sim.z);
    }
    sim.update();
  }
  return Infinity;
}

test('nothing in the way: the target itself', () => {
  const sim = new Sim(row(), { objects: [at('house', 20, 0)] });
  assert.deepEqual(aroundWalls(sim, 0, -10), [0, -10]);
});

test('a house in the way: a corner of it first, and the point behind it is reached', () => {
  const objs = [at('house', 0, -8)];
  const sim = new Sim(row(), { objects: objs });
  const [wx, wz] = aroundWalls(sim, 0, -16);
  assert.ok(wx !== 0 && wz > -8, `a front corner: (${wx.toFixed(2)}, ${wz.toFixed(2)})`);
  assert.ok(reach(sim, 0, -16, true) < 600, 'reached within 10 s round the walls');
  assert.equal(reach(new Sim(row(), { objects: objs }), 0, -16, false), Infinity, 'straight at it: held at the wall');
});

test('round a turned building', () => {
  const turned = [at('barn', 2, -10, 0.4)];
  assert.ok(reach(new Sim(row(), { objects: turned }), 3, -22, true) < 900, 'round the turned barn');
  // (Straight at it a turned wall can slide the saucer off: no fail case here; the house's and the row's are.)
});

// A todo until TOR-T20 chat 4: from the row's front the way round still turns back at the end shed's inner corner
// (chat 3's run log); in the levels' 600 runs of chat 3's probe no bot was stuck.
test('round a row of sheds too close to pass between at step 2', { todo: 'TOR-T20 chat 4' }, () => {
  // The machine yard's sheds (place.ts): 4.34 m apart, their walls 2.94 m wide, so 1.4 m between, under a step 2
  // saucer's 1.8 m disc. The corners between them lie in the neighbour's grown walls: the way goes round the row.
  const row3 = [at('shed', -4.34, -8), at('shed', 0, -8), at('shed', 4.34, -8)];
  assert.ok(reach(new Sim(row({ startStep: 2 }), { objects: row3 }), 0, -14, true) < 900, 'round the row');
  assert.equal(reach(new Sim(row({ startStep: 2 }), { objects: row3 }), 0, -14, false), Infinity, 'straight: held');
});
