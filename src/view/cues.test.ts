// The cues (cues.ts, TOR-T12-Q41, Q43): the lift cue marks only what the beam lifts now and follows the step, the too-big
// yellow fades by the wobble's end, the fixed prop's flicker ends plain, a plant at rest does not move. Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_STEP } from '../sim/tuning.ts';
import { canLift, cueMarks, flickerTint, FLICKER_SECONDS, liftTint, LIFT_CUES, readCue, readGoal, swayTilt, tooBigTint, WARM, YELLOW_FADE, YELLOW_HOLD } from './cues.ts';

const plain = [1, 1, 1];

test('the lift cue colours only what can be lifted at this step, and follows the step up', () => {
  // A class 3 thing (a tractor): not liftable at step 2, liftable at step 3.
  assert.deepEqual(liftTint('warm', canLift(3, 2), 0), plain);
  assert.deepEqual(liftTint('warm', canLift(3, 3), 0), WARM);
  for (const cue of LIFT_CUES) assert.deepEqual(liftTint(cue, false, 0.3), plain, cue);
  // The outline draws a hull and leaves the colour alone; none leaves it alone too.
  assert.deepEqual(liftTint('outline', true, 0), plain);
  assert.deepEqual(liftTint('none', true, 0), plain);
});

test('the pulse breathes between a share of the warm tint and all of it', () => {
  const lo = liftTint('pulse', true, 0)[0];
  const hi = liftTint('pulse', true, 0.55)[0];
  assert.ok(lo > 1 && lo < WARM[0], `low ${lo}`);
  assert.ok(Math.abs(hi - WARM[0]) < 1e-3, `high ${hi}`);
});

test('too big: yellow from the wobble, held across the next wobble the sim sends, its own colour once the beam has left', () => {
  const start = tooBigTint(0);
  assert.ok(start[0] > 1.3 && start[1] > 1.3 && start[2] < start[1] - 0.6, `start ${start}`); // yellow: red and green well over blue
  // The sim wobbles a touching thing every half second: the yellow must not have faded by then.
  assert.deepEqual(tooBigTint(0.5), start);
  assert.deepEqual(tooBigTint(YELLOW_HOLD + YELLOW_FADE), plain);
});

test('the flicker dims a fixed prop and ends plain', () => {
  const mid = flickerTint(FLICKER_SECONDS / 6);
  assert.ok(mid[0] < 0.8, `mid ${mid}`);
  assert.deepEqual(flickerTint(FLICKER_SECONDS * 1.1), plain); // past its end (at the end itself the blink is back at plain)
  assert.deepEqual(flickerTint(-0.1), plain);
});

test('a plant out of the beam\'s hold stands still; in it, it bends, a tree less than grass', () => {
  assert.equal(Math.abs(swayTilt(0.37, 0, 1, 0)), 0);
  const grass = Math.abs(swayTilt(0.1, 1, 0, 0));
  const tree = Math.abs(swayTilt(0.1, 1, 0, 0.75));
  assert.ok(grass > 0.1, `grass ${grass}`);
  assert.ok(tree > 0 && tree < grass / 2, `tree ${tree}`);
});

test('the switches fall back to the picks on anything unknown: warm and the goal marker B (TOR-T12-Q69, Q89)', () => {
  assert.equal(readCue('outline'), 'outline');
  assert.equal(readCue('glow'), 'warm');
  assert.equal(readCue(null), 'warm');
  assert.equal(readGoal('pin'), 'pin');
  assert.equal(readGoal('arrow'), 'pillarB');
  assert.equal(readGoal(null), 'pillarB');
  assert.equal(readGoal('pillar'), 'pillar');
});

test('the lift cue marks what can be lifted at steps 1 to 4 and nothing at the last step (TOR-T12-Q70)', () => {
  assert.ok(cueMarks(1, 1) && cueMarks(3, 3) && cueMarks(4, 4) && cueMarks(1, 4), 'marked below the last step');
  assert.ok(!cueMarks(4, 3), 'a thing too big yet is not marked');
  for (let cls = 1; cls <= MAX_STEP; cls++) assert.ok(!cueMarks(cls, MAX_STEP), `class ${cls} marked at the last step`);
  assert.deepEqual(liftTint('warm', cueMarks(1, MAX_STEP), 0), plain);
});
