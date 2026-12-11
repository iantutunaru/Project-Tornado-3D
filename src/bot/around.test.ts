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

/** Ticks until the saucer is within `near` metres of (tx, tz), steering every `think` ticks (8, the high bot's) round
 * the walls or straight; Infinity when not within `limit` ticks. */
function reach(sim: Sim, tx: number, tz: number, round: boolean, limit = 1200, think = 8, near = 1): number {
  for (let t = 0; t < limit; t++) {
    if (Math.hypot(tx - sim.x, tz - sim.z) < near) return t;
    if (t % think === 0) {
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

test('a house it does not know of is not in the way', () => {
  const sim = new Sim(row(), { objects: [at('house', 0, -8)] });
  assert.deepEqual(aroundWalls(sim, 0, -16, () => false), [0, -16]);
  assert.notDeepEqual(aroundWalls(sim, 0, -16, (i) => i === 0), [0, -16]);
});

test('round a turned building', () => {
  const turned = [at('barn', 2, -10, 0.4)];
  assert.ok(reach(new Sim(row(), { objects: turned }), 3, -22, true) < 900, 'round the turned barn');
  // (Straight at it a turned wall can slide the saucer off: no fail case here; the house's and the row's are.)
});

test('round a row of sheds too close to pass between at step 2', () => {
  // The machine yard's sheds (place.ts): 4.34 m apart, their walls 2.94 m wide, so 1.4 m between, under a step 2
  // saucer's 1.8 m disc. The corners between them lie in the neighbour's grown walls: the way goes round the row.
  const row3 = [at('shed', -4.34, -8), at('shed', 0, -8), at('shed', 4.34, -8)];
  assert.ok(reach(new Sim(row({ startStep: 2 }), { objects: row3 }), 0, -14, true) < 900, 'round the row');
  assert.equal(reach(new Sim(row({ startStep: 2 }), { objects: row3 }), 0, -14, false), Infinity, 'straight: held');
});

// Level 10's silo and barn (TOR-T20 chat 4's stuck probe, seeds placed so the saucer starts where the bot was): 2.6 m
// apart, under a step 3 or 4 disc, so one block with a notch between their fronts.
const pair = (dx: number, dz: number) => [at('silo', -5.17 + dx, -17.51 + dz), at('barn', 5.86 + dx, -17.45 + dz)];

test("out of the notch between two buildings: the way leads on, not back round the block's far end", () => {
  // Low, seeds 45 and 90 (40-tick thinks, 0.6 rad of noise): with the saucer against the silo it was first in the way
  // and the way went round its far end; sliding along the barn's front with the house above first, every leg from the
  // saucer counted as entering the barn it touched, so the way went back to the house's far corner. Each time the bot
  // flew 8 m back west, overshot into the notch and stayed in contact over a second. The saucer starts where it was.
  for (const [x, z] of [[0.31, -14.05], [4.1, -13.0]]) {
    const objs = [...pair(-x, -z), at('house', 7.9 - x, -6.05 - z)];
    const [wx] = aroundWalls(new Sim(row({ startStep: 3 }), { objects: objs }), 13.64 - x, -9.45 - z);
    // The barn's near front corner lies 0.45 m west of the first start; the silo's far end 12 m, the house's 1.3 m.
    assert.ok(wx > -1, `from (${x}, ${z}) the way leads on toward the target, not back west: ${wx.toFixed(2)} m`);
  }
});

test("a point inside a block's grown walls (the high bot's look ahead) is flown to its edge, not round the block", () => {
  // High, seed 175: at step 4 the look ahead 18.7 m on lay 1 m off the barn's wall; the way round the block circled
  // it and came back to the first corner, and the saucer flew to and fro past that corner for minutes.
  const dx = 12.07;
  const dz = 24.96;
  const sim = new Sim(row({ startStep: 4 }), { objects: pair(dx, dz) });
  assert.ok(reach(sim, 9.68 + dx, -21.46 + dz, true, 600, 8, 2.5) < 300, 'within 2.5 m of it (the disc stops 1.8 m off) in 5 s');
});

test("the way round a windmill goes round its legs, wherever it is turned (TOR-T22-Q13)", () => {
  // Under the tail, 2 m behind the centre, nothing stops the saucer: the target itself. Through the legs, 1.87 m before it: round them.
  for (const yaw of [0, Math.PI / 2, 2.5]) {
    const p = (u: number, v: number): [number, number] => [u * Math.cos(yaw) + v * Math.sin(yaw), -u * Math.sin(yaw) + v * Math.cos(yaw)];
    const way = (v: number): [[number, number], [number, number]] => {
      const sim = new Sim(row(), { objects: [at('windmill', 0, 0, yaw)] });
      [sim.x, sim.z] = [sim.px, sim.pz] = p(-8, v);
      const to = p(8, v);
      return [to, aroundWalls(sim, ...to)];
    };
    const [behind, straight] = way(-2);
    assert.deepEqual(straight, behind, `turned ${yaw}: under the tail, straight on`);
    const [through, round] = way(1.87);
    assert.notDeepEqual(round, through, `turned ${yaw}: through the legs, round them`);
  }
});
