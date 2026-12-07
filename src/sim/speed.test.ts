// The speed variants (TOR-T09-Q1 to Q4). Each variant has a check, a predicate on how a sim of that variant moves; a
// test passes the check on its own variant and fails it on every other one (SU-T20), so the check is shown to tell
// the variants apart in every run. Exact scenarios: an empty world wide enough that no wall stops the saucer.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { LevelRow } from './levels.ts';
import { Sim } from './sim.ts';
import { MAX_STEP, SPEED_FEELS, TICKS_PER_SECOND, TUNING, type SpeedFeel } from './tuning.ts';

function row(startStep: number): LevelRow {
  return {
    id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 1 }] },
    clock: 60, startStep, seed: 1, half: 400, counts: {},
  };
}

const sim = (feel: SpeedFeel, step = 1, speedK?: number) => new Sim(row(step), { objects: [], speed: feel, speedK });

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

/** Today: the speed table, at once and still after 2 s. */
const isToday = (feel: SpeedFeel) => steps.every((st) =>
  near(speedAfter(sim(feel, st), 0), TUNING.speed[st - 1]) && near(speedAfter(sim(feel, st), 120), TUNING.speed[st - 1]));

/** Faster flat: the table times 1.4 at every step (7, 9.45, 11.9, 14.35, 16.8), at once and still after 2 s. */
const isFlat = (feel: SpeedFeel) => steps.every((st) => {
  const want = TUNING.speed[st - 1] * 1.4;
  return near(speedAfter(sim(feel, st), 0), want) && near(speedAfter(sim(feel, st), 120), want);
});

/** Constant on screen: speed over view radius is step 1's 5 / 9 at every step (5, 7.22, 10.56, 15.56, 21.11). */
const isScreen = (feel: SpeedFeel) => steps.every((st) =>
  near(speedAfter(sim(feel, st), 0) / TUNING.viewRadius[st - 1], 5 / 9) &&
  near(speedAfter(sim(feel, st), 120) / TUNING.viewRadius[st - 1], 5 / 9));

/** The first tick of a drag already holds one ramp tick of the bonus (built, then moved): 1 / 60 of +40%. */
const firstTick = (base: number) => base * (1 + 0.4 / 60);

/** Momentum: today's speed plus one ramp tick at the first tick, today's times 1.4 after 1 s held, and back to
 * today's after a 90 degree turn. */
const isMomentum = (feel: SpeedFeel) => steps.every((st) => {
  const base = TUNING.speed[st - 1];
  if (!near(speedAfter(sim(feel, st), 0), firstTick(base))) return false;
  const s = sim(feel, st);
  if (!near(speedAfter(s, 60), base * 1.4)) return false;
  return near(speedAfter(s, 0, 0, 1), base);
});

const checks: Record<SpeedFeel, (feel: SpeedFeel) => boolean> = {
  today: isToday, flat: isFlat, screen: isScreen, momentum: isMomentum,
};

for (const feel of SPEED_FEELS) {
  test(`speed variant ${feel}: its check passes on it and fails on every other variant`, () => {
    for (const other of SPEED_FEELS) {
      assert.equal(checks[feel](other), other === feel, `${feel}'s check on ${other}`);
    }
  });
}

test('momentum builds over 1 s: half the bonus after half a second', () => {
  assert.ok(near(speedAfter(sim('momentum'), 29), 5 * 1.2), 'the 30th tick moves at 5 * (1 + 0.4 * 30 / 60)');
});

test('momentum: a 45 degree turn keeps about 70% of the bonus, a gentle curve nearly all', () => {
  const sharp = sim('momentum');
  speedAfter(sharp, 60);
  const after45 = speedAfter(sharp, 0, 1, 1);
  assert.ok(near(after45, 5 * (1 + 0.4 * Math.SQRT1_2)), `45 degrees: ${after45}`);

  // One degree a tick: the heading 15 ticks back is 15 degrees off, so the bonus holds at cos 15 = 0.966.
  const curve = sim('momentum');
  speedAfter(curve, 60);
  let v = 0;
  for (let k = 1; k <= 60; k++) {
    const a = (k * Math.PI) / 180;
    v = speedAfter(curve, 0, Math.cos(a), Math.sin(a));
  }
  assert.ok(near(v, 5 * (1 + 0.4 * Math.cos((15 * Math.PI) / 180))), `curve: ${v}`);
});

test('momentum: letting go resets the bonus', () => {
  const s = sim('momentum');
  speedAfter(s, 60);
  s.move(0, 0);
  s.update();
  assert.equal(s.momentum, 0);
  assert.ok(near(speedAfter(s, 0), firstTick(5)), 'the next drag starts again from today\'s speed');
});

test('the link\'s k scales the variant\'s speed, upgrades on top', () => {
  assert.ok(near(speedAfter(sim('today', 1, 1.25), 0), 6.25));
  assert.ok(near(speedAfter(sim('screen', 3, 1.25), 0), (5 / 9) * 19 * 1.25));
  const up = new Sim(row(1), { objects: [], speed: 'flat', speedK: 1.25, upgrades: { startSize: 0, speed: 5, time: 0 } });
  assert.ok(near(speedAfter(up, 0), 5 * 1.4 * 1.25 * 1.3));
});
