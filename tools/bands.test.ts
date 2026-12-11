// The bands by role and the clock's fit points (rules.md section 5, TOR-T06-Q13, TOR-T10-Q5). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { fitClock, judge } from './bands.ts';

const w = (low: number, mid: number, high: number, runs = 200) =>
  ({ low: { wins: low, runs }, mid: { wins: mid, runs }, high: { wins: high, runs } });
const passes = (level: number, role: Parameters<typeof judge>[1], clock: number, wins: ReturnType<typeof w>) =>
  judge(level, role, clock, wins).map((v) => `${v.target}: ${v.pass ? 'pass' : 'FAIL'}`);

test('teach: low at least 98%, mid always; no high band, no length rule before level 6', () => {
  assert.deepEqual(passes(1, 'teach', 20, w(197, 200, 0)), ['teach: low wins at least 98%: pass', 'teach: mid wins 100%: pass']);
  assert.deepEqual(passes(1, 'teach', 20, w(195, 199, 0)), ['teach: low wins at least 98%: FAIL', 'teach: mid wins 100%: FAIL']);
});

test('build-up: low 70 to 90%, mid at least 95%; both edges of the low band fail', () => {
  assert.deepEqual(passes(4, 'build', 30, w(160, 192, 200)), ['build: low wins 70% to 90%: pass', 'build: mid wins at least 95%: pass']);
  assert.deepEqual(passes(4, 'build', 30, w(139, 189, 200)), ['build: low wins 70% to 90%: FAIL', 'build: mid wins at least 95%: FAIL']);
  assert.deepEqual(passes(4, 'build', 30, w(181, 200, 200))[0], 'build: low wins 70% to 90%: FAIL');
});

test('relief: low at least 90%, mid always', () => {
  assert.deepEqual(passes(7, 'relief', 50, w(185, 200, 200)).slice(0, 2), ['relief: low wins at least 90%: pass', 'relief: mid wins 100%: pass']);
  assert.deepEqual(passes(7, 'relief', 50, w(175, 200, 200))[0], 'relief: low wins at least 90%: FAIL');
});

test('peak: low 35 to 55%, mid at least 95%, high at least 95% (TOR-T10-Q8)', () => {
  assert.deepEqual(passes(6, 'peak', 30, w(80, 192, 196)).slice(0, 3),
    ['peak: low wins 35% to 55%: pass', 'peak: mid wins at least 95%: pass', 'peak: high wins at least 95%: pass']);
  assert.deepEqual(passes(6, 'peak', 30, w(120, 175, 185)).slice(0, 3),
    ['peak: low wins 35% to 55%: FAIL', 'peak: mid wins at least 95%: FAIL', 'peak: high wins at least 95%: FAIL']);
  assert.equal(passes(6, 'peak', 30, w(69, 200, 200))[0], 'peak: low wins 35% to 55%: FAIL');
});

test('from level 6 the screen clock must lie within 25 to 40 s (TOR-T10-Q7)', () => {
  assert.equal(passes(6, 'peak', 25, w(90, 144, 196))[3], 'length: screen clock 25 to 40 s: pass');
  assert.equal(passes(10, 'peak', 40, w(90, 144, 196))[3], 'length: screen clock 25 to 40 s: pass');
  assert.equal(passes(10, 'peak', 41, w(90, 144, 196))[3], 'length: screen clock 25 to 40 s: FAIL');
  assert.equal(passes(8, 'build', 24, w(160, 200, 200))[2], 'length: screen clock 25 to 40 s: FAIL');
  assert.equal(judge(5, 'build', 20, w(160, 200, 200)).length, 2, 'no length rule on level 5');
});

test('a relief level may run down to 20 s (TOR-T30-Q3)', () => {
  assert.equal(passes(16, 'relief', 20, w(190, 200, 200))[2], 'length: screen clock 20 to 40 s: pass');
  assert.equal(passes(16, 'relief', 19, w(190, 200, 200))[2], 'length: screen clock 20 to 40 s: FAIL');
  assert.equal(passes(16, 'relief', 41, w(190, 200, 200))[2], 'length: screen clock 20 to 40 s: FAIL');
});

test('the fit points: teach 1.2 x low p99 to 5 s, build low 80%, relief low 95%, peak low 40%', () => {
  // 100 runs a skill, times 1 to 100 s: the value at share p is the run at index floor(p * 100).
  const t = Array.from({ length: 100 }, (_, i) => i + 1);
  const times = { low: t, mid: t.map((x) => x / 2), high: t };
  assert.equal(fitClock('teach', times), 120); // 100 x 1.2 = 120
  assert.equal(fitClock('build', times), 81);
  assert.equal(fitClock('relief', times), 96);
  assert.equal(fitClock('peak', times), 41); // the low bot's run at index 40 (TOR-T10-Q8)
  // A low bot that never wins a run past its 80th gives an endless build clock: the fit says so.
  assert.equal(fitClock('build', { ...times, low: [...t.slice(0, 79), ...Array(21).fill(Infinity)] }), Infinity);
});
