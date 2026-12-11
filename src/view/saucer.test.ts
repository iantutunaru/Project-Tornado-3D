// The saucer from its numbers (saucer.ts, TOR-T03-Q8): its size, its draws and its poses. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { CAT_ORDER, DOME_ORDER, POSE_CELL, SAUCER, Saucer, saucerShapes } from './saucer.ts';

test("the rim's radius is 1, the dome is 60% of it, and the whole takes few triangles", () => {
  const { lit, glow } = saucerShapes(SAUCER);
  lit.computeBoundingBox();
  assert.ok(Math.abs(lit.boundingBox!.max.x - 1) < 0.01, String(lit.boundingBox!.max.x));
  assert.equal(SAUCER.dome, 0.6);
  const triangles = (lit.getAttribute('position').count + glow.getAttribute('position').count) / 3;
  assert.ok(triangles > 300 && triangles < 2500, String(triangles));
});

test('four things are drawn, the cat before the glass over it, neither hiding by depth', () => {
  const drawn: THREE.Object3D[] = [];
  const s = new Saucer();
  s.setPoses(new THREE.Texture());
  s.group.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) drawn.push(o); });
  assert.equal(drawn.length, 4);
  assert.ok(0 < CAT_ORDER && CAT_ORDER < DOME_ORDER);
});

test('each mood shows its own cell of the picture', () => {
  const s = new Saucer();
  const tex = new THREE.Texture();
  s.setPoses(tex);
  const seen = new Set<string>();
  for (const mood of ['idle', 'cheer', 'alarm', 'sulk'] as const) { s.frame(0.016, mood); seen.add(`${tex.offset.x},${tex.offset.y}`); }
  assert.equal(seen.size, 4);
  assert.deepEqual(POSE_CELL.idle, [0, 0]);
});
