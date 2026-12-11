import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Motion, MOTION, type MotionStyle } from './motion.ts';

/** A loose spring, the one flown as version C in round 1: what the checks must refuse. */
const LOOSE: MotionStyle = { ...MOTION, damp: 0.2 };

/** Flies at full speed along +x for a second, stops for two, and returns how often the lean crossed level after the stop. */
function swings(style: MotionStyle, fps = 60): { top: number; end: number; crossed: number } {
  const m = new Motion(style);
  for (let i = 0; i < fps; i++) m.frame(1 / fps, 1, 0);
  const top = m.x;
  let crossed = 0;
  let side = 1;
  for (let i = 0; i < 2 * fps; i++) {
    m.frame(1 / fps, 0, 0);
    // A swing a player can see: past level by a tenth of the lean.
    if (m.x * side < -0.1 * style.lean) { crossed++; side = -side; }
  }
  return { top, end: m.x, crossed };
}

test('it levels off after a stop with no swing past level, where a loose spring swings (TOR-T23-Q1, Q12)', () => {
  assert.equal(swings(MOTION).crossed, 0);
  assert.ok(swings(LOOSE).crossed >= 2);
});

test('it leans into the flight by its angle and is level again two seconds after a stop', () => {
  const { top, end } = swings(MOTION);
  assert.ok(Math.abs(top - MOTION.lean) < 0.05 * MOTION.lean, `leans ${top} of ${MOTION.lean}`);
  assert.ok(Math.abs(end) < 0.05 * MOTION.lean, `ends at ${end}`);
});

test('it moves alike at 30, 60 and 120 frames a second, read on the way into the lean', () => {
  const at = (fps: number) => { const m = new Motion(); for (let i = 0; i < fps / 10; i++) m.frame(1 / fps, 1, 0); return m.x; };
  const [a, b, c] = [30, 60, 120].map(at);
  assert.ok(Math.abs(a - b) < 0.03 * MOTION.lean && Math.abs(c - b) < 0.03 * MOTION.lean, `${a} ${b} ${c}`);
});

/** The most it tips, radians, flown to and fro in any rhythm from 0.1 to 1 s a way. */
function most(style: MotionStyle): number {
  let top = 0;
  for (let half = 0.1; half <= 1; half += 0.05) {
    const m = new Motion(style);
    for (let t = 0; t < 8; t += 1 / 60) {
      m.frame(1 / 60, Math.floor(t / half) % 2 ? -1 : 1, 0);
      const l = m.lean();
      top = Math.max(top, Math.hypot(l.x, l.z));
    }
  }
  return top;
}

test('flown to and fro in any rhythm it never tips past its lean and its rocking, where a loose spring does (round 1\'s check)', () => {
  const limit = MOTION.lean + MOTION.rock * 2;
  assert.ok(most(MOTION) <= limit, `${most(MOTION)} of ${limit}`);
  assert.ok(most(LOOSE) > limit);
});
