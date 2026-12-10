import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slices } from './slices.ts';

test('a plate keeps its corners and stretches its middle over the whole box', () => {
  const s = slices(360, 720, 62, 66);
  assert.deepEqual(s.map((x) => x.from), [[0, 62], [62, 236], [298, 62]]);
  assert.deepEqual(s.map((x) => x.to), [[0, 66], [66, 588], [654, 66]]);
});

test('a box smaller than its two corners shrinks them to meet, never past each other', () => {
  const s = slices(360, 100, 62, 66);
  assert.deepEqual(s.map((x) => x.to), [[0, 50], [50, 0], [50, 50]]);
});
