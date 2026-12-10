// The edge arrow (TOR-T10-Q3, Q4): exact scenarios on hand-placed worlds. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Arrow, ARROW_DELAY_TICKS } from './arrow.ts';
import { kindIndex } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { Sim } from './sim.ts';

function row(needs: { kind: string; n: number }[]): LevelRow {
  return {
    id: 99, setting: 'farm', role: 'build', goal: { type: needs.length > 1 ? 'mix' : 'collect', needs },
    clock: 60, startStep: 1, seed: 1, half: 60, patches: [{ type: 'field', at: 'start' }],
  };
}
const at = (kind: string, x: number, z: number) => ({ kind: kindIndex(kind), x, z });

/** Starts the clock and holds the saucer still for `ticks` ticks, the arrow looking every tick. */
function hold(sim: Sim, arrow: Arrow, ticks: number): number {
  if (sim.phase === 'ready') { sim.move(1, 0); sim.move(0, 0); }
  let got = arrow.update(sim);
  for (let k = 0; k < ticks; k++) { sim.update(); got = arrow.update(sim); }
  return got;
}

test('no goal thing in view: the arrow shows after 1.5 s, not before, and points to the goal thing', () => {
  // A farmer 30 m down the screen: the step 1 screen shows 14.6 m down (sight.test.ts).
  const sim = new Sim(row([{ kind: 'farmer', n: 1 }]), { objects: [at('crop', 3, 0), at('farmer', 0, 30)] });
  const arrow = new Arrow();
  assert.equal(hold(sim, arrow, ARROW_DELAY_TICKS - 1), -1, 'hidden at 89 ticks');
  assert.equal(hold(sim, arrow, 1), 1, 'shown at 90 ticks, on the farmer');
});

test('the arrow goes the moment a goal thing comes into view', () => {
  const sim = new Sim(row([{ kind: 'farmer', n: 1 }]), { objects: [at('farmer', 0, 30)] });
  const arrow = new Arrow();
  assert.equal(hold(sim, arrow, ARROW_DELAY_TICKS + 10), 0);
  sim.z = 18; // the farmer is now 12 m down the screen, inside the 14.6 m
  assert.equal(arrow.update(sim), -1);
});

test('a goal thing in view keeps the arrow hidden, however long', () => {
  const sim = new Sim(row([{ kind: 'farmer', n: 1 }]), { objects: [at('farmer', 0, -20)] });
  assert.equal(hold(sim, new Arrow(), 5 * 60), -1);
});

test('the nearest goal thing the saucer can lift, over a nearer one too big; the nearest of any size when none can', () => {
  // Houses (class 4) and carts (class 3) out of view to the side; the house is nearer.
  const objs = [at('house', 20, 0), at('cart', 30, 0)];
  const small = new Sim(row([{ kind: 'house', n: 1 }, { kind: 'cart', n: 1 }]), { objects: objs });
  assert.equal(hold(small, new Arrow(), ARROW_DELAY_TICKS), 0, 'step 1: neither can be lifted, the nearer house');
  const mid = new Sim({ ...row([{ kind: 'house', n: 1 }, { kind: 'cart', n: 1 }]), startStep: 3 }, { objects: objs });
  assert.equal(hold(mid, new Arrow(), ARROW_DELAY_TICKS), 1, 'step 3: the cart it can lift');
});

test('a kind the goal no longer needs is not pointed to', () => {
  const r = row([{ kind: 'farmer', n: 1 }, { kind: 'bucket', n: 1 }]);
  const sim = new Sim(r, { objects: [at('farmer', 0, 25), at('bucket', 0, 40)] });
  sim.goal[0].got = 1;
  assert.equal(hold(sim, new Arrow(), ARROW_DELAY_TICKS), 1, 'the bucket, though the farmer is nearer');
});

test("after a step up the arrow's view widens with the camera, not at once (TOR-T10-Q21)", () => {
  // Twelve crops under the beam step the size up once they have risen (9 to 13 m; the pull, a few ticks); the goal's farmer stands 11 m to the
  // side, where the screen's edge at the saucer is the view radius: out of view until the radius has eased past 11 m.
  const crops = Array.from({ length: 12 }, () => at('crop', 0, 0));
  const sim = new Sim(row([{ kind: 'farmer', n: 1 }]), { objects: [...crops, at('farmer', 11, 0)] });
  const arrow = new Arrow();
  for (let k = 0; k < 30 && sim.step < 2; k++) hold(sim, arrow, 1);
  assert.equal(sim.step, 2, 'stepped up within half a second');
  assert.equal(arrow.seen, false, 'just after the step up the farmer is still off the screen');
  hold(sim, arrow, 10);
  assert.equal(arrow.seen, false, '10 ticks in the view is about 10.4 m to the side, short of 11 m');
  hold(sim, arrow, 50);
  assert.equal(arrow.seen, true, 'within 1 s the view has eased past 11 m');
});
