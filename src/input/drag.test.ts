import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEASH, follow } from './drag.ts';

/** Slides right by `out` pixels, then back left a pixel at a time; how far back before the direction points left past the dead zone. */
function backToTurn(out: number, leash: number): number {
  let [ax, ay] = [0, 0];
  for (let x = 0; x <= out; x++) [ax, ay] = follow(ax, ay, x, 0, leash);
  for (let back = 1; back < 1000; back++) {
    [ax, ay] = follow(ax, ay, out - back, 0, leash);
    if (out - back - ax <= -8) return back;
  }
  return Infinity;
}

test('after a slide of 150 px a turn back starts within the leash and the dead zone (TOR-T23-Q2)', () => {
  assert.equal(backToTurn(150, LEASH), LEASH + 8);
});

test('without the leash it takes the whole way back, as before TOR-T23', () => {
  assert.equal(backToTurn(150, Infinity), 158);
});

test('the point keeps its place inside the leash and the direction of the slide past it', () => {
  assert.deepEqual(follow(10, 10, 40, 50, 60), [10, 10]);
  const [x, y] = follow(0, 0, 300, 400, 60);
  assert.ok(Math.abs(Math.hypot(300 - x, 400 - y) - 60) < 1e-9);
  assert.ok(Math.abs(y / x - 4 / 3) < 1e-9);
});
