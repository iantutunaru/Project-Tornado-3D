// TOR-T07 chat 3: the cure (TOR-T07-Q10). The view draws the saucer between the last two ticks; on the phone's
// timestamps (whole milliseconds, research A1; round TOR-T07-r1) the sim's own position stalls and jumps (0/2 ticks)
// while the drawn one moves about one tick's worth every frame, and with snap exactly one. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { Sim } from '../sim/sim.ts';
import { zeroTwo } from './frameLog.ts';
import { VSYNC_MS, between, snapFrame } from './smooth.ts';

interface Run { ticks: number[]; simStep: number[]; drawnStep: number[]; v: number }

/** Flies an empty level 4 (half 56 m, nothing to lift, so the speed stays) right through the main loop's clamp. */
function fly(stamps: number[], owed0: number, snap: boolean): Run {
  const sim = new Sim(LEVELS[3], { objects: [] });
  sim.advanceTicks(owed0 / 60);
  sim.move(1, 0);
  const v = sim.tuning.speed[0] / 60;
  const run: Run = { ticks: [], simStep: [], drawnStep: [], v };
  let lastX = sim.x;
  let lastDrawn = between(sim.px, sim.x, sim.owed);
  for (let k = 1; k < stamps.length; k++) {
    let dt = Math.max(0, Math.min(100, stamps[k] - stamps[k - 1]));
    if (snap) dt = snapFrame(dt);
    run.ticks.push(sim.advance(dt));
    const drawn = between(sim.px, sim.x, sim.owed);
    run.simStep.push(sim.x - lastX);
    run.drawnStep.push(drawn - lastDrawn);
    lastX = sim.x;
    lastDrawn = drawn;
  }
  return run;
}

/** The smallest and largest step in ticks, past the first frame (the start: the drawn saucer sets off a tick behind). */
const range = (xs: number[], v: number) => ({ lo: Math.min(...xs.slice(1)) / v, hi: Math.max(...xs.slice(1)) / v });

// The phone's case: a 60 Hz beat floored to whole ms (16, 17, 17 ms), the time owed just past a tick's edge, where
// the sim runs 0, 1, 2 ticks over and over (research A2's worst run).
const floored = Array.from({ length: 481 }, (_, k) => Math.floor(k * VSYNC_MS));
// The screen measured in round 1 (Safari, 59.995 Hz), floored, from a phase of 0.3 ms.
const phone = Array.from({ length: 481 }, (_, k) => Math.floor(k * (1000 / 59.995) + 0.3));

test('on whole-ms timestamps the sim stalls and jumps; the drawn saucer moves 0.9 to 1.1 ticks every frame', () => {
  for (const [stamps, owed0] of [[floored, 10], [phone, 10], [phone, 990]] as const) {
    const r = fly(stamps, owed0, false);
    const sim = range(r.simStep, r.v);
    const drawn = range(r.drawnStep, r.v);
    if (stamps === floored) {
      assert.ok(zeroTwo(r.ticks) > 50, `pairs ${zeroTwo(r.ticks)}`);
      assert.ok(sim.lo < 0.01 && sim.hi > 1.99, `sim steps ${sim.lo} to ${sim.hi} ticks`);
    }
    assert.ok(drawn.lo >= 0.9 && drawn.hi <= 1.1, `drawn steps ${drawn.lo} to ${drawn.hi} ticks (owed0 ${owed0})`);
  }
});

test('with snap the drawn saucer moves exactly one tick a frame on the same timestamps; without it, not exactly', () => {
  const snapped = fly(floored, 10, true);
  const s = range(snapped.drawnStep, snapped.v);
  assert.ok(Math.abs(s.lo - 1) < 1e-9 && Math.abs(s.hi - 1) < 1e-9, `snapped ${s.lo} to ${s.hi}`);
  const unsnapped = fly(floored, 10, false);
  const raw = range(unsnapped.drawnStep, unsnapped.v);
  assert.ok(raw.hi - raw.lo > 0.05, `unsnapped ${raw.lo} to ${raw.hi}`);
});

test('a frame with no time (a pause) leaves the drawn saucer where it was', () => {
  const r = fly([0, 17, 17, 17, 34], 500, false);
  assert.equal(r.drawnStep[1], 0);
  assert.equal(r.drawnStep[2], 0);
});

test('between draws the last tick at a full tick owed and the tick before at none', () => {
  assert.equal(between(2, 5, 0), 2);
  assert.equal(between(2, 5, 1), 5);
  assert.equal(between(2, 5, 0.5), 3.5);
});
