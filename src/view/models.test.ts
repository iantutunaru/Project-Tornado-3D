// TOR-T12-Q34: a building's props, a child node of its model in the bundle, are read as parts marked `prop`, drawn with
// the building and left out of its walls' box (the soil skirt, wear.ts). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { KINDS } from '../sim/kinds.ts';
import { kindModels, wallsBox } from './models.ts';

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
  return root;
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
