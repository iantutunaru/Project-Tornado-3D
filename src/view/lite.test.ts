// The lighter models' copies and their swap (lite.ts, TOR-T32-Q19, Q20). Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LiteSwap, liteGeometry, readLite } from './lite.ts';

/** A quad of four vertices, two triangles, each vertex with its own uv and colour, normals pointing nowhere useful. */
function quad(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from([0, 0, 0, 2, 0, 0, 2, 0, -2, 0, 0, -2]), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 0, 0.5]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

test('readLite: the copies unless &lite=0', () => {
  assert.equal(readLite(null), true);
  assert.equal(readLite('1'), true);
  assert.equal(readLite('0'), false);
});

test('liteGeometry: one flat corner per index, each with its vertex\'s position, uv and colour', () => {
  const src = quad();
  const index = [0, 2, 3];
  const g = liteGeometry(src, index);
  assert.equal(g.index, null);
  assert.equal(g.attributes.position.count, 3);
  for (const name of ['position', 'uv', 'color']) {
    const a = g.getAttribute(name);
    const s = src.getAttribute(name);
    index.forEach((v, i) => {
      for (let c = 0; c < a.itemSize; c++) assert.equal(a.getComponent(i, c), s.getComponent(v, c), `${name} corner ${i}`);
    });
  }
});

test('liteGeometry: the normals are the face\'s, not the source\'s', () => {
  const g = liteGeometry(quad(), [0, 1, 2]);
  const n = g.getAttribute('normal');
  // The quad lies in y = 0, wound counter-clockwise seen from above: its face looks up.
  for (let i = 0; i < 3; i++) assert.deepEqual([n.getX(i), n.getY(i), n.getZ(i)].map((x) => Math.round(x * 1e6) / 1e6), [0, 1, 0]);
});

test('liteGeometry: the bounds are the source\'s', () => {
  const src = quad();
  const g = liteGeometry(src, [0, 1, 2]);
  assert.deepEqual(g.boundingBox!.max.toArray(), [2, 0, 0]);
  assert.deepEqual(g.boundingBox!.min.toArray(), [0, 0, -2]);
  assert.equal(g.boundingSphere!.radius, src.boundingSphere!.radius);
});

test('LiteSwap: the copies go in and come out, only on the meshes given', () => {
  const full = quad();
  const lite = liteGeometry(full, [0, 1, 2]);
  const mat = new THREE.MeshBasicMaterial();
  const a = new THREE.InstancedMesh(full, mat, 2);
  const other = new THREE.InstancedMesh(full, mat, 2);
  const swap = new LiteSwap([{ mesh: a, lite }]);
  assert.equal(swap.size, 1);
  assert.equal(swap.lighter, false);
  swap.set(true);
  assert.equal(a.geometry, lite);
  assert.equal(other.geometry, full);
  assert.equal(swap.lighter, true);
  swap.set(true);
  assert.equal(a.geometry, lite);
  swap.set(false);
  assert.equal(a.geometry, full);
  assert.equal(swap.lighter, false);
});
