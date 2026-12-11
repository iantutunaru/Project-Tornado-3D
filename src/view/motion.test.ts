import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Motion, MOTIONS, type MotionStyle, OVER } from './motion.ts';

/** Flies at full speed along +x for a second, stops for two, and returns how often the lean crossed level after the stop. */
function swings(style: MotionStyle, fps = 60): { top: number; end: number; crossed: number } {
  const m = new Motion();
  for (let i = 0; i < fps; i++) m.frame(style, 1 / fps, 1, 0);
  const top = m.x;
  let crossed = 0;
  let side = 1;
  for (let i = 0; i < 2 * fps; i++) {
    m.frame(style, 1 / fps, 0, 0);
    // A swing a player can see: past level by a tenth of the lean.
    if (m.x * side < -0.1 * style.lean) { crossed++; side = -side; }
  }
  return { top, end: m.x, crossed };
}

test('A levels off with no swing, B swings once past level, C two or three times (TOR-T23-Q1)', () => {
  assert.equal(swings(MOTIONS.A).crossed, 0);
  assert.equal(swings(MOTIONS.B).crossed, 1);
  const c = swings(MOTIONS.C).crossed;
  assert.ok(c >= 2 && c <= 3, `C swung ${c} times`);
});

test('each leans into the flight by its own angle and is level again two seconds after a stop', () => {
  for (const s of Object.values(MOTIONS)) {
    const { top, end } = swings(s);
    assert.ok(Math.abs(top - s.lean) < 0.2 * s.lean, `leans ${top} of ${s.lean}`);
    assert.ok(Math.abs(end) < 0.05 * s.lean, `ends at ${end}`);
  }
});

test('it moves alike at 30, 60 and 120 frames a second, read on the way into the lean', () => {
  for (const s of Object.values(MOTIONS)) {
    const at = (fps: number) => { const m = new Motion(); for (let i = 0; i < fps / 10; i++) m.frame(s, 1 / fps, 1, 0); return m.x; };
    const [a, b, c] = [30, 60, 120].map(at);
    assert.ok(Math.abs(a - b) < 0.03 * s.lean && Math.abs(c - b) < 0.03 * s.lean, `${a} ${b} ${c}`);
  }
});

test('flown to and fro in any rhythm, no version tips much past its lean at full speed (round 1\'s check)', () => {
  for (const [id, style] of Object.entries(MOTIONS)) {
    for (let half = 0.1; half <= 1; half += 0.05) {
      const m = new Motion();
      let most = 0;
      for (let t = 0; t < 8; t += 1 / 60) {
        m.frame(style, 1 / 60, Math.floor(t / half) % 2 ? -1 : 1, 0);
        const l = m.lean(style);
        most = Math.max(most, Math.hypot(l.x, l.z));
      }
      assert.ok(most <= style.lean + OVER + style.rock * 2, `${id}, turning every ${half.toFixed(2)} s: ${(most * 180 / Math.PI).toFixed(0)} degrees`);
    }
  }
});
