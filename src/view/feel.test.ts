import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEW, TODAY, nextFeel, readFeel } from './feel.ts';

const read = (q: string) => readFeel(new URLSearchParams(q));

test('a plain link shows today\'s game, ?feel the round\'s versions, a switch its own', () => {
  assert.deepEqual(read(''), TODAY);
  assert.deepEqual(read('feel'), NEW);
  assert.deepEqual(read('motion=C'), { ...TODAY, motion: 'C' });
  assert.deepEqual(read('feel&beam=today'), { ...NEW, beam: 'today' });
});

test('an unknown version changes nothing', () => {
  assert.deepEqual(read('motion=D&beam=toString'), TODAY);
});

test('a button goes through its versions and round again, and leaves the others', () => {
  let f = TODAY;
  const seen = [];
  for (let k = 0; k < 4; k++) { f = nextFeel(f, 'motion'); seen.push(f.motion); }
  assert.deepEqual(seen, ['A', 'B', 'C', 'today']);
  assert.deepEqual(f, TODAY);
});
