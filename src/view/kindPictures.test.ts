import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameOf, shotFor, srgbByte } from './kindPictures.ts';

test('the frame is the smallest square round the points, centred on them', () => {
  assert.deepEqual(frameOf([[0, 0], [4, 1]]), { x: 2, y: 0.5, half: 2 });
  assert.deepEqual(frameOf([[-1, -3], [1, 3]]), { x: 0, y: 0, half: 3 });
  assert.throws(() => frameOf([]), /at least one point/);
});

test('people show from the waist up, buildings whole', () => {
  assert.equal(shotFor('farmer').top, 0.5);
  assert.equal(shotFor('barn').top, 1);
});

test('linear light becomes sRGB bytes', () => {
  assert.equal(srgbByte(0), 0);
  assert.equal(srgbByte(1), 255);
  assert.equal(srgbByte(0.5), 188); // a straight copy would give 128
});
