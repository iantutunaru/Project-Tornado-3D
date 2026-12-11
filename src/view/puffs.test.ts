import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BITS, Puffs, bitsOf, groundTint } from './puffs.ts';
import { GROUND } from './look.ts';
import { levelLayout } from '../sim/place.ts';
import { LEVELS } from '../sim/levels.ts';
import * as THREE from 'three';

test('the dust takes the colour of the ground a thing stands on', () => {
  const L = levelLayout(LEVELS[5]);
  const mid = (p: { x0: number; x1: number; z0: number; z1: number }) => [(p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2] as const;
  for (const p of L.patches) assert.equal(groundTint(...mid(p), L, GROUND), GROUND.patch[p.type], p.type);
  const l = L.lanes[0];
  assert.equal(groundTint((l.x0 + l.x1) / 2, (l.z0 + l.z1) / 2, L, GROUND), GROUND.lane);
  assert.equal(groundTint(1e4, 1e4, L, GROUND), GROUND.grass);
});

/** How many bits are drawn now: a slot whose matrix has a size. */
function drawn(p: Puffs): number {
  const m = new THREE.Matrix4();
  let n = 0;
  for (let k = 0; k < BITS; k++) { p.mesh.getMatrixAt(k, m); if (m.determinant() > 0) n++; }
  return n;
}

test('a puff shows its bits and leaves nothing behind; a bigger thing throws more', () => {
  const p = new Puffs();
  p.frame(0.016, 0, 3, 0, 1);
  assert.equal(drawn(p), 0);
  p.puff(0, 0, 0.3, 1, GROUND.grass);
  for (let k = 0; k < 6; k++) p.frame(1 / 60, 0, 3, 0, 1);
  assert.equal(drawn(p), bitsOf(0.3, 1));
  assert.ok(p.mesh.visible);
  for (let k = 0; k < 60; k++) p.frame(1 / 60, 0, 3, 0, 1);
  assert.equal(drawn(p), 0);
  assert.equal(p.mesh.visible, false);
  assert.ok(bitsOf(5, 8) > bitsOf(0.3, 8));
});

test('the flash and the ring\'s blink go out by themselves', () => {
  const p = new Puffs();
  p.take(0.5);
  p.frame(1 / 60, 0, 3, 0, 1);
  assert.ok(p.flash.visible && p.blink > 0.8);
  for (let k = 0; k < 60; k++) p.frame(1 / 60, 0, 3, 0, 1);
  assert.equal(p.flash.visible, false);
  assert.ok(p.blink < 0.01);
});
