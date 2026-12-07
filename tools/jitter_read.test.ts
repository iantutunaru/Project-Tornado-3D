// TOR-T07 chat 2: the frames file reader (tools/jitter_read.ts) on frames files made by the game's own FrameLog.
// Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FrameLog } from '../src/platform/frameLog.ts';
import { LEVELS } from '../src/sim/levels.ts';
import { Sim } from '../src/sim/sim.ts';
import { analyse } from './jitter_read.ts';


interface F { at: number; ticks?: number; down?: number; up?: number; send?: boolean; step?: number }

/** A frames file from frame timestamps; pointer downs and ups at their own times, before the frame they precede. */
function file(frames: F[], head: Record<string, unknown> = {}) {
  const log = new FrameLog(() => 'level');
  for (const f of frames) {
    if (f.down !== undefined) log.pointer('down', f.down);
    if (f.up !== undefined) log.pointer('up', f.up);
    if (f.send) log.note('send');
    log.frame(f.at, f.at + 0.5, f.at + 0.5 + (f.step ?? 2), f.ticks ?? 1, 0.5);
  }
  return [{ head: true, ...head }, ...log.take(true)] as unknown as Record<string, unknown>[];
}

/** The reader with nothing left out as the load (these series have no load). */
const read = (lines: Record<string, unknown>[]) => analyse(lines, 0);

const beat = (n: number, hz = 60, floor = false): F[] =>
  Array.from({ length: n }, (_, k) => ({ at: floor ? Math.floor((k * 1000) / hz) : (k * 1000) / hz }));

test('a steady 60 Hz run: 60 Hz, no 0/2 pair, no long frame', () => {
  const r = read(file(beat(3601)));
  assert.equal(r.frames, 3600);
  assert.equal(r.hz, 60);
  assert.equal(r.z2, 0);
  assert.equal(r.long.length, 0);
  assert.equal(r.secsWithPair, 0);
});

test('the screen rate tells 59.94 Hz from 60, also with missed refreshes; whole-ms timestamps are seen', () => {
  const missed = beat(3601).filter((_, k) => k % 100 !== 50);
  const m = read(file(missed));
  assert.equal(m.hz, 60);
  assert.equal(m.long.length, 36);
  assert.equal(read(file(beat(3601, 59.94))).hz, 59.94);
  const floored = read(file(beat(3601, 60, true)));
  assert.equal(floored.wholeMs, 1);
  assert.ok(read(file(beat(3601))).wholeMs < 0.5);
  assert.deepEqual(floored.gaps, { 16: 1200, 17: 2400 });
});

test('0/2 pairs in seconds 2 to 4 only: three seconds with a pair, in one run of 3', () => {
  const f = beat(601);
  for (let k = 130; k < 290; k += 10) { f[k].ticks = 0; f[k + 1].ticks = 2; }
  const r = read(file(f));
  assert.equal(r.z2, 16);
  assert.equal(r.secsWithPair, 3);
  assert.equal(r.longestPairRun, 3);
  assert.equal(r.secs, 10);
});

test('a long frame just after a pointer down counts as near it; the same frame far from any touch does not', () => {
  const near = beat(601);
  near.splice(300, 1); // frame 300's refresh missed: frame 301's gap is 33 ms
  near[300].down = near[299].at + 5;
  const a = read(file(near));
  assert.equal(a.long.length, 1);
  assert.equal(a.longNear, 1);
  assert.equal(a.downs, 1);
  assert.equal(a.downsLong, 1);
  assert.match(a.long[0].near, /^down /);

  const far = beat(601);
  far.splice(300, 1);
  far[100].down = far[99].at + 5; // 3 s before
  const b = read(file(far));
  assert.equal(b.long.length, 1);
  assert.equal(b.longNear, 0);
  assert.equal(b.downsLong, 0);
  assert.equal(b.quietLong, 1);
});

test('a long frame right after a send is left out of the long frames', () => {
  const f = beat(601);
  f[299].send = true;
  f.splice(300, 1);
  const r = read(file(f));
  assert.equal(r.long.length, 0);
  assert.equal(r.afterSend, 1);
});

test('the load: the first second after the first level frame is left out, its long frames counted apart', () => {
  const f = beat(601);
  f.splice(10, 1); // a missed refresh in the load
  f.splice(300, 1); // and one in play
  const r = analyse(file(f));
  assert.equal(r.loadLong, 1);
  assert.equal(r.loadFrames, 59);
  assert.equal(r.long.length, 1);
  assert.ok(r.long[0].at > 1000, `at ${r.long[0].at}`);
});

test('a batch that never arrived shows as a hole; a whole file has none', () => {
  const lines = file(beat(1201));
  assert.equal(read(lines).holes, 0);
  const lost = lines.filter((l) => !(typeof l.at === 'number' && l.at > 5000 && l.at < 10000));
  const r = read(lost);
  assert.equal(r.holes, 1);
  assert.ok(Math.abs(r.holeSeconds - 5) < 0.05, `hole ${r.holeSeconds}`);
});

/** A frames file of the game's own ticks and time owed on whole-ms 60 Hz timestamps (16, 17, 17 ms), from a time
 * owed just past a tick's edge, where the sim runs 0, 1, 2 ticks over and over; the head names the drawing mode. */
function flooredFile(smooth: string | undefined) {
  const sim = new Sim(LEVELS[0]);
  sim.advanceTicks(10 / 60);
  const log = new FrameLog(() => 'level');
  let last = 0;
  for (let k = 0; k <= 600; k++) {
    const at = Math.floor((k * 1000) / 60);
    const ticks = k === 0 ? 0 : sim.advanceTicks(at - last);
    last = at;
    log.frame(at, at + 0.5, at + 2, ticks, sim.owed);
  }
  return [{ head: true, ...(smooth === undefined ? {} : { smooth }) }, ...log.take(true)] as unknown as Record<string, unknown>[];
}

test('the drawn saucer: between ticks it neither stalls nor jumps on whole-ms timestamps; at the last tick it does', () => {
  const between = read(flooredFile('between')).drawn;
  assert.equal(between.atTick, false);
  assert.ok(between.frames > 500, `frames ${between.frames}`);
  assert.equal(between.stallJump, 0);
  assert.ok(between.rms > 0.01 && between.rms < 0.05, `rms ${between.rms}`);
  for (const mode of ['off', 'snap', undefined]) {
    const off = read(flooredFile(mode)).drawn;
    assert.equal(off.atTick, true, String(mode));
    assert.ok(off.stallJump > 300, `${mode}: stalls or jumps ${off.stallJump}`);
  }
  assert.equal(read(flooredFile('snap+between')).drawn.atTick, false);
});

test('two batches that arrived out of order read as one whole file, in time order', () => {
  const lines = file(beat(1201));
  const head = lines[0];
  const body = lines.slice(1);
  const k = Math.floor(body.length / 2);
  const whole = read(lines);
  const swapped = read([head, ...body.slice(k), ...body.slice(0, k)]);
  assert.equal(swapped.holes, 0);
  assert.equal(swapped.frames, whole.frames);
  assert.equal(swapped.seconds, whole.seconds);
});
