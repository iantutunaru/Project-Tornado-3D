// Bumping (TOR-T20-Q5 to Q7): a building the saucer cannot lift yet stops its disc at its walls, a box turned as the
// building stands, and the saucer slides along them; small things never block; a wall never pushes the saucer.
// Exact scenarios on hand-placed worlds. Each failed on the sim before TOR-T20 (nothing stopped the saucer; the
// ticket's run log, chat 3), but the small things' one only for want of `blocked`: its flight held there too. The last
// two failed on chat 6's sim. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { Sim } from './sim.ts';
import { TUNING } from './tuning.ts';

function row(over: Partial<LevelRow> = {}): LevelRow {
  return {
    id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 99 }] },
    clock: 30, startStep: 1, seed: 1, half: 30, role: 'build', patches: [{ type: 'field', at: 'start' }], ...over,
  };
}

const at = (kind: string, x: number, z: number, yaw = 0) => ({ kind: kindIndex(kind), x, z, yaw });
const [HX, HZ] = TUNING.kindBox.house;
const DISC = TUNING.beamRadius[0] * TUNING.disc;

/** Flies along (dx, dz) for `ticks` ticks, calling `each` after every tick. */
function fly(sim: Sim, ticks: number, dx: number, dz: number, each: () => void = () => {}): void {
  sim.move(dx, dz);
  for (let i = 0; i < ticks; i++) { sim.update(); each(); }
}

test('a step 1 saucer is stopped by a house and slides along its wall', () => {
  // The house's front wall at z = -6 + HZ; the saucer flies up the screen and a little to the right.
  const sim = new Sim(row(), { objects: [at('house', 0, -6)], record: true });
  const stop = -6 + HZ + DISC;
  let least = Infinity;
  // 1.5 s at 6 m/s: the wall in 0.5 s, then a second sliding along it at the move's sideways share, short of the corner.
  fly(sim, 90, 0.3, -1, () => { least = Math.min(least, sim.z); });
  assert.ok(least >= stop - 1e-9, `the disc never went into the wall: z ${least.toFixed(3)} against ${stop.toFixed(3)}`);
  assert.ok(Math.abs(sim.z - stop) < 1e-6, `it rests against the wall: z ${sim.z.toFixed(3)}`);
  assert.ok(sim.x > 2.5 && sim.x < HX, `it slid along the wall: x ${sim.x.toFixed(2)}`);
  assert.equal(sim.blocked, 0, 'the house is what stops it');
  assert.equal(sim.events.filter((e) => e.t === 'bump').length, 1, 'one bump for one contact');
  assert.equal(sim.alive[0], 1, 'the house stands');
});

test('a bump says which way the wall was and how head on the hit (TOR-T23-Q7)', () => {
  const hit = (dx: number, dz: number) => {
    const sim = new Sim(row(), { objects: [at('house', 0, -6)], record: true });
    fly(sim, 60, dx, dz);
    const e = sim.events.find((b) => b.t === 'bump');
    assert.ok(e?.t === 'bump' && e.hit, 'it met the wall');
    return e.hit;
  };
  const on = hit(0, -1);
  assert.ok(Math.abs(on.x) < 1e-9 && Math.abs(on.z + 1) < 1e-9 && on.hard > 0.999, JSON.stringify(on));
  const slant = hit(0.6, -0.8);
  assert.ok(Math.abs(slant.z + 1) < 1e-9 && Math.abs(slant.hard - 0.8) < 1e-9, JSON.stringify(slant));
});

test('past the corner the saucer flies on', () => {
  // Along the wall to the right, then past the house's corner it turns up the screen unhindered.
  const sim = new Sim(row(), { objects: [at('house', 0, -6)] });
  fly(sim, 240, 0.6, -1);
  assert.ok(sim.x > HX, `past the corner: x ${sim.x.toFixed(2)}`);
  assert.ok(sim.z < -6, `and on up the screen: z ${sim.z.toFixed(2)}`);
  assert.equal(sim.blocked, -1);
});

