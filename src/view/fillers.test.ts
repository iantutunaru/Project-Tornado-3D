// What grows on the fields and cannot be lifted (fillers.ts, TOR-T21-Q1, Q5): the corn inside its fill and on the rows,
// off every thing; the wheat cut to its field; the corn plant's 20 triangles. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type PatchRect } from '../sim/place.ts';
import { radiusOf, TUNING } from '../sim/tuning.ts';
import { cornParts, cutTo, ORCHARD_STEP, ORCHARD_TREES, planCorn, planOrchards, planWheat, WHEAT_RIM } from './fillers.ts';
import { isTree } from './seeThrough.ts';
import { inFront } from './woods.ts';
import { sceneryMeshes, type Prop } from './scenery.ts';

const FIELD: PatchRect = { type: 'field', x0: -5, z0: 0, x1: 5, z1: 16, fx: 0, fz: -1, fill: { kind: 'corn', x0: -5, x1: 5, z0: 6, z1: 16 } };
const within = (p: Prop, r: { x0: number; x1: number; z0: number; z1: number }) => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1;

test('the corn fills its part of the field and nothing else, off a thing that stands there', () => {
  const corn = planCorn(1, { patches: [FIELD] }, []);
  assert.equal(corn.length, 70, '7 rows of 10');
  assert.ok(corn.every((p) => within(p, FIELD.fill!)), 'inside the fill');
  const thing = { x: 0, z: 11, r: 1 };
  const round = planCorn(1, { patches: [FIELD] }, [thing]);
  assert.ok(corn.some((p) => Math.hypot(p.x, p.z - 11) < 1) && round.length < corn.length, 'plants stood where the thing is');
  assert.ok(round.every((p) => Math.hypot(p.x, p.z - 11) >= 1), 'none over the thing');
  for (const kind of ['wheat', 'bare'] as const) assert.deepEqual(planCorn(1, { patches: [{ ...FIELD, fill: { ...FIELD.fill!, kind } }] }, []), []);
  assert.deepEqual(planCorn(1, { patches: [{ ...FIELD, fill: undefined }] }, []), []);
});

test('on the Farm levels no corn stands over a thing, and every field with corn has some', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: radiusOf(TUNING, o.kind) }));
    const corn = planCorn(row.seed, L, things);
    for (const p of L.patches) if (p.fill?.kind === 'corn') assert.ok(corn.some((c) => within(c, p.fill!)), `level ${row.id}: a corn field is empty`);
    for (const c of corn) assert.ok(things.every((t) => Math.hypot(t.x - c.x, t.z - c.z) >= t.r), `level ${row.id}: corn over a thing`);
  }
});

test('an orchard is rows of one sort of fruit tree inside its field, some with fruit, none over or in front of a thing (TOR-T22-Q1)', () => {
  const ORCHARD: PatchRect = { ...FIELD, fill: { kind: 'orchard', x0: -5, x1: 5, z0: 0, z1: 16 } };
  const trees = planOrchards(1, { patches: [ORCHARD] }, []);
  assert.equal(trees.length, 8, 'two rows of four');
  assert.ok(trees.every((t) => within(t, ORCHARD.fill!) && isTree(t.model)), 'inside the field, each thinning over the saucer');
  assert.ok(trees.every((t, i) => trees.every((u, k) => i === k || Math.hypot(t.x - u.x, t.z - u.z) > ORCHARD_STEP - 0.01)));
  const sorts = ORCHARD_TREES.filter((o) => trees.some((t) => t.model === o.plain || t.model === o.fruit));
  assert.equal(sorts.length, 1);
  const behind = { x: trees[0].x, z: trees[0].z - 2.5, r: 0.4 };
  assert.equal(planOrchards(1, { patches: [ORCHARD] }, [behind]).length, 7, 'the tree that would hide a thing is left out');
  assert.deepEqual(planOrchards(1, { patches: [FIELD] }, []), []);
});

const sortOf = (t: { model: string }) => ORCHARD_TREES.find((o) => t.model === o.plain || t.model === o.fruit)!;
/** Whether a planted tree, at its sort's size and its own scale, hides one of the things. */
const hiding = (t: { model: string; x: number; z: number; scale: number }, things: Parameters<typeof inFront>[5]) =>
  inFront(t.x, t.z, sortOf(t).r * t.scale, sortOf(t).h * t.scale, { patches: [] }, things);
