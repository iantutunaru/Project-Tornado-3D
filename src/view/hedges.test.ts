// The hedges between plots (hedges.ts, TOR-T21-Q3): every shared edge closed from end to end, none where two plots
// stand apart or meet at a corner, and none inside a plot on the Farm levels. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { EDGE_GAP } from '../sim/farmMap.ts';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type PatchRect } from '../sim/place.ts';
import { crossings, HEDGE_SIZE, hedgeParts, planHedges, sharedEdges } from './hedges.ts';

const plot = (x0: number, x1: number, z0: number, z1: number): PatchRect => ({ type: 'field', x0, x1, z0, z1, fx: 0, fz: 1 });
const g = EDGE_GAP;

test('two neighbours share one hedge, as long as their common edge and closed along it', () => {
  const props = planHedges(1, [plot(0, 10, 0, 20), plot(10 + g, 20, 5, 30)]);
  assert.ok(props.every((p) => p.x === 10 + g / 2), 'in the middle of the gap');
  const at = props.map((p) => p.z).sort((a, b) => a - b);
  const half = HEDGE_SIZE.long / 2;
  assert.ok(Math.abs(at[0] - half - 5) < 1e-9 && Math.abs(at[at.length - 1] + half - 20) < 1e-9, `from ${at[0] - half} to ${at[at.length - 1] + half}`);
  for (let k = 1; k < at.length; k++) assert.ok(at[k] - at[k - 1] < HEDGE_SIZE.long * 0.85, 'no hole between two bushes at their smallest');
});

test('no hedge between plots that stand apart, across a road, or that meet at a corner only', () => {
  assert.deepEqual(sharedEdges([plot(0, 10, 0, 20), plot(13, 20, 0, 20)]), [], '3 m apart');
  assert.deepEqual(sharedEdges([plot(0, 10, 0, 20), plot(0, 10, 25, 40)]), [], 'across a road');
  assert.deepEqual(sharedEdges([plot(0, 10, 0, 20), plot(10 + g, 20, 20 + g, 40)]), [], 'a corner');
  assert.equal(sharedEdges([plot(0, 10, 0, 20), plot(0, 10, 20 + g, 40)]).length, 1, 'and one where they do share an edge');
});

test('a bush closes every place where hedges meet, and none stands where a hedge just ends (TOR-T21-Q8)', () => {
  const [w, h] = [10, 20];
  const four = [plot(0, w, 0, h), plot(w + g, 2 * w + g, 0, h), plot(0, w, h + g, 2 * h), plot(w + g, 2 * w + g, h + g, 2 * h)];
  const at = (plots: PatchRect[]) => crossings(sharedEdges(plots)).map((c) => [c.x, c.z]);
  assert.deepEqual(at(four), [[w + g / 2, h + g / 2]], 'four plots, one crossing');
  assert.deepEqual(at([plot(0, 2 * w + g, 0, h), four[2], four[3]]), [[w + g / 2, h + g / 2]], 'two plots below one');
  assert.deepEqual(at(four.slice(0, 2)), [], 'two plots side by side: the hedge just ends');
  const bushes = planHedges(1, four);
  assert.equal(bushes.filter((b) => b.x === w + g / 2 && b.z === h + g / 2).length, 1);
});

test('on the Farm levels every hedge stands outside the plots', () => {
  for (const row of LEVELS) {
    const { patches } = levelLayout(row);
    const props = planHedges(row.seed, patches);
    assert.ok(props.length > 0, `level ${row.id}: some hedges`);
    for (const h of props) {
      assert.ok(patches.every((p) => h.x < p.x0 || h.x > p.x1 || h.z < p.z0 || h.z > p.z1), `level ${row.id}: a hedge at (${h.x}, ${h.z}) in a plot`);
    }
  }
});

test("the hedge's bush: 20 triangles of the hedge's size, standing on the ground", () => {
  const [part] = hedgeParts((m) => m);
  assert.equal(part.geometry.getAttribute('position').count / 3, 20);
  part.geometry.computeBoundingBox();
  assert.ok(Math.abs(part.geometry.boundingBox!.min.y) < 1e-6);
  const s = part.geometry.boundingBox!.getSize(new THREE.Vector3());
  assert.deepEqual([s.x, s.y, s.z].map((v) => Math.round(v * 1e6) / 1e6), [HEDGE_SIZE.long, HEDGE_SIZE.high, HEDGE_SIZE.wide]);
});
