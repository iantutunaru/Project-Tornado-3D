import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BELLY, suckedIn } from './rise.ts';
import { TUNING } from '../sim/tuning.ts';

// The scene's numbers (scene.ts): the saucer's height by step and how far up a rising thing's foot goes.
const HEIGHT = [3.2, 4.2, 6, 9, 13];
const TOP = 0.8;
// Height and footprint radius in metres, and the step that first lifts it (farm_kinds.json, kinds.ts).
const THINGS = { farmer: [1.83, 0.42, 1], scarecrow: [3.05, 0.81, 2], house: [4.59, 4.05, 4], barn: [7.46, 5.03, 5], silo: [10.5, 4.97, 5], windmill: [12, 5.03, 5] } as const;

/** The most a thing's top stands over the belly from `from` of its rise on, metres. */
function over(shape: typeof suckedIn, [h, rad, step]: readonly [number, number, number], from: number): number {
  const belly = HEIGHT[step - 1] - BELLY * TUNING.beamRadius[step - 1];
  let most = -Infinity;
  for (let r = from; r <= 1.0001; r += 0.01) {
    const y = r * r * (3 - 2 * r) * HEIGHT[step - 1] * TOP;
    const s = shape(r, y, h, rad, 0.3, belly);
    const a = 0.3 * s.loose;
    most = Math.max(most, y + s.tall * h * Math.cos(a) + s.wide * rad * Math.sin(a) - belly);
  }
  return most;
}

test('from a third of its rise on no thing passes the saucer\'s belly (TOR-T23-Q5)', () => {
  for (const [id, t] of Object.entries(THINGS)) assert.ok(over(suckedIn, t, 0.3) < 1e-6, `${id}: ${over(suckedIn, t, 0.3)} m over`);
});

test('the rise before it fails that check, by the barn\'s 5 m and more', () => {
  const before: typeof suckedIn = (r) => { const s = 1 - 0.2 * r * r * (3 - 2 * r); return { tall: s, wide: s, loose: 0 }; };
  assert.ok(over(before, THINGS.barn, 0.3) > 5);
  assert.ok(over(before, THINGS.farmer, 0.3) > 0.9);
});

test('it starts whole, changes without a jump and ends taller than wide', () => {
  for (const [h, rad, step] of Object.values(THINGS)) {
    const belly = HEIGHT[step - 1] - BELLY * TUNING.beamRadius[step - 1];
    let was = suckedIn(0, 0, h, rad, 0, belly);
    assert.deepEqual([was.tall, was.wide], [1, 1]);
    for (let r = 0.02; r <= 1.0001; r += 0.02) {
      const s = suckedIn(r, r * r * (3 - 2 * r) * HEIGHT[step - 1] * TOP, h, rad, 0, belly);
      assert.ok(Math.abs(s.tall - was.tall) < 0.08, `a jump of ${s.tall - was.tall} at ${r}`);
      was = s;
    }
    assert.ok(was.tall > 2 * was.wide);
  }
});
