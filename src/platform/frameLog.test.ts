// TOR-T07 chat 2: the round's per-frame log, its 0/2 tick counter (the ticket's Done when 3, from
// docs/research/tick_pattern.ts's cases) and the snap probe. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { Sim } from '../sim/sim.ts';
import { FrameLog, WINDOW_FRAMES, zeroTwo, type FrameLine, type WindowLine } from './frameLog.ts';
import { VSYNC_MS, snapFrame } from './smooth.ts';

/**
 * The ticks the game's own sim runs per frame for a series of frame timestamps, through the main loop's clamp
 * (src/main.ts), from a time owed of `owed0` thousandths of a tick (tick_pattern.ts's acc0).
 */
function ticksFor(stamps: number[], owed0: number, frameDt: (dt: number) => number = (dt) => dt): number[] {
  const sim = new Sim(LEVELS[0]);
  sim.advanceTicks(owed0 / 60);
  const out: number[] = [];
  for (let k = 1; k < stamps.length; k++) out.push(sim.advanceTicks(frameDt(Math.max(0, Math.min(100, stamps[k] - stamps[k - 1])))));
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

test('snap: timestamps floored to whole ms (16, 17, 17) run one tick a frame; unsnapped they make 0/2 pairs', () => {
  const floored = Array.from({ length: 3601 }, (_, k) => Math.floor(k * VSYNC_MS));
  // Time owed just past a tick's edge, where flooring bites: 0, 1, 2 over and over (research A2's worst run).
  const raw = ticksFor(floored, 10);
  const snapped = ticksFor(floored, 10, snapFrame);
  assert.ok(zeroTwo(raw) > 100, `raw pairs ${zeroTwo(raw)}`);
  assert.equal(zeroTwo(snapped), 0);
  assert.equal(snapFrame(13), 13);
  assert.equal(snapFrame(33), 33);
  assert.equal(snapFrame(15), VSYNC_MS);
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
