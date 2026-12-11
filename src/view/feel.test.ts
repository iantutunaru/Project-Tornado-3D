import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEW, TODAY, nextFeel, readFeel } from './feel.ts';

const read = (q: string) => readFeel(new URLSearchParams(q));

test('a plain link shows today\'s game, ?feel the round\'s versions, a switch its own; an unknown version changes nothing', () => {
  assert.deepEqual(read(''), TODAY);
  assert.deepEqual(read('feel'), NEW);
  assert.deepEqual(read('bump=nudge'), { ...TODAY, bump: 'nudge' });
  assert.deepEqual(read('feel&size=today'), { ...NEW, size: 'today' });
  assert.deepEqual(read('bump=D&size=toString'), TODAY);
});

test('a button goes through its versions and round again, and leaves the others', () => {
  let f = TODAY;
  const seen = [];
  for (let k = 0; k < 3; k++) { f = nextFeel(f, 'bump'); seen.push(f.bump); }
  assert.deepEqual(seen, ['nudge', 'thud', 'today']);
  assert.deepEqual(f, TODAY);
});
