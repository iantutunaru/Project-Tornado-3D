// The wall's piece (TOR-T21-Q9): closed end to end, its size, its cost. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { WALL_SIZE, wallParts } from './wall.ts';

const piece = () => wallParts((m) => m)[0];

/** The widest stretch along the piece with no triangle over it at this height, metres. */
function widestHole(g: THREE.BufferGeometry, y: number): number {
  const p = g.getAttribute('position');
  const spans: [number, number][] = [];
  for (let k = 0; k < p.count; k += 3) {
    const ys = [0, 1, 2].map((i) => p.getY(k + i));
    const xs = [0, 1, 2].map((i) => p.getX(k + i));
    if (Math.min(...ys) <= y && Math.max(...ys) >= y) spans.push([Math.min(...xs), Math.max(...xs)]);
  }
  let end = -WALL_SIZE.long / 2;
  let hole = 0;
  for (const [a, b] of spans.sort((s, t) => s[0] - t[0])) { hole = Math.max(hole, a - end); end = Math.max(end, b); }
  return Math.max(hole, WALL_SIZE.long / 2 - end);
}

test('a piece has its size, stands on the ground and takes under a quarter of the pack\'s 2,674 triangles', () => {
  const { geometry, material } = piece();
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  assert.ok(Math.abs(max.x - min.x - WALL_SIZE.long) < 0.4, `${(max.x - min.x).toFixed(2)} m long`);
  assert.ok(max.y > 1.05 && max.y < 1.35 && min.y <= 0, `from ${min.y.toFixed(2)} to ${max.y.toFixed(2)} m`);
  assert.ok(geometry.getAttribute('position').count / 3 < 2674 / 4, 'triangles');
  assert.ok(material.vertexColors, 'the stones\' greys are drawn');
});

test('the stones leave no hole along the piece, so pieces end to end make one wall', () => {
  const { geometry } = piece();
  for (const y of [0.3, 0.8]) assert.ok(widestHole(geometry, y) < 0.15, `a hole of ${widestHole(geometry, y).toFixed(2)} m at ${y} m`);
  // The case it must find: the piece with everything over a metre of its length taken out.
  const p = geometry.getAttribute('position');
  const kept: number[] = [];
  for (let k = 0; k < p.count; k += 3) {
    if ([0, 1, 2].every((i) => Math.abs(p.getX(k + i)) > 0.5)) for (let i = 0; i < 3; i++) kept.push(p.getX(k + i), p.getY(k + i), p.getZ(k + i));
  }
  const broken = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(kept, 3));
  assert.ok(widestHole(broken, 0.3) >= 1 && widestHole(broken, 0.8) >= 1, 'the hole is found');
});
