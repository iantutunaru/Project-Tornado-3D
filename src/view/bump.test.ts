import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Bump, HIT } from './bump.ts';

/** The most it tips along the way in and back, and the most the picture shifts, after a hit along +x. */
function hit(hard: number) {
  const b = new Bump();
  b.hit(1, 0, hard);
  let into = 0;
  let back = 0;
  let shake = 0;
  for (let k = 0; k < 60; k++) {
    b.frame(1 / 60);
    into = Math.max(into, b.x);
    back = Math.min(back, b.x);
    shake = Math.max(shake, Math.abs(b.sx));
  }
  return { into, back, shake, end: Math.abs(b.x) + Math.abs(b.sx) };
}

test('it tips into the wall, springs back past level and ends level; head on more than in passing', () => {
  const on = hit(1);
  assert.ok(on.into > 0.7 * HIT.tip && on.into <= HIT.tip, `${on.into}`);
  assert.ok(on.back < -0.2 * HIT.tip);
  assert.equal(on.end, 0);
  assert.ok(hit(0.1).into < on.into / 2);
});

test('only a hard hit shakes the picture (TOR-T23-Q13)', () => {
  assert.ok(hit(1).shake > 0.01);
  assert.equal(hit(0.4).shake, 0, 'a hit at a slant');
});

test('a second hit while it still tips goes on from where it is', () => {
  const b = new Bump();
  b.hit(1, 0, 1);
  for (let k = 0; k < 5; k++) b.frame(1 / 60);
  const was = b.x;
  const back = b.bx;
  assert.ok(back < -0.3, `thrown back ${back}`);
  b.hit(0, 1, 1);
  b.frame(0.001);
  assert.ok(Math.abs(b.x - was) < 0.05, `${was} then ${b.x}`);
  assert.ok(Math.abs(b.bx - back) < 0.05, `${back} then ${b.bx}`);
});
