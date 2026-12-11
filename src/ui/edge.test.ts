// The edge arrow's place (edge.ts): on the free box's edge, and short of an open call. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { edgePoint } from './edge.ts';

const free = { left: 42, top: 95, right: 348, bottom: 657 };
const call = { left: 0, top: 0, right: 110, bottom: 160 };
const at = (x: number, y: number, keep: typeof call | null) => {
  const d = Math.hypot(x, y);
  const p = edgePoint(390, 699, x / d, y / d, free, keep);
  return [Math.round(p.x), Math.round(p.y)];
};

test('the arrow stands on the free box along its direction', () => {
  assert.deepEqual(at(1, 0, null), [348, 350]);
  assert.deepEqual(at(0, -1, null), [195, 95]);
  assert.deepEqual(at(-153, -254.5, null), [42, 95]);
});

test('an open call is kept clear; other directions do not change', () => {
  const [x, y] = at(-153, -254.5, call);
  assert.ok((x >= 110 || y >= 160) && x < 195 && y < 350, `${x}, ${y}`);
  for (const [dx, dy] of [[1, 0], [0, -1], [0, 1], [-1, 0], [1, -1], [-1, 1]]) assert.deepEqual(at(dx, dy, call), at(dx, dy, null));
});
