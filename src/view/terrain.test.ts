// Synty's terrain T1 (terrain.ts, roadPieces.ts's fitPieces; TOR-T12 chat 13): pure placement and the chunk merge, no
// bundle needed. Each check is a function that is also run on a broken plan, which it must catch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type { Lane, PatchRect } from '../sim/place.ts';
import type { Part } from './models.ts';
import { FIT_EPS, fitPieces, overlap, planRoads, ROAD_WIDTH, worldBox, type Box, type Piece } from './roadPieces.ts';
import { cropRows, hullReach, MARGIN, mergeChunks, planBlobs, planRidges, type Dims, type Place } from './terrain.ts';

const dims = (x: number, z: number, h: number, rIn: number, rOut: number): Dims =>
  ({ x0: -x / 2, x1: x / 2, z0: -z / 2, z1: z / 2, h, rIn, rOut });
const BLOB = dims(5.5, 5.7, 0.26, 2.4, 2.9);
const RIDGE = dims(1, 5, 0.19, 0.5, 2.55);

/** Misses of a plot's blobs: a point of the footprint less its margin no blob's inner circle covers, or a blob whose
 * outer circle leaves the footprint. */
function blobMisses(p: PatchRect, blobs: readonly Place[], d: Dims): string[] {
  const out: string[] = [];
  for (const b of blobs) {
    const r = d.rOut * b.sx;
    if (b.x - r < p.x0 - 1e-6 || b.x + r > p.x1 + 1e-6 || b.z - r < p.z0 - 1e-6 || b.z + r > p.z1 + 1e-6) out.push(`blob at ${b.x},${b.z} leaves the plot`);
  }
  for (let x = p.x0 + MARGIN; x <= p.x1 - MARGIN + 1e-9; x += 0.25) {
    for (let z = p.z0 + MARGIN; z <= p.z1 - MARGIN + 1e-9; z += 0.25) {
      if (!blobs.some((b) => Math.hypot(x - b.x, z - b.z) <= d.rIn * b.sx + 1e-6)) out.push(`${x},${z} bare`);
    }
  }
  return out;
}

test('planBlobs: a field is covered inside its margin and no blob leaves its footprint; the check catches a gap and an overreach', () => {
  const p: PatchRect = { type: 'field', x0: 0, z0: 0, x1: 12, z1: 7 };
  const blobs = planBlobs(p, 'dirt_dark', BLOB, () => 0.3);
  assert.deepEqual(blobMisses(p, blobs, BLOB), []);
  assert.ok(blobMisses(p, blobs.slice(1), BLOB).some((m) => m.endsWith('bare')), 'a blob taken out leaves a gap');
  const big = blobs.map((b, i) => (i ? b : { ...b, sx: b.sx * 1.6 }));
  assert.ok(blobMisses(p, big, BLOB).some((m) => m.includes('leaves')), 'a blob grown reaches past the margin');
});

/** Misses of ridges against crops: a crop on no ridge (within half its width across, inside its length along). */
function offRidge(crops: readonly { x: number; z: number }[], ridges: readonly Place[], d: Dims): number {
  return crops.filter((c) => !ridges.some((r) => {
    const alongX = Math.abs(Math.sin(r.yaw)) > 0.5;
    const across = alongX ? c.z - r.z : c.x - r.x;
    const along = alongX ? c.x - r.x : c.z - r.z;
    return Math.abs(across) <= (d.x1 - d.x0) / 2 && Math.abs(along) <= ((d.z1 - d.z0) * r.sz) / 2;
  })).length;
}

test('cropRows and planRidges: every crop of a field stands on a ridge; the check catches ridges shifted off the rows', () => {
  const p: PatchRect = { type: 'field', x0: 0, z0: 0, x1: 12, z1: 7 };
  const crops: { x: number; z: number }[] = [];
  for (const z of [2, 3.6, 5.2]) for (let k = 0; k < 6; k++) crops.push({ x: 1.8 + k * 1.7 + (k % 2) * 0.12, z: z + (k % 3 - 1) * 0.1 });
  const rows = cropRows(p, crops);
  assert.equal(rows.length, 3);
  assert.ok(rows.every((r) => r.along === 'x'));
  const ridges = planRidges(rows, RIDGE);
  assert.equal(offRidge(crops, ridges, RIDGE), 0);
  assert.equal(offRidge(crops, ridges.map((r) => ({ ...r, z: r.z + 0.8 })), RIDGE), crops.length);
});

test('mergeChunks: one mesh a chunk and material; two materials in a chunk make two', () => {
  const mat = new THREE.MeshLambertMaterial();
  const part = (m: THREE.Material): Part => ({ geometry: new THREE.PlaneGeometry(1, 1), material: m });
  const models = new Map<string, Part[]>([['a', [part(mat)]], ['b', [part(mat)]], ['c', [part(new THREE.MeshLambertMaterial())]]]);
  const at = (model: string, x: number, z: number): Place => ({ model, x, z, y: 0, yaw: 0, sx: 1, sy: 1, sz: 1 });
  const places = [at('a', 1, 1), at('b', 5, 5), at('a', 40, 1), at('b', 41, 2)];
  assert.equal(mergeChunks(places, models).length, 2);
  assert.equal(mergeChunks([...places, at('c', 2, 2)], models).length, 3);
});

test('fitPieces (Q52): a T reaching into a plot not its own is cut back clear of it, never below its road width', () => {
  const lanes: Lane[] = [{ x0: 0, z0: 0, x1: 10, z1: 0, cls: 'main' }, { x0: 10, z0: 0, x1: 20, z1: 0, cls: 'main' },
    { x0: 10, z0: 0, x1: 10, z1: 8, cls: 'branch' }];
  const pieces = planRoads(lanes);
  const t = pieces.find((p) => p.kind === 't')!;
  const box: Box = { x0: -5.96, x1: 5.96, z0: -6, z1: 4.7 };
  const boxes = new Map([[t.model, box]]);
  const before = worldBox(t, box);
  // A plot beside the branch, 1 m from the node, inside the T's reach along x.
  const plot: Box = { x0: 11, x1: 18, z0: 2.9, z1: 9 };
  assert.ok(overlap(before, plot) > 0.1, 'the plot must start inside the uncut T');
  const fitted = fitPieces(pieces, [plot], boxes).find((p) => p.kind === 't') as Piece;
  const after = worldBox(fitted, box);
  assert.ok(overlap(after, plot) <= FIT_EPS, `still ${overlap(after, plot)} into the plot`);
  assert.ok(after.x1 - after.x0 >= ROAD_WIDTH.main - 1e-6 && after.z1 - after.z0 >= ROAD_WIDTH.main - 1e-6);
  // The crossing stays on the node: cut about the node, not the pivot.
  assert.ok(after.x0 <= 10 && after.x1 >= 10 && after.z0 <= 0 && after.z1 >= 0);
  // A plot holding the node is the T's own and cuts nothing.
  assert.deepEqual(fitPieces([t], [{ x0: 8, x1: 12, z0: -2, z1: 2 }], boxes)[0], t);
});

test('hullReach: the nearest edge of the outline from its centre; 0 when the centre is outside', () => {
  const sq: [number, number][] = [[-2, -2], [2, -2], [2, 2], [-2, 2], [0.1, 0.3], [-1, 1.9]];
  assert.ok(Math.abs(hullReach(sq) - 2) < 1e-9);
  assert.equal(hullReach(sq.map(([x, z]) => [x + 5, z] as [number, number])), 0);
});
