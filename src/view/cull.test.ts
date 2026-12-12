// The things off screen left out (cull.ts, TOR-T32-Q3). Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Packed, partsSphere, readCull } from './cull.ts';

/** A camera at (0, 20, 20) looking at the origin, its frustum: about 22 m either side at the ground. */
function view(): THREE.Frustum {
  const cam = new THREE.PerspectiveCamera(60, 1, 0.5, 600);
  cam.position.set(0, 20, 20);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  return new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
}

/** A model of two parts (a 1 m box each), `xs.length` instances along x at those spots, each instance's colour (k, 0, 0). */
function things(xs: readonly number[], withClip = false): THREE.InstancedMesh[] {
  return [0, 1].map((p) => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    if (withClip && p === 0) g.setAttribute('iClipA', new THREE.InstancedBufferAttribute(Float32Array.from(xs.flatMap((_, k) => [k, k, k])), 3));
    const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial(), xs.length);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(xs.length * 3), 3);
    xs.forEach((x, k) => {
      m.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, 0.5, 0));
      m.setColorAt(k, new THREE.Color(k, 0, 0));
    });
    return m;
  });
}

const xOf = (a: THREE.InstancedBufferAttribute, j: number) => (a.array as Float32Array)[j * 16 + 12];

test('the list is the way unless the link says cull=off (TOR-T32-Q12)', () => {
  assert.equal(readCull(null), 'list');
  assert.equal(readCull('list'), 'list');
  assert.equal(readCull('chunk'), 'list');
  assert.equal(readCull('off'), 'whole');
});

test('a list keeps only the instances in view, at the front, with their colours', () => {
  const src = things([0, 500, 5, -400]);
  const p = new Packed(src, partsSphere(src.map((m) => m.geometry)));
  assert.equal(p.pack(view(), 0), 2);
  assert.deepEqual([xOf(p.matrix, 0), xOf(p.matrix, 1)], [0, 5]);
  const c = p.draw[0].instanceColor!.array as Float32Array;
  assert.deepEqual([c[0], c[3]], [0, 2]);
  for (const d of p.draw) assert.equal(d.count, 2);
  // The draw meshes share the parts' geometry and material, and one matrix.
  assert.equal(p.draw[1].geometry, src[1].geometry);
  assert.equal(p.draw[1].material, src[1].material);
  assert.equal(p.draw[0].instanceMatrix, p.draw[1].instanceMatrix);
});

test('an instance moved into view is drawn at the next pack; one scaled to nothing is not', () => {
  const src = things([0, 500]);
  const p = new Packed(src, partsSphere(src.map((m) => m.geometry)));
  assert.equal(p.pack(view(), 0), 1);
  src[0].setMatrixAt(1, new THREE.Matrix4().makeTranslation(3, 0.5, 0));
  assert.equal(p.pack(view(), 0), 2);
  src[0].setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0));
  assert.equal(p.pack(view(), 0), 1);
  assert.equal(xOf(p.matrix, 0), 3);
});

test('a thing just off screen whose shadow falls into view is kept by the slope', () => {
  // A tall thing 30 m to the left, 10 m up: off screen alone, its shadow 3 m a metre up reaches into view.
  const src = things([-40]);
  for (const m of src) m.setMatrixAt(0, new THREE.Matrix4().compose(new THREE.Vector3(-40, 10, 0), new THREE.Quaternion(), new THREE.Vector3(1, 20, 1)));
  const p = new Packed(src, partsSphere(src.map((m) => m.geometry)));
  assert.equal(p.pack(view(), 0), 0);
  assert.equal(p.pack(view(), 3), 1);
});

test('the clips go with their instance into the draw geometry; the followers take the count', () => {
  const src = things([500, 0, 7], true);
  const p = new Packed(src, partsSphere(src.map((m) => m.geometry)));
  const shade = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 3);
  p.follow(shade);
  p.pack(view(), 0);
  assert.notEqual(p.draw[0].geometry, src[0].geometry);
  assert.equal(p.draw[0].geometry.getAttribute('position'), src[0].geometry.getAttribute('position'));
  const clip = p.draw[0].geometry.getAttribute('iClipA').array as Float32Array;
  assert.deepEqual([clip[0], clip[3]], [1, 2]);
  assert.equal(shade.count, 2);
  assert.equal(shade.instanceMatrix, p.matrix);
});
