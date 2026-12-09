// The renderer's switches (render.ts, TOR-T12-Q75): the default is the game's own drawing, the switches only lower it.
// Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pixelRatio, RATIO_CAP, readRender } from './render.ts';

test('with no switch the game draws at ratio 2 with edge smoothing, as before', () => {
  assert.deepEqual(readRender(null, null), { ratio: RATIO_CAP, aa: true });
  assert.equal(pixelRatio(readRender(null, null), 3), 2);
});

test('ratio 1.5 and 1 lower the cap; the screen wins when lower; other values leave the default', () => {
  assert.equal(pixelRatio(readRender('1.5', null), 3), 1.5);
  assert.equal(pixelRatio(readRender('1', null), 3), 1);
  assert.equal(pixelRatio(readRender('1.5', null), 1), 1);
  for (const v of ['3', '0', 'x', '']) assert.equal(readRender(v, null).ratio, RATIO_CAP, v);
});

test('aa=0 turns the edge smoothing off; any other value keeps it', () => {
  assert.equal(readRender(null, '0').aa, false);
  for (const v of ['1', 'off', '']) assert.equal(readRender(null, v).aa, true, v);
});