test('a crop never stops it, nor a machine too big to lift, nor a fence', () => {
  for (const kind of ['crop', 'tractor', 'fence']) {
    const sim = new Sim(row(), { objects: [at(kind, 0, -4)] });
    fly(sim, 120, 0, -1);
    assert.ok(sim.z < -10, `${kind}: straight on, z ${sim.z.toFixed(2)}`);
    assert.equal(sim.blocked, -1, kind);
  }
});

test('the walls stand as the building is turned', () => {
  // A house turned a quarter: its depth now runs along x, so the saucer flying along +x stops HZ short of its centre.
  const sim = new Sim(row(), { objects: [at('house', 8, 0, Math.PI / 2)] });
  fly(sim, 120, 1, 0);
  assert.ok(Math.abs(sim.x - (8 - HZ - DISC)) < 1e-6, `stopped at the turned wall: x ${sim.x.toFixed(3)}`);
});

test('a building stops the saucer only until the saucer can lift it', () => {
  // At step 4 the house is liftable: the saucer flies into it and the beam takes it.
  const sim = new Sim(row({ startStep: 4 }), { objects: [at('house', 0, -8)] });
  fly(sim, 180, 0, -1);
  assert.equal(sim.alive[0], 0, 'lifted');
  assert.ok(sim.z < -12, `the saucer flew on: z ${sim.z.toFixed(2)}`);
  // A step 3 saucer is stopped by the house but not by a shed (class 3).
  for (const [kind, blocks] of [['house', true], ['shed', false]] as const) {
    const s3 = new Sim(row({ startStep: 3 }), { objects: [at(kind, 0, -10)] });
    fly(s3, 60, 0, -1);
    assert.equal(s3.blocked >= 0 || s3.z > -10 + 1, blocks, `${kind} at step 3`);
  }
});

test('a wall never pushes the saucer: a disc already into it is only kept from going further', () => {
  // The saucer starts 0.2 m into the house's front wall (as after a step up beside it) and flies along the wall.
  const z0 = -6 + HZ + DISC - 0.2;
  const sim = new Sim(row(), { objects: [at('house', 0, -6)] });
  sim.z = z0;
  fly(sim, 30, 1, 0);
  assert.ok(Math.abs(sim.z - z0) < 1e-9, `not pushed out: z ${sim.z.toFixed(4)} against ${z0.toFixed(4)}`);
  assert.ok(sim.x > 2.9, `it slides along: x ${sim.x.toFixed(2)}`);
  // Flying into the wall it stays where it was.
  fly(sim, 30, 0, -1);
  assert.ok(sim.z >= z0 - 1e-9, `kept from going further in: z ${sim.z.toFixed(4)}`);
});

test('a gap between two buildings narrower than the disc stops it, wherever it comes in; a smaller disc goes through', () => {
  // Two sheds with 1.6 m between their walls, as on level 4 (TOR-T20's round check): the step 2 disc (1.8 m) comes to
  // rest on the two corners, the step 1 disc (1 m) flies through.
  const [SX, SZ] = TUNING.kindBox.shed;
  const gap = 1.6;
  const front = -6 + SZ;
  const r2 = TUNING.beamRadius[1] * TUNING.disc;
  const rest = front + Math.sqrt(r2 * r2 - (gap / 2) ** 2);
  const pair = () => [at('shed', -SX - gap / 2, -6), at('shed', SX + gap / 2, -6)];
  for (let off = -6; off <= 6; off++) {
    for (const side of [-0.3, 0, 0.3]) {
      const sim = new Sim(row({ startStep: 2 }), { objects: pair() });
      sim.x = sim.px = off / 10;
      let least = Infinity;
      fly(sim, 240, side, -1, () => { if (Math.abs(sim.x) < gap / 2) least = Math.min(least, sim.z); });
      assert.ok(least > rest - 1e-3, `from x ${off / 10}, sideways ${side}: z ${least.toFixed(3)} against ${rest.toFixed(3)}`);
    }
  }
  const small = new Sim(row(), { objects: pair() });
  fly(small, 180, 0, -1);
  assert.ok(small.z < -6 - SZ - 1, `the step 1 disc goes through: z ${small.z.toFixed(2)}`);
  // Out of the wedge again, back and to the side.
  const back = new Sim(row({ startStep: 2 }), { objects: pair() });
  fly(back, 120, 0, -1);
  const held = back.z;
  fly(back, 30, 1, 1);
  assert.ok(back.z > held + 2 && back.x > 2, `it leaves freely: x ${back.x.toFixed(2)}, z ${back.z.toFixed(2)}`);
});

