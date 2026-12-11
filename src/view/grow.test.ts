import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Grow, POP, RING_SECONDS, SWELL } from './grow.ts';

test('at a size step the saucer swells past its new size and settles; the beam never passes its new reach', () => {
  const g = new Grow();
  g.set(1, 3.2);
  g.frame(1 / 60, 1, 3.2, 0, 0, 9);
  assert.deepEqual([g.beam, g.saucer, g.height, g.ring.visible], [1, 0.5, 3.2, false]);
  g.pop();
  let most = 0;
  let last = 1;
  let biggestJump = 0;
  for (let t = 0; t < POP + 0.05; t += 1 / 60) {
    const was = g.saucer;
    g.frame(1 / 60, 1.8, 4.2, 0, 0, 9);
    assert.ok(g.beam >= last && g.beam <= 1.8 + 1e-9, 'the beam only grows, up to its reach');
    last = g.beam;
    most = Math.max(most, g.saucer / 0.9);
    biggestJump = Math.max(biggestJump, Math.abs(g.saucer - was));
    if (t < RING_SECONDS) assert.ok(g.ring.visible);
  }
  assert.ok(most > 1 + SWELL * 0.6 && most < 1 + SWELL * 1.1, `swells to ${most}`);
  assert.ok(biggestJump < 0.25, `no jump: ${biggestJump} of the 0.4 m it grows`);
  assert.ok(Math.abs(g.saucer - 0.9) < 1e-9 && g.beam === 1.8 && g.height === 4.2);
});

test('the ring of light is gone by its time, and a saucer put at a size does not pop', () => {
  const g = new Grow();
  g.set(1, 3.2);
  g.pop();
  for (let t = 0; t < RING_SECONDS + 0.02; t += 1 / 60) g.frame(1 / 60, 1.8, 4.2, 0, 0, 9);
  assert.equal(g.ring.visible, false);
  g.pop();
  g.frame(1 / 60, 1.8, 4.2, 0, 0, 9);
  g.set(8, 13); // a new level in the middle of a pop
  g.frame(1 / 60, 8, 13, 0, 0, 38);
  assert.deepEqual([g.saucer, g.ring.visible], [4, false]);
});
