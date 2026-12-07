// The saucer's speed (rules.md section 2, TOR-T09-Q10): at every size step it crosses two thirds of the view's radius
// a second. The check is a predicate on how a sim moves; the test passes it on the game's tuning and fails it on the
// variants the phone rounds turned down (today's old table and the same pace as step 1's old one, 5 / 9), so the
// check is shown to fail in every run (SU-T20). Exact scenarios: an empty world wide enough that no wall stops it.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { LevelRow } from './levels.ts';
import { Sim } from './sim.ts';
import { MAX_STEP, TICKS_PER_SECOND, TUNING, type Tuning } from './tuning.ts';

function row(startStep: number): LevelRow {
  return {
    id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 1 }] },
    clock: 60, startStep, seed: 1, half: 400, counts: {},
  };
}

/** Runs `ticks` ticks with the direction held, then measures the speed of one more tick, m/s. */
function speedAfter(s: Sim, ticks: number, dx = 1, dz = 0): number {
  s.move(dx, dz);
  for (let i = 0; i < ticks; i++) s.update();
  const x0 = s.x;
  const z0 = s.z;
  s.update();
  return Math.hypot(s.x - x0, s.z - z0) * TICKS_PER_SECOND;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const steps = Array.from({ length: MAX_STEP }, (_, i) => i + 1);
const views = [9, 13, 19, 28, 38];

/** The rule: 6, 8.67, 12.67, 18.67, 25.33 m/s at steps 1 to 5 (two thirds of 9, 13, 19, 28, 38 m), from the first
 * tick, the same after 2 s and after a sharp turn. */
const keepsPace = (tuning: Tuning) => steps.every((st) => {
  const want = (2 / 3) * views[st - 1];
  const s = () => new Sim(row(st), { objects: [], tuning });
  const turned = s();
  speedAfter(turned, 60);
  return near(speedAfter(s(), 0), want) && near(speedAfter(s(), 120), want) && near(speedAfter(turned, 0, -1, 0.2), want);
});

test('the speed keeps two thirds of the view\'s radius a second at every step; the turned-down variants fail the check', () => {
  assert.deepEqual([...TUNING.viewRadius], views, 'the view radii this test was written for');
  assert.ok(keepsPace(TUNING), 'the game\'s tuning');
  // Today's old table: 5, 6.75, 8.5, 10.25, 12 m/s, i.e. 0.56 of the view at step 1 down to 0.32 at step 5.
  assert.ok(!keepsPace({ ...TUNING, pace: 5 / 9 }), 'step 1\'s old pace (round 2: too slow)');
  assert.ok(!keepsPace({ ...TUNING, pace: (2 / 3) * 1.2 }), '20% faster');
});

test('the speed upgrade multiplies the pace: +30% at full', () => {
  const up = new Sim(row(1), { objects: [], upgrades: { startSize: 0, speed: 5, time: 0 } });
  assert.ok(near(speedAfter(up, 0), 6 * 1.3));
});

test('the sim and the test bot read one speed: speedAt is the pace times the view radius', () => {
  const s = new Sim(row(1), { objects: [] });
  for (const st of steps) assert.ok(near(s.speedAt(st), (2 / 3) * views[st - 1]));
});
