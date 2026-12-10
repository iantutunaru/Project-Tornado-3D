import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ends, slices } from './slices.ts';

test('a plate keeps its corners and stretches its middle over the whole box', () => {
  const s = slices(360, 720, 62, 66);
  assert.deepEqual(s.map((x) => x.from), [[0, 62], [62, 236], [298, 62]]);
  assert.deepEqual(s.map((x) => x.to), [[0, 66], [66, 588], [654, 66]]);
});

test('a box smaller than its two corners shrinks them to meet, never past each other', () => {
  const s = slices(360, 100, 62, 66);
  assert.deepEqual(s.map((x) => x.to), [[0, 50], [50, 0], [50, 50]]);
});

test("a strip's ends keep their shape and its middle takes the rest", () => {
  const s = ends(400, 600, 0.1, 0.3, 1.5);
  assert.deepEqual(s.map((x) => x.from), [[0, 40], [40, 240], [280, 120]]);
  assert.deepEqual(s.map((x) => x.to), [[0, 60], [60, 360], [420, 180]]);
});

test('a strip shorter than its ends shrinks them to meet', () => {
  assert.deepEqual(ends(400, 80, 0.1, 0.3, 1.5).map((x) => x.to), [[0, 20], [20, 0], [20, 60]]);
});
