// TOR-T12-Q34: a building's props, a child node of its model in the bundle, are read as parts marked `prop`, drawn with
// the building and left out of its walls' box (the soil skirt, wear.ts). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { KINDS } from '../sim/kinds.ts';
import { floatGeometry, kindModels, wallsBox } from './models.ts';
import { LITE } from './lite.ts';

/** The lighter copies' nodes (tools/lite_bake.ts) for a scene: one per mesh of LITE, each sharing the position attribute of
 * the kind node `on` names (the first kinds' meshes in turn by default), its index one triangle. */
function withLite(root: THREE.Group, on: (i: number) => THREE.Mesh = (i) => root.children[i] as THREE.Mesh): THREE.Group {
  LITE.meshes.forEach((name, i) => {
    const src = on(i).geometry;
    const g = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(src.attributes)) g.setAttribute(k, a);
    g.setIndex([0, 1, 2]);
    const node = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
    node.userData = { role: 'lite', mesh: name };
    root.add(node);
  });
  return root;
}

/** A bundle's scene: one box node a kind; the barn's node also holds a props child 3 m in front of its walls. */
function scene(): THREE.Group {
  const root = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial();
  for (const k of KINDS) {
    const node = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 2), mat);
    node.userData = { role: 'kind', kind: k.id };
    if (k.id === 'barn') {
      const props = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 3), mat);
      props.userData = { role: 'prop', kind: 'barn' };
      node.add(props);
    }
    root.add(node);
  }
  return withLite(root);
}

test("a building's props are its model's part marked prop, and its walls' box leaves them out", () => {
  const models = kindModels(scene(), (m) => m);
  const barn = models[KINDS.findIndex((k) => k.id === 'barn')][0];
  assert.deepEqual(barn.map((p) => p.prop === true), [false, true]);
  const box = wallsBox(barn);
  assert.equal(box.max.z, 1);
  assert.equal(box.min.z, -1);
  const shed = models[KINDS.findIndex((k) => k.id === 'shed')][0];
  assert.deepEqual(shed.map((p) => p.prop === true), [false]);
});

test('the windmill is seen through, a barn is not, and nothing is with `see` off (TOR-T22-Q14)', () => {
  const first = (id: string, see?: boolean) => kindModels(scene(), (m) => m, see)[KINDS.findIndex((k) => k.id === id)][0][0].material.customProgramCacheKey();
  assert.match(first('windmill'), /see-through/);
  assert.doesNotMatch(first('barn'), /see-through/);
  assert.doesNotMatch(first('windmill', false), /see-through/);
});

/** A packed bundle's node as three's GLTFLoader gives it (tools/glb_pack.py, TOR-T35): the extras on an empty node, the
 * mesh on its child scaled by the box's half side and moved to its centre, positions as normalized 16-bit integers in an
 * interleaved view (stride 8), normals as normalized 8-bit (stride 4), coordinates as normalized unsigned 16-bit. */
function packedNode(): { root: THREE.Group; metres: number[][] } {
  const metres = [[-4, 0, -3], [4, 0, -3], [4, 7.5, 3]];
  const centre = [0, 3.75, 0];
  const half = 4;
  const pos = new Int16Array(12);
  metres.forEach((p, v) => p.forEach((x, c) => { pos[v * 4 + c] = Math.round(((x - centre[c]) / half) * 32767); }));
  const nrm = new Int8Array([0, 127, 0, 0, 0, 127, 0, 0, 127, 0, 0, 0]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(pos, 4), 3, 0, true));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nrm, 4), 3, 0, true));
  g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array([0, 0, 65535, 0, 32768, 65535]), 2, true));
  const root = new THREE.Group();
  const node = new THREE.Group();
  node.userData = { role: 'kind', kind: KINDS[0].id };
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
  mesh.userData = { quantized: true };
  mesh.position.set(centre[0], centre[1], centre[2]);
  mesh.scale.setScalar(half);
  node.add(mesh);
  root.add(node);
  root.updateMatrixWorld(true);
  return { root, metres };
}

test('a packed mesh comes back in metres as floats; baked straight from its integers it would be clamped to 1 (TOR-T35)', () => {
  const { root, metres } = packedNode();
  const mesh = root.children[0].children[0] as THREE.Mesh;
  const baked = floatGeometry(mesh.geometry).applyMatrix4(mesh.matrixWorld);
  for (const name of ['position', 'normal', 'uv']) {
    const a = baked.getAttribute(name) as THREE.BufferAttribute;
    assert.ok(a.array instanceof Float32Array && !a.normalized && !(a as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute, name);
  }
  const at = baked.getAttribute('position');
  metres.forEach((p, v) => p.forEach((x, c) => assert.ok(Math.abs(at.getComponent(v, c) - x) < 4 / 32767, `vertex ${v}.${c}: ${at.getComponent(v, c)} for ${x}`)));
  assert.ok(Math.abs(baked.getAttribute('normal').getY(0) - 1) < 1e-6);
  assert.ok(Math.abs(baked.getAttribute('uv').getX(1) - 1) < 1e-6);
  // The fail case: three's own clone and applyMatrix4 write metres back into the 16-bit attribute, clamped at -1 and 1.
  const straight = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  assert.ok(Math.abs(straight.getAttribute('position').getY(2) - 7.5) > 6, 'baked from the integers, the 7.5 m top survives');
  // And the kind's model reads through the child: the walls' box is the metres'.
  const box = wallsBox(kindModels(withEveryKind(root), (m) => m)[0][0]);
  assert.ok(Math.abs(box.max.y - 7.5) < 1e-3 && Math.abs(box.min.x + 4) < 1e-3, `box ${box.min.toArray()} to ${box.max.toArray()}`);
});

/** The packed node's scene with a plain box for every other kind, so kindModels finds them all. */
function withEveryKind(root: THREE.Group): THREE.Group {
  for (const k of KINDS.slice(1)) {
    const node = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 2), new THREE.MeshBasicMaterial());
    node.userData = { role: 'kind', kind: k.id };
    root.add(node);
  }
  root.updateMatrixWorld(true);
  return withLite(root, (i) => root.children[i + 1] as THREE.Mesh);
}

test('a part whose primitive has a lighter copy carries it, flat, and the others none (TOR-T32-Q19)', () => {
  const models = kindModels(scene(), (m) => m);
  const withCopy = KINDS.map((_, i) => models[i][0][0].lite !== undefined);
  assert.deepEqual(withCopy, KINDS.map((_, i) => i < LITE.meshes.length));
  const lite = models[0][0][0].lite!;
  assert.equal(lite.index, null);
  assert.equal(lite.getAttribute('position').count, 3);
  const box = models[0][0][0].geometry.getAttribute('position');
  for (let c = 0; c < 3; c++) assert.equal(lite.getAttribute('position').getComponent(2, c), box.getComponent(2, c));
});

test('a bundle with no lighter copy of a heavy mesh fails at load, naming it', () => {
  const root = scene();
  const drop = root.children.find((o) => o.userData.role === 'lite' && o.userData.mesh === LITE.meshes[2])!;
  root.remove(drop);
  assert.throws(() => kindModels(root, (m) => m), new RegExp(`no lighter copy of ${LITE.meshes[2]}`));
});

test('a lighter copy that matches no part fails at load', () => {
  const root = scene();
  const stray = root.children.find((o) => o.userData.role === 'lite') as THREE.Mesh;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  g.setIndex([0, 1, 2]);
  stray.geometry = g;
  assert.throws(() => kindModels(root, (m) => m), /1 of the bundle's lighter copies match no kind's part/);
});
