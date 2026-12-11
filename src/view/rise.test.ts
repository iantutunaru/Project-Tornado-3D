import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BELLY, SAUCER_HEIGHT as HEIGHT, stillFalling, suckedIn, swallowed, type Shape } from './rise.ts';
import { TUNING } from '../sim/tuning.ts';
import { CAMERA } from '../sim/sight.ts';

// Height and footprint radius in metres, and the step that first lifts it (farm_kinds.json, kinds.ts).
const THINGS = { farmer: [1.83, 0.42, 1], scarecrow: [3.05, 0.81, 2], house: [4.59, 4.05, 4], barn: [7.46, 5.03, 5], silo: [10.5, 4.97, 5], windmill: [12, 5.03, 5] } as const;
type Thing = readonly [number, number, number];
type Way = (r: number, h: number, rad: number, hgt: number, belly: number) => Shape;

const bellyAt = (step: number): number => HEIGHT[step - 1] - BELLY * TUNING.beamRadius[step - 1];
const sucked: Way = (r, h, rad, hgt, belly) => suckedIn(r, h, rad, 0.3, hgt, belly);
/** The rise before TOR-T23: the foot to 0.8 of the saucer's height, the size to 0.8. */
const before: Way = (r, _h, _rad, hgt) => { const up = r * r * (3 - 2 * r); const s = 1 - 0.2 * up; return { y: up * hgt * 0.8, tall: s, wide: s, loose: 0 }; };

/** The most a thing's top stands over the belly from a third of its rise on, metres. */
function over(way: Way, [h, rad, step]: Thing): number {
  let most = -Infinity;
  for (let r = 0.3; r <= 1.0001; r += 0.01) {
    const s = way(r, h, rad, HEIGHT[step - 1], bellyAt(step));
    const a = 0.3 * s.loose;
    most = Math.max(most, s.y + s.tall * h * Math.cos(a) + s.wide * rad * Math.sin(a) - bellyAt(step));
  }
  return most;
}

test('from a third of its rise on no thing passes the saucer\'s belly (TOR-T23-Q5)', () => {
  for (const [id, t] of Object.entries(THINGS)) assert.ok(over(sucked, t) < 1e-6, `${id}: ${over(sucked, t)} m over`);
});

test('the rise before it fails that check, by the barn\'s 5 m and more', () => {
  assert.ok(over(before, THINGS.barn) > 5);
  assert.ok(over(before, THINGS.farmer) > 0.9);
});

/** The share of its rise after which a thing's foot is hidden behind the saucer. The camera looks down at 58 degrees (CAMERA.pitch), so a
 * point under the middle is hidden while it is less than 1.6 (the pitch's tangent) of the saucer's radius under it. */
const hiddenFrom = (way: Way, [h, rad, step]: Thing): number => {
  for (let r = 0; r <= 1; r += 0.01) {
    if (way(r, h, rad, HEIGHT[step - 1], bellyAt(step)).y > HEIGHT[step - 1] - Math.tan(CAMERA.pitch * Math.PI / 180) * TUNING.beamRadius[step - 1] / 2) return r;
  }
  return 1;
};
test('its foot is seen to the end of the rise, where the old one went behind the hull', () => {
  for (const [id, t] of Object.entries(THINGS)) assert.equal(hiddenFrom(sucked, t), 1, id);
  assert.ok(hiddenFrom(before, THINGS.barn) < 0.75);
});

test('it starts whole, changes without a jump and ends taller than wide', () => {
  for (const [h, rad, step] of Object.values(THINGS)) {
    let was = suckedIn(0, h, rad, 0, HEIGHT[step - 1], bellyAt(step));
    assert.deepEqual([was.y, was.tall, was.wide], [0, 1, 1]);
    for (let r = 0.02; r <= 1.0001; r += 0.02) {
      const s = suckedIn(r, h, rad, 0, HEIGHT[step - 1], bellyAt(step));
      assert.ok(Math.abs(s.tall - was.tall) < 0.08, `a jump of ${s.tall - was.tall} at ${r}`);
      was = s;
    }
    assert.ok(was.tall > 1.3 * was.wide, `${was.tall} by ${was.wide}`);
  }
});

test('the take ends at nothing, and stretches what was not stretched yet', () => {
  assert.deepEqual(swallowed(0, 1), { tall: 1, wide: 1 });
  assert.equal(swallowed(1, 1).tall, 0);
  assert.ok(swallowed(0.3, 1).tall > 1);
  assert.ok(swallowed(0.3, 1.9).tall < 1);
});

test("what hangs at a level's end falls only while it stays won or failed: the ad's +15 s draws the rise again", () => {
  assert.equal(stillFalling('won'), true);
  assert.equal(stillFalling('failed'), true);
  assert.equal(stillFalling('ready'), false);
  assert.equal(stillFalling('playing'), false);
});
