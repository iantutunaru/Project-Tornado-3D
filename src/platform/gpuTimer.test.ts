// The GPU timer's queries (gpuTimer.ts, TOR-T32-Q7), against a stand-in for WebGL2. Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GpuTimer, MAX_IN_FLIGHT } from './gpuTimer.ts';

/** A WebGL2 stand-in: each query's answer is ready once `ready` is raised past its number; its time is (number + 1) ms. */
function fakeGl(withExt = true) {
  const s = { next: 0, ready: 0, disjoint: false, begun: 0, live: new Set<number>() };
  const gl = {
    QUERY_RESULT_AVAILABLE: 1, QUERY_RESULT: 2,
    getExtension: (name: string) => (withExt && name === 'EXT_disjoint_timer_query_webgl2' ? { TIME_ELAPSED_EXT: 10, GPU_DISJOINT_EXT: 11 } : null),
    createQuery: () => { const q = { n: s.next++ }; s.live.add(q.n); return q; },
    deleteQuery: (q: { n: number }) => { s.live.delete(q.n); },
    beginQuery: (_t: number, _q: unknown) => { s.begun++; },
    endQuery: (_t: number) => {},
    getQueryParameter: (q: { n: number }, p: number) => (p === 1 ? q.n < s.ready : (q.n + 1) * 1e6),
    getParameter: (p: number) => (p === 11 ? s.disjoint : null),
  };
  return { gl: gl as unknown as WebGL2RenderingContext, s };
}

test('answers come in order, in milliseconds, once ready; the queries are freed', () => {
  const { gl, s } = fakeGl();
  const t = new GpuTimer(gl);
  assert.equal(t.available, true);
  for (let k = 0; k < 3; k++) { t.begin(); t.end(); }
  assert.deepEqual(t.poll(), []);
  s.ready = 2;
  assert.deepEqual(t.poll(), [1, 2]);
  s.ready = 3;
  assert.deepEqual(t.poll(), [3]);
  assert.equal(s.live.size, 0);
});

test('a disjoint throws away every query in flight', () => {
  const { gl, s } = fakeGl();
  const t = new GpuTimer(gl);
  for (let k = 0; k < 3; k++) { t.begin(); t.end(); }
  s.ready = 3;
  s.disjoint = true;
  assert.deepEqual(t.poll(), []);
  assert.equal(t.dropped, 3);
  assert.equal(s.live.size, 0);
});

test('at most MAX_IN_FLIGHT wait; a begin without its end is not begun twice', () => {
  const { gl, s } = fakeGl();
  const t = new GpuTimer(gl);
  t.begin(); t.begin(); t.end();
  assert.equal(s.begun, 1);
  for (let k = 0; k < MAX_IN_FLIGHT + 4; k++) { t.begin(); t.end(); }
  assert.equal(s.begun, MAX_IN_FLIGHT);
});

test('after a lost context comes back the timer times frames again (the read of the diff, chat 13)', () => {
  const { gl, s } = fakeGl();
  const t = new GpuTimer(gl);
  for (let k = 0; k < MAX_IN_FLIGHT; k++) { t.begin(); t.end(); }
  // Lost: no query of the old context ever answers.
  (gl as unknown as { getQueryParameter: () => null }).getQueryParameter = () => null;
  assert.deepEqual(t.poll(), []);
  const before = s.begun;
  t.begin(); t.end();
  assert.equal(s.begun, before, 'full: nothing begun while the old queries wait');
  t.restart();
  assert.equal(t.dropped, MAX_IN_FLIGHT);
  t.begin(); t.end();
  assert.equal(s.begun, before + 1);
});

test('without the extension the timer does nothing', () => {
  const { gl, s } = fakeGl(false);
  const t = new GpuTimer(gl);
  assert.equal(t.available, false);
  t.begin(); t.end();
  assert.deepEqual(t.poll(), []);
  assert.equal(s.begun, 0);
});
