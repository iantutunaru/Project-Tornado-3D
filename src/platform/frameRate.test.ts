// The round's frame counter (TOR-T04 Done when 4) and the playable mark: the two fixes TOR-T01's fresh read asked
// for (tickets index Notes, "The frame sender"). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FrameRate, type FpsWindow } from './frameRate.ts';
import { PlayableMark } from './playable.ts';

/** Frames at the display's beat from t0: n gaps of `ms`. Returns the windows logged and the counter. */
function beat(gaps: number[], t0 = 5000) {
  const out: FpsWindow[] = [];
  const fr = new FrameRate((w) => out.push(w), () => 'level');
  let t = t0;
  fr.frame(t);
  for (const g of gaps) fr.frame((t += g), 2);
  return { out, fr };
}

const VSYNC = 1000 / 60;

test('a steady 60 Hz run counts 60 in every second, the first included', () => {
  const { out, fr } = beat(Array(1800).fill(VSYNC));
  fr.flush();
  const s = out.flatMap((w) => w.s);
  assert.equal(out.length, 3);
  assert.equal(s.length, 30);
  assert.deepEqual([...new Set(s)], [60], `seconds: ${s.join(',')}`);
  assert.equal(out[0].avg, 60);
  assert.equal(out[0].long34, 0);
  assert.equal(out[0].ms, 10_000);
});

test('a window holds one frame per interval drawn: no frame lost or doubled at the window edges', () => {
  // 59.94 Hz with a little jitter: the sum over 30 s equals the frames drawn after the first.
  const gaps = Array.from({ length: 1798 }, (_, i) => 1000 / 59.94 + ((i * 7) % 5 - 2) * 0.05);
  const { out, fr } = beat(gaps);
  fr.flush();
  const total = out.flatMap((w) => w.s).reduce((a, b) => a + b, 0);
  const whole = Math.floor(gaps.reduce((a, b) => a + b, 0) / 1000);
  const inWhole = (() => { let t = 0, n = 0; for (const g of gaps) { t += g; if (t <= whole * 1000 + 1) n++; } return n; })();
  assert.equal(total, inWhole);
});

test('a second under 50 shows in its window, with the long frames and the longest gap', () => {
  const gaps = [...Array(120).fill(VSYNC), ...Array(20).fill(50), ...Array(300).fill(VSYNC)];
  const { out, fr } = beat(gaps);
  fr.flush();
  const s = out[0].s;
  assert.ok(Math.min(...s) < 50, `seconds: ${s.join(',')}`);
  assert.equal(out[0].long34, 20);
  assert.equal(out[0].maxGap, 50);
});

test('a stop (a pause, a hidden page) cuts the window, and the next frame starts a new count', () => {
  const gaps = [...Array(150).fill(VSYNC), 4000, ...Array(120).fill(VSYNC)];
  const { out, fr } = beat(gaps);
  fr.flush();
  assert.deepEqual(out.map((w) => w.s), [[60, 60], [60, 60]]);
});

test('playable is marked after the first frame is drawn, by the clock, not by the frame timestamp', () => {
  const marks: number[] = [];
  let clock = 0;
  const p = new PlayableMark((ms) => marks.push(ms), () => clock);
  const frameAt = 412.3; // the frame's timestamp, before its draw
  clock = 655.8; // the first draw compiled the shaders: the clock after it
  p.afterDraw(frameAt);
  clock = 700;
  p.afterDraw(429);
  assert.deepEqual(marks, [656]);
  assert.ok(p.marked);
});
