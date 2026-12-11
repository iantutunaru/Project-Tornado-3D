// The level's shadows (cast.ts, TOR-T21-Q10): which way they fall, where the still ones lie in their picture, the hulls
// that throw the moving ones. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { KINDS } from '../sim/kinds.ts';
import { CAST_GLSL, CAST_IN, CAST_PIECES, CAST_RIM, castHull, castsStill, keptHull, roughHull, sunSlope } from './cast.ts';

test('a shadow falls away from the sun, 0.6 m long a metre of height in the game\'s light', () => {
  const s = sunSlope([30, 60, 20]);
  assert.ok(s.x < 0 && s.y < 0);
  assert.ok(Math.abs(s.length() - 0.601) < 0.001, `${s.length()}`);
  assert.equal(sunSlope([0, 1, 0]).length(), 0, 'none from a sun overhead');
});

/** The shader's own castAt, run here on one axis: its sums are the same on both. */
function shaderCastAt(glsl: string): (v: number, half: number, far: number) => number {
  const body = glsl.slice(glsl.indexOf('{') + 1, glsl.lastIndexOf('}')).replace(/\bvec2 (\w+) =/g, 'const $1 =');
  const f = new Function('g', 'ext', 'abs', 'sign', 'mix', 'step', body);
  return (v, half, far) => f(v, { x: half + CAST_RIM, y: far }, Math.abs, Math.sign,
    (a: number, b: number, t: number) => a * (1 - t) + b * t, (edge: number, x: number) => (x < edge ? 0 : 1));
}

test('the still shadows\' picture: the world takes its sharp part, the land past it the rest, with no jump between', () => {
  const [half, far] = [70, 220];
  const castAt = shaderCastAt(CAST_GLSL);
  assert.equal(castAt(0, half, far), 0.5);
  assert.ok(Math.abs(castAt(far, half, far) - 1) < 1e-9 && Math.abs(castAt(-far, half, far)) < 1e-9);
  const e = half + CAST_RIM;
  assert.ok(Math.abs(castAt(e, half, far) - (0.5 + CAST_IN / 2)) < 1e-9);
  for (let v = -far; v < far; v += 0.5) assert.ok(castAt(v + 0.5, half, far) > castAt(v, half, far), `at ${v}`);
  assert.ok(castAt(e + 0.01, half, far) - castAt(e - 0.01, half, far) < 1e-3);
  // The fail case: the two parts taken the wrong way round.
  const turned = shaderCastAt(CAST_GLSL.replace('step( ext.x, a )', 'step( a, ext.x )'));
  assert.ok(Math.abs(turned(e / 2, half, far) - castAt(e / 2, half, far)) > 0.01);
});

const points = (g: THREE.BufferGeometry) => {
  const at = g.getAttribute('position');
  return Array.from({ length: at.count }, (_, k) => new THREE.Vector3().fromBufferAttribute(at, k));
};
/** How many of a hull's faces look inward, seen from a point inside it. */
const inward = (g: THREE.BufferGeometry, inside: THREE.Vector3) => {
  const p = points(g);
  let n = 0;
  for (let k = 0; k < p.length; k += 3) {
    const t = new THREE.Triangle(p[k], p[k + 1], p[k + 2]);
    if (t.getNormal(new THREE.Vector3()).dot(t.getMidpoint(new THREE.Vector3()).sub(inside)) <= 0) n++;
  }
  return n;
};

test('a hull holds the whole of a box, faces out, and stays small round a model of thousands of triangles', () => {
  const box = new THREE.BoxGeometry(2, 1, 4).translate(0, 0.5, 0);
  const hull = castHull([{ geometry: box }]);
  const size = new THREE.Box3().setFromPoints(points(hull)).getSize(new THREE.Vector3());
  assert.deepEqual(size.toArray(), [2, 1, 4]);
  assert.equal(points(hull).length / 3, 12);
  assert.equal(inward(hull, new THREE.Vector3(0, 0.5, 0)), 0);
  // The fail case: the same hull turned inside out, whose shadow would be culled away.
  const turned = points(hull);
  for (let k = 0; k < turned.length; k += 3) [turned[k], turned[k + 1]] = [turned[k + 1], turned[k]];
  assert.equal(inward(new THREE.BufferGeometry().setFromPoints(turned), new THREE.Vector3(0, 0.5, 0)), 12);
  const ball = roughHull(points(new THREE.IcosahedronGeometry(1, 12)));
  assert.ok(points(ball).length / 3 <= 92, `${points(ball).length / 3} triangles`);
});

test('a building\'s yard props stay out of its hull', () => {
  const house = { geometry: new THREE.BoxGeometry(4, 3, 4).translate(0, 1.5, 0) as THREE.BufferGeometry };
  const chair = new THREE.BoxGeometry(0.5, 1, 0.5).translate(0, 0.5, 4);
  const front = (g: THREE.BufferGeometry) => new THREE.Box3().setFromPoints(points(g)).max.z;
  assert.equal(front(castHull([house, { geometry: chair, prop: true }])), 2);
  // The fail case: the chair as a part of the house, whose shadow then covers the yard between them.
  assert.equal(front(castHull([house, { geometry: chair }])), 4.25);
});

test('a windmill throws its tower, wheel and tail apart, not one wedge round all three (TOR-T22)', () => {
  const box = (w: number, h: number, d: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(0, y, z) as THREE.BufferGeometry;
  const model = [box(3, 5, 3, 2.5, 1.8), box(6, 6, 0.3, 9, 3.6), box(0.2, 3, 6, 9, -1)];
  /** The room inside a hull's faces. */
  const room = (g: THREE.BufferGeometry) => {
    const p = points(g);
    let v = 0;
    for (let k = 0; k < p.length; k += 3) v += p[k].dot(p[k + 1].clone().cross(p[k + 2])) / 6;
    return v;
  };
  const apart = 3 * 5 * 3 + 6 * 6 * 0.3 + 0.2 * 3 * 6;
  assert.ok(Math.abs(room(castHull(model.map((geometry) => ({ geometry, pieces: 'windmill' })))) - apart) < 0.01);
  // The fail case: the same model as one hull, which fills the air under the tail and the wheel.
  assert.ok(room(castHull(model.map((geometry) => ({ geometry })))) > 2 * apart);
  for (const k of Object.keys(CAST_PIECES)) assert.ok(KINDS.some((kind) => kind.id === k), `${k} is no kind`);
});

test('a model\'s hull is made once and kept for the next build', () => {
  const model = [{ geometry: new THREE.BoxGeometry(1, 1, 1) as THREE.BufferGeometry }];
  assert.equal(keptHull(model), keptHull(model));
  assert.notEqual(keptHull([...model]), keptHull(model), 'another model has its own');
});

test('what stands throws a still shadow; what lies flat or thins out does not', () => {
  for (const m of ['TreeCrown', 'TreeCrownPast', 'SM_Generic_Tree_03', 'hedge', 'stonewall', 'corn', 'SM_Prop_Power_Pole_01']) assert.ok(castsStill(m), m);
  for (const m of ['pond', 'SM_Generic_Ground_Flat_Wheat_01', 'SM_Env_Flowers_Flat_01', 'SM_Generic_Grass_Patch_03']) assert.ok(!castsStill(m), m);
});
