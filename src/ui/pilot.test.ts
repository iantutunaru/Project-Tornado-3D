// Which pose each cause gives (TOR-T03-Q3, Done when 5), and how long the call stays. Run: npm test.
// Its fail case: the same table with two causes swapped is refused by `poses`.
import assert from 'node:assert/strict';
import test from 'node:test';
import { eyesAt, Pilot, REACTIONS, SHUT, type Cause } from './pilot.ts';

const AGREED = { start: 'idle', grow: 'cheer', last: 'alarm', won: 'cheer', failed: 'sulk' } as const;
const poses = (table: typeof REACTIONS): boolean => (Object.keys(AGREED) as Cause[]).every((c) => table[c].mood === AGREED[c]);
const playing = (secondsLeft: number) => ({ phase: 'playing' as const, secondsLeft });

test('each cause gives its agreed pose; two causes swapped are refused', () => {
  assert.equal(poses(REACTIONS), true);
  assert.equal(poses({ ...REACTIONS, grow: REACTIONS.last, last: REACTIONS.grow }), false);
});

test('a level opens with a call that closes after about 2 s', () => {
  const p = new Pilot();
  p.react('start');
  p.frame(playing(30), [], 1.9);
  assert.deepEqual([p.mood, p.calling], ['idle', true]);
  p.frame(playing(28), [], 0.2);
  assert.equal(p.calling, false);
});

test('a size step cheers, then the cat is calm again', () => {
  const p = new Pilot();
  p.frame(playing(20), [{ t: 'step', step: 2 }], 0.016);
  assert.deepEqual([p.mood, p.calling], ['cheer', true]);
  p.frame(playing(17), [], 2.1);
  assert.deepEqual([p.mood, p.calling], ['idle', false]);
});

test('the last 5 s alarm to the end, through a size step; the end has its own pose', () => {
  const p = new Pilot();
  p.frame(playing(5.1), [], 0.016);
  assert.equal(p.mood, 'idle');
  p.frame(playing(5), [], 0.016);
  assert.deepEqual([p.mood, p.calling], ['alarm', true]);
  p.frame(playing(2), [{ t: 'step', step: 3 }], 3);
  assert.deepEqual([p.mood, p.calling], ['alarm', true]);
  p.frame({ phase: 'failed', secondsLeft: 0 }, [{ t: 'failed' }], 0.016);
  assert.deepEqual([p.mood, p.calling], ['sulk', false]);
  p.frame({ phase: 'won', secondsLeft: 3 }, [{ t: 'won', secondsLeft: 3 }], 0.016);
  p.frame({ phase: 'won', secondsLeft: 3 }, [], 5);
  assert.deepEqual([p.mood, p.calling], ['cheer', false]);
});

test('a bump is counted and changes no pose', () => {
  const p = new Pilot();
  p.frame(playing(20), [{ t: 'bump', i: 4 }], 0.016);
  assert.deepEqual([p.mood, p.bumps], ['idle', 1]);
});

test('a calm or sulking cat blinks within the call, then every few seconds; the alarm and the cheer never', () => {
  const blinks = (mood: 'idle' | 'cheer' | 'alarm' | 'sulk', seconds: number): number => {
    let n = 0;
    let was = false;
    for (let t = 0; t < seconds; t += 1 / 60) { const shut = eyesAt(mood, t) < SHUT; if (shut && !was) n++; was = shut; }
    return n;
  };
  assert.deepEqual([blinks('idle', 2), blinks('idle', 10), blinks('sulk', 10)], [1, 3, 3]);
  assert.deepEqual([blinks('cheer', 10), blinks('alarm', 10)], [0, 0]);
  // Every pose counts its own time: the second level's call blinks as the first's, and so does the calm after a cheer.
  const firstShut = (q: Pilot): number => { for (let i = 1; i < 300; i++) { q.frame(playing(30), [], 1 / 60); if (q.mood === 'idle' && q.eyes < SHUT) return i; } return -1; };
  const q = new Pilot();
  q.react('start');
  const first = firstShut(q);
  for (const wait of [60, 100, 170]) {
    for (let i = 0; i < wait; i++) q.frame(playing(30), [], 1 / 60);
    q.react('start');
    assert.equal(firstShut(q), first);
  }
  q.react('grow');
  const call = Math.ceil(REACTIONS.grow.call * 60);
  const calm = firstShut(q);
  assert.ok(Math.abs(calm - call - first) <= 2, `${calm} after ${call} and ${first}`);
  // The lids ease both ways: half-way down before the eyes are shut, half-way up after.
  const seen = Array.from({ length: 200 }, (_, i) => eyesAt('idle', 0.7 + i / 500));
  const shutAt = seen.indexOf(0);
  for (const half of [seen.slice(0, shutAt), seen.slice(shutAt)]) assert.ok(half.some((e) => e > 0.4 && e < 0.6));
  const p = new Pilot();
  p.react('start');
  let shut = 0;
  for (let i = 0; i < 120; i++) { p.frame(playing(30), [], 1 / 60); if (p.calling && p.eyes < SHUT) shut++; }
  assert.ok(shut >= 5 && shut <= 12, String(shut)); // the opening call holds one blink, 0.1 to 0.2 s shut
});
