// TOR-T07 chat 2: the round's per-frame log, its 0/2 tick counter (the ticket's Done when 3, from
// docs/research/tick_pattern.ts's cases). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { Sim } from '../sim/sim.ts';
import { FrameLog, MAX_PENDING, WINDOW_FRAMES, zeroTwo, type FrameLine, type WindowLine } from './frameLog.ts';

const VSYNC_MS = 1000 / 60;

/**
 * The ticks the game's own sim runs per frame for a series of frame timestamps, through the main loop's clamp
 * (src/main.ts), from a time owed of `owed0` thousandths of a tick (tick_pattern.ts's acc0).
 */
function ticksFor(stamps: number[], owed0: number): number[] {
  const sim = new Sim(LEVELS[0]);
  sim.advanceTicks(owed0 / 60);
  const out: number[] = [];
  for (let k = 1; k < stamps.length; k++) out.push(sim.advanceTicks(Math.max(0, Math.min(100, stamps[k] - stamps[k - 1]))));
  return out;
}

const steady = Array.from({ length: 601 }, (_, k) => k * VSYNC_MS);
const early = steady.slice();
early[300] -= 1;

test('a steady 60 Hz series runs one tick a frame: no 0/2 pair', () => {
  const t = ticksFor(steady, 500);
  assert.equal(zeroTwo(t), 0);
  assert.deepEqual([...new Set(t)], [1]);
});

test('one frame 1 ms early, just past a tick, gives exactly one 0/2 pair (the case "no pair" must fail on)', () => {
  const t = ticksFor(early, 5);
  assert.equal(zeroTwo(t), 1);
  assert.equal(t[299], 0);
  assert.equal(t[300], 2);
});

test('the same early frame in the middle of a tick changes nothing', () => {
  assert.equal(zeroTwo(ticksFor(early, 500)), 0);
});

test('zeroTwo counts a 0 on either side of a 2, and not a 0 beside 1s', () => {
  assert.equal(zeroTwo([1, 2, 0, 1]), 1);
  assert.equal(zeroTwo([1, 0, 2, 1]), 1);
  assert.equal(zeroTwo([2, 0, 2]), 1);
  assert.equal(zeroTwo([1, 0, 1, 1]), 0);
});

function lines(log: FrameLog) {
  const all = log.take(true);
  return { f: all.filter((l): l is FrameLine => !('w' in l)), w: all.filter((l): l is WindowLine => 'w' in l) };
}

test('frame lines: the first frame only starts the count; gap, lag, step, ticks and pointer events since the frame before', () => {
  const log = new FrameLog(() => 'level');
  log.frame(1000, 1001, 1003, 1, 0.2);
  log.pointer('down', 1010);
  log.pointer('move', 1012);
  log.pointer('move', 1014);
  log.note('lift');
  log.note('lift');
  log.frame(1017, 1018.5, 1020, 2, 0.25);
  log.pointer('up', 1030);
  log.frame(1033, 1034, 1035, 0, 0.5);
  const { f, w } = lines(log);
  assert.equal(f.length, 2);
  assert.deepEqual(
    { gap: f[0].gap, lag: f[0].lag, step: f[0].step, ticks: f[0].ticks, pd: f[0].pd, pm: f[0].pm, pu: f[0].pu, down: f[0].down, up: f[0].up, ev: f[0].ev },
    { gap: 17, lag: 1.5, step: 1.5, ticks: 2, pd: 1, pm: 2, pu: 0, down: 7, up: undefined, ev: 'lift' },
  );
  assert.deepEqual({ pd: f[1].pd, pu: f[1].pu, down: f[1].down, up: f[1].up, ev: f[1].ev }, { pd: 0, pu: 1, down: 23, up: 3, ev: '' });
  assert.equal(w.length, 1);
  assert.deepEqual({ n: w[0].n, ms: w[0].ms, t0: w[0].t0, t2: w[0].t2, z2: w[0].z2 }, { n: 2, ms: 33, t0: 1, t2: 1, z2: 1 });
});

test('a stop (a pause, a hidden page) starts afresh: the frame after it is not a frame line', () => {
  const log = new FrameLog(() => 'level');
  log.frame(0, 0, 1, 1, 0);
  log.frame(17, 17, 18, 1, 0);
  log.frame(2000, 2000, 2001, 1, 0);
  log.frame(2017, 2017, 2018, 1, 0);
  const { f, w } = lines(log);
  assert.deepEqual(f.map((l) => l.gap), [17, 17]);
  assert.equal(w.length, 2);
});

test('a window line every WINDOW_FRAMES frames, none lost or doubled', () => {
  const log = new FrameLog(() => 'level');
  for (let k = 0; k <= WINDOW_FRAMES * 2 + 10; k++) log.frame(k * 17, k * 17, k * 17 + 1, 1, 0);
  const { f, w } = lines(log);
  assert.equal(f.length, WINDOW_FRAMES * 2 + 10);
  assert.deepEqual(w.map((l) => l.n), [WINDOW_FRAMES, WINDOW_FRAMES, 10]);
});

test('lines a send did not deliver go back in front of the lines since', () => {
  const log = new FrameLog(() => 'level');
  log.frame(0, 0, 1, 1, 0);
  log.frame(17, 17, 18, 1, 0);
  const first = log.take();
  log.frame(34, 34, 35, 1, 0);
  log.putBack(first);
  assert.deepEqual(log.take().map((l) => ('at' in l ? l.at : -1)), [17, 34]);
});

test('lines waiting for a send stop at MAX_PENDING, the newest kept (a long outage would pass the 2 MB a request the receiver takes)', () => {
  const log = new FrameLog(() => 'level');
  for (let k = 0; k <= MAX_PENDING + 100; k++) log.frame(k * 17, k * 17, k * 17 + 1, 1, 0);
  const failed = log.take();
  log.frame((MAX_PENDING + 101) * 17, 0, 1, 1, 0);
  log.putBack(failed);
  const kept = log.take().filter((l): l is FrameLine => 'at' in l);
  assert.ok(kept.length <= MAX_PENDING, `kept ${kept.length}`);
  assert.equal(kept[kept.length - 1].at, (MAX_PENDING + 101) * 17);
  assert.ok(kept[0].at > 17, `oldest kept at ${kept[0].at}`);
});

test('a frame line carries the GPU timer answers that came in by it, and none without them (TOR-T32-Q7)', () => {
  const log = new FrameLog(() => 'level');
  log.frame(1000, 1000, 1002, 1, 0);
  log.frame(1016, 1016, 1018, 1, 0, [4.21, 3.9]);
  log.frame(1033, 1033, 1035, 1, 0);
  const [a, b] = log.take() as FrameLine[];
  assert.deepEqual(a.gpu, [4.21, 3.9]);
  assert.equal('gpu' in b, false);
});

test('GPU answers that come in on the first frame, or the first after a stop, go on the next line (the read of the diff, chat 13)', () => {
  const log = new FrameLog(() => 'level');
  log.frame(1000, 1000, 1002, 1, 0, [5]);
  log.frame(1016, 1016, 1018, 1, 0, [6]);
  log.frame(9000, 9000, 9002, 1, 0, [7]); // after a stop: only starts the count again
  log.frame(9016, 9016, 9018, 1, 0);
  const lines = log.take().filter((l): l is FrameLine => 'at' in l);
  assert.deepEqual(lines.map((l) => l.gpu), [[5, 6], [7]]);
});