test('levels 11 to 20: every orchard has trees, none hides a thing; levels 1 to 10 have no orchard', () => {
  let fruit = 0;
  let all = 0;
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: radiusOf(TUNING, o.kind) }));
    const trees = planOrchards(row.seed, L, things);
    const fields = L.patches.filter((p) => p.fill?.kind === 'orchard');
    assert.equal(fields.length > 0, Boolean(row.grows?.orchard), `level ${row.id}`);
    for (const p of fields) assert.ok(trees.some((t) => within(t, p.fill!)), `level ${row.id}: an orchard is empty`);
    for (const t of trees) assert.ok(!hiding(t, things), `level ${row.id}: a tree hides a thing`);
    if (trees.length) assert.ok(hiding(trees[0], [{ x: trees[0].x, z: trees[0].z - sortOf(trees[0]).r - 1, r: 0.4 }]), 'a thing close behind a tree is found');
    all += trees.length;
    fruit += trees.filter((t) => /Grown/.test(t.model)).length;
  }
  assert.ok(fruit / all > 0.25 && fruit / all < 0.42, `${fruit} of ${all} with fruit`);
});

test('the corn plant: 20 triangles, standing on the ground, about 1.5 m tall', () => {
  const parts = cornParts((m) => m);
  assert.equal(parts.reduce((n, p) => n + p.geometry.getAttribute('position').count / 3, 0), 20);
  const box = new THREE.Box3();
  for (const p of parts) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox!); }
  assert.ok(box.min.y === 0 && box.max.y > 1.4 && box.max.y < 1.7, `from ${box.min.y} to ${box.max.y}`);
});

/** A flat sheet w by d metres in n by n squares, its middle at (3, 4). */
function sheet(w: number, d: number, n: number): THREE.BufferGeometry {
  return new THREE.PlaneGeometry(w, d, n, n).rotateX(-Math.PI / 2).translate(3, 0.2, 4);
}
/** A geometry's area, and its box. */
function measure(g: THREE.BufferGeometry): { area: number; box: THREE.Box3 } {
  const at = g.getAttribute('position');
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let area = 0;
  for (let k = 0; k < at.count; k += 3) {
    a.fromBufferAttribute(at, k); b.fromBufferAttribute(at, k + 1); c.fromBufferAttribute(at, k + 2);
    area += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  return { area, box: new THREE.Box3().setFromBufferAttribute(at as THREE.BufferAttribute) };
}

test('cutTo: a flat model cut to size about its middle, no hole and no overlap; its place in the texture kept', () => {
  const src = sheet(20, 20, 7);
  const g = cutTo(src, 9, 5);
  const { area, box } = measure(g);
  assert.ok(Math.abs(area - 45) < 1e-3, `area ${area}`);
  assert.deepEqual([box.min.x, box.max.x, box.min.z, box.max.z].map((v) => Math.round(v * 1e4) / 1e4), [-4.5, 4.5, -2.5, 2.5]);
  const at = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  for (let k = 0; k < at.count; k++) {
    assert.ok(Math.abs(uv.getX(k) - (at.getX(k) / 20 + 0.5)) < 1e-5 && Math.abs(uv.getY(k) - (0.5 - at.getZ(k) / 20)) < 1e-5);
  }
  // A model smaller than the cut stays whole.
  assert.ok(Math.abs(measure(cutTo(sheet(4, 4, 2), 9, 5)).area - 16) < 1e-3);
});

test('the wheat: one mat a wheat field, inside its rim, its geometry freed with its mesh', () => {
  const p: PatchRect = { ...FIELD, fill: { kind: 'wheat', x0: -5, x1: 5, z0: 0, z1: 16 } };
  const [mat, ...more] = planWheat([p, FIELD]);
  assert.equal(more.length, 0);
  const mesh = sceneryMeshes([mat], new Map([[mat.model, [{ geometry: sheet(20.7, 19.2, 8), material: new THREE.MeshBasicMaterial() }]]]))[0];
  const box = new THREE.Box3().setFromBufferAttribute(mesh.geometry.getAttribute('position') as THREE.BufferAttribute);
  const m = new THREE.Matrix4();
  mesh.getMatrixAt(0, m);
  box.applyMatrix4(m);
  const got = [box.min.x, box.max.x, box.min.z, box.max.z].map((v) => Math.round(v * 1e3) / 1e3);
  assert.deepEqual(got, [-5 + WHEAT_RIM, 5 - WHEAT_RIM, WHEAT_RIM, 16 - WHEAT_RIM]);
  let freed = 0;
  mesh.geometry.addEventListener('dispose', () => freed++);
  mesh.dispose();
  assert.equal(freed, 1);
});