test('each building it meets bumps once: off one straight onto the next, and both walls of a corner', () => {
  // Two houses side by side, their front walls in one line and touching: a slide along the first onto the second.
  const line = new Sim(row(), { objects: [at('house', -HX, -6), at('house', HX, -6)], record: true });
  line.x = line.px = -3;
  line.z = line.pz = -6 + HZ + DISC + 0.05;
  fly(line, 80, 1, -0.3);
  const bumps = (sim: Sim) => sim.events.flatMap((e) => (e.t === 'bump' ? [e.i] : []));
  assert.ok(line.x > 2, `it slid onto the second house: x ${line.x.toFixed(2)}`);
  assert.deepEqual(bumps(line), [0, 1]);
  // A corner: a house ahead and one to the right; held in it for two seconds, one bump a house.
  const corner = new Sim(row(), { objects: [at('house', 0, -6), at('house', HX + HZ, -6 + HZ + HX, Math.PI / 2)], record: true });
  fly(corner, 180, 1, -1);
  assert.deepEqual([...bumps(corner)].sort(), [0, 1], 'one bump a house, held in the corner');
});

test("the world's edge never lets the saucer into a wall: no room between them stops it", () => {
  // A house whose side wall stands half a disc from the line the saucer keeps along the world's edge (half less 1 m).
  const lim = 30 - 1;
  for (const side of [0, 0.3, 1]) {
    const sim = new Sim(row(), { objects: [at('house', lim - DISC / 2 - HX, -6)], record: true });
    sim.x = sim.px = lim;
    const corner = { x: lim - DISC / 2, z: -6 + HZ };
    let least = Infinity;
    fly(sim, 240, side, -1, () => { least = Math.min(least, Math.hypot(sim.x - corner.x, Math.max(0, sim.z - corner.z))); });
    assert.ok(least > DISC - 1e-6, `sideways ${side}: the disc kept ${least.toFixed(3)} m off the corner, its radius ${DISC}`);
    assert.ok(sim.x <= lim + 1e-9, `inside the world: x ${sim.x}`);
  }
});

test("the windmill stops the saucer at its tower's legs, not at the open ground under its wheel and tail (TOR-T22-Q13)", () => {
  // The tower stands at the front of the model: its legs reach 1.72 m to each side and from 0.15 to 3.59 m before the centre. The saucer flies at it along
  // its own axes from each side, the windmill also turned a quarter. On the whole outline it stopped 4.1 m behind the legs and 1.4 m beside them.
  const legs = { front: 3.59, back: 0.15, side: 1.72 };
  for (const yaw of [0, Math.PI / 2]) {
    const c = Math.round(Math.cos(yaw));
    const s = Math.round(Math.sin(yaw));
    for (const [u, v, rest] of [[0, 1, legs.front], [0, -1, -legs.back], [1, 0, legs.side], [-1, 0, legs.side]]) {
      // From 12 m out on that side, through the middle of the legs (v 1.87) when it comes from the left or the right.
      const from = { u: u * 12, v: v * 12 + (u ? 1.87 : 0) };
      const sim = new Sim(row(), { objects: [at('windmill', 0, 0, yaw)] });
      sim.x = sim.px = from.u * c + from.v * s;
      sim.z = sim.pz = -from.u * s + from.v * c;
      fly(sim, 180, -(u * c + v * s), -(-u * s + v * c));
      const along = u * (sim.x * c - sim.z * s) + v * (sim.x * s + sim.z * c);
      assert.equal(sim.blocked, 0, `turned ${yaw.toFixed(2)}, from (${u}, ${v}): the windmill stops it`);
      assert.ok(Math.abs(along - (rest + DISC)) < 1e-6, `turned ${yaw.toFixed(2)}, from (${u}, ${v}): rests ${along.toFixed(3)} m out, its legs end at ${rest}`);
    }
  }
});
