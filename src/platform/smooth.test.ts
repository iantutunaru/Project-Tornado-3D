// TOR-T07 chat 3: the cure (TOR-T07-Q10). The view draws the saucer between the last two ticks; on the phone's
// timestamps (whole milliseconds, research A1; round TOR-T07-r1) the sim's own position stalls and jumps (0/2 ticks)
// while the drawn one moves about one tick's worth every frame. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { Sim } from '../sim/sim.ts';
import { zeroTwo } from './frameLog.ts';
import { between } from './smooth.ts';

const VSYNC_MS = 1000 / 60;

interface Run { ticks: number[]; simStep: number[]; drawnStep: number[]; v: number }

/** Flies an empty level 4 row in a 200 m world (nothing to lift, so the speed stays) right through the main loop's clamp. */
function fly(stamps: number[], owed0: number): Run {
  // A world wide enough that the straight flight never meets its edge (level 4's own row is 46 m; TOR-T10).
  const sim = new Sim({ ...LEVELS[3], half: 200 }, { objects: [] });
  sim.advanceTicks(owed0 / 60);
  sim.move(1, 0);
  const v = sim.speedNow / 60;
  const run: Run = { ticks: [], simStep: [], drawnStep: [], v };
  let lastX = sim.x;
  let lastDrawn = between(sim.px, sim.x, sim.owed);
  for (let k = 1; k < stamps.length; k++) {
    const dt = Math.max(0, Math.min(100, stamps[k] - stamps[k - 1]));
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
    const r = fly(stamps, owed0);
    const sim = range(r.simStep, r.v);
    const drawn = range(r.drawnStep, r.v);
    if (stamps === floored) {
      assert.ok(zeroTwo(r.ticks) > 50, `pairs ${zeroTwo(r.ticks)}`);
      assert.ok(sim.lo < 0.01 && sim.hi > 1.99, `sim steps ${sim.lo} to ${sim.hi} ticks`);
    }
    assert.ok(drawn.lo >= 0.9 && drawn.hi <= 1.1, `drawn steps ${drawn.lo} to ${drawn.hi} ticks (owed0 ${owed0})`);
  }
});

test('a frame with no time (a pause) leaves the drawn saucer where it was', () => {
  const r = fly([0, 17, 17, 17, 34], 500);
  assert.equal(r.drawnStep[1], 0);
  assert.equal(r.drawnStep[2], 0);
});

test('between draws the last tick at a full tick owed and the tick before at none', () => {
  assert.equal(between(2, 5, 0), 2);
  assert.equal(between(2, 5, 1), 5);
  assert.equal(between(2, 5, 0.5), 3.5);
});

test('the sim keeps where the saucer was before the last tick, and the share of a tick owed', () => {
  const sim = new Sim(LEVELS[0]);
  sim.update();
  assert.equal(sim.px, sim.x); // not playing yet: nothing moves
  sim.move(1, 0);
  sim.update();
  assert.ok(sim.x > sim.px, `x ${sim.x} px ${sim.px}`);
  assert.equal(sim.px, 0);
  assert.equal(sim.advanceTicks(VSYNC_MS / 2), 0);
  assert.ok(Math.abs(sim.owed - 0.5) < 1e-9, `owed ${sim.owed}`);
});

test('once the level ends, the next tick leaves no gap between the last two positions (the view would slide back)', () => {
  const sim = new Sim(LEVELS[0]);
  for (let k = 0; k < 100_000 && (k === 0 || sim.phase === 'playing'); k++) { sim.move(k % 2 ? 1 : -1, 0); sim.update(); }
  assert.notEqual(sim.phase, 'playing');
  assert.notEqual(sim.px, sim.x); // the tick that ended it still moved
  sim.update();
  assert.equal(sim.px, sim.x);
});
