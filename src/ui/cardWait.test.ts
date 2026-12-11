// The win's card waits about a second, the fail's opens at once (TOR-T23-Q8; cardWait.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CardWait, WIN_CARD_WAIT } from './cardWait.ts';

const frames = (w: CardWait, phase: string, n: number, dt = 1 / 60): boolean[] => Array.from({ length: n }, () => w.frame(phase, dt));

test('a win\'s card opens after about a second of frames, not before', () => {
  const w = new CardWait();
  assert.deepEqual(frames(w, 'playing', 30), Array(30).fill(false));
  const won = frames(w, 'won', 70);
  const first = won.indexOf(true);
  assert.ok(first > 0, 'not on the win\'s frame');
  assert.ok(Math.abs((first + 1) / 60 - WIN_CARD_WAIT) <= 1 / 60, `after ${(first + 1) / 60} s`);
  assert.ok(won.slice(first).every(Boolean), 'and stays open');
  assert.ok(WIN_CARD_WAIT >= 0.8 && WIN_CARD_WAIT <= 1.2, 'about a second');
});

test('a fail\'s card opens at once; a pause (no time) holds a win\'s; a new level starts the count again', () => {
  const w = new CardWait();
  assert.equal(w.frame('failed', 0), true);
  const p = new CardWait();
  frames(p, 'won', 30);
  assert.deepEqual(frames(p, 'won', 100, 0), Array(100).fill(false));
  frames(p, 'ready', 1);
  assert.deepEqual(frames(p, 'won', 50), Array(50).fill(false));
});
