// TOR-T32-Q19: the lighter copies' bake (tools/lite_bake.ts) on a made-up bundle written as a real GLB: a flat grid mesh under a
// kind node, its node moved and scaled as tools/glb_pack.py leaves it, a second primitive that blends. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshoptSimplifier } from 'meshoptimizer';
import { readAccessor, readGlbBin, readGlbJson, type GltfJson } from './bundle_check.ts';
import { bakeLite, checkLite, liteIndex, writeGlb } from './lite_bake.ts';

await MeshoptSimplifier.ready;
const S = MeshoptSimplifier;
const LITE = { meshes: ['SM_Test'] as readonly string[], share: 0.5, error: 0.02 };
const SIDE = 12;

/** A flat grid of SIDE by SIDE quads, each quad with its own four vertices (as Synty's flat models are split), uv from the
 * place, one colour; and a blended quad. */
function bundle(opt: { parentMoves?: boolean } = {}): Buffer {
  const pos: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < SIDE; i++) for (let j = 0; j < SIDE; j++) {
    const v = pos.length / 3;
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      pos.push((i + a) / SIDE, 0, (j + b) / SIDE);
      uv.push((i + a) / SIDE, (j + b) / SIDE);
      col.push(1, 0.5, 0.25, 1);
    }
    idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
  }
  const parts: Buffer[] = [];
  const views: { buffer: number; byteOffset: number; byteLength: number }[] = [];
  const add = (b: Buffer) => { views.push({ buffer: 0, byteOffset: parts.reduce((s, p) => s + p.length, 0), byteLength: b.length }); parts.push(b); return views.length - 1; };
  const f32 = (a: number[]) => Buffer.from(Float32Array.from(a).buffer);
  const vp = add(f32(pos));
  const vu = add(f32(uv));
  const vc = add(f32(col));
  const vi = add(Buffer.from(Uint16Array.from(idx).buffer));
  const vb = add(Buffer.from(Uint16Array.from([0, 2, 1, 0, 3, 2]).buffer));
  const n = pos.length / 3;
  const g = {
    asset: { version: '2.0' },
    buffers: [{ byteLength: parts.reduce((s, p) => s + p.length, 0) }],
    bufferViews: views,
    accessors: [
      { bufferView: vp, componentType: 5126, count: n, type: 'VEC3', min: [0, 0, 0], max: [1, 0, 1] },
      { bufferView: vu, componentType: 5126, count: n, type: 'VEC2' },
      { bufferView: vc, componentType: 5126, count: n, type: 'VEC4' },
      { bufferView: vi, componentType: 5123, count: idx.length, type: 'SCALAR' },
      { bufferView: vb, componentType: 5123, count: 6, type: 'SCALAR' },
    ],
    materials: [{ name: 'atlas' }, { name: 'glass', alphaMode: 'BLEND' }],
    meshes: [{ name: 'SM_Test', primitives: [
      { attributes: { POSITION: 0, TEXCOORD_0: 1, COLOR_0: 2 }, indices: 3, material: 0 },
      { attributes: { POSITION: 0, TEXCOORD_0: 1, COLOR_0: 2 }, indices: 4, material: 1 },
    ] }],
    nodes: [
      { name: 'SM_Test', children: [1], extras: { role: 'kind', kind: 'house' }, ...(opt.parentMoves ? { translation: [1, 0, 0] } : {}) },
      { name: 'SM_Test_q', mesh: 0, translation: [0.5, 0, 0.5], scale: [4, 4, 4], extras: { quantized: true } },
    ],
    scenes: [{ nodes: [0] }],
    scene: 0,
  };
  return writeGlb(g as GltfJson, Buffer.concat(parts));
}

function read(glb: Buffer): { g: GltfJson; bin: Buffer } {
  return { g: readGlbJson(glb), bin: readGlbBin(glb)! };
}

test('writeGlb: a GLB read back gives the same JSON and binary chunk', () => {
  const { g, bin } = read(bundle());
  const again = read(writeGlb(g, bin));
  assert.deepEqual(again.g, g);
  assert.ok(again.bin.equals(bin));
});

test('bakeLite: one node of role lite, placed as its source, a primitive for the opaque one only, sharing its attributes and material', () => {
  const { g, bin } = read(bakeLite(S, bundle(), LITE));
  const lite = g.nodes!.filter((n) => n.extras?.role === 'lite');
  assert.equal(lite.length, 1);
  assert.equal(lite[0].extras!.mesh, 'SM_Test');
  assert.deepEqual(lite[0].translation, [0.5, 0, 0.5]);
  assert.deepEqual(lite[0].scale, [4, 4, 4]);
  assert.ok((g as { scenes: { nodes: number[] }[] }).scenes[0].nodes.includes(g.nodes!.indexOf(lite[0])), 'a top-level node of the scene');
  const prims = g.meshes![lite[0].mesh!].primitives as { attributes: Record<string, number>; indices: number; material: number }[];
  assert.equal(prims.length, 1);
  assert.deepEqual(prims[0].attributes, { POSITION: 0, TEXCOORD_0: 1, COLOR_0: 2 });
  assert.equal(prims[0].material, 0);
  const corners = readAccessor(g, bin, prims[0].indices).map((r) => r[0]);
  assert.ok(corners.length > 0 && corners.length % 3 === 0);
  assert.ok(corners.length / 3 <= SIDE * SIDE * 2 * LITE.share, `${corners.length / 3} triangles`);
  assert.ok(corners.every((v) => v < SIDE * SIDE * 4));
  assert.deepEqual(checkLite(g, bin, LITE), []);
});

test('bakeLite: the source data are kept as they were', () => {
  const src = read(bundle());
  const { g, bin } = read(bakeLite(S, bundle(), LITE));
  assert.ok(bin.subarray(0, src.bin.length).equals(src.bin));
  assert.deepEqual(g.meshes![0], src.g.meshes![0]);
  assert.deepEqual(g.accessors!.slice(0, src.g.accessors!.length), src.g.accessors);
});

test('bakeLite: refuses a bundle baked already, one without the mesh, and one whose mesh sits under a node that moves', () => {
  const baked = bakeLite(S, bundle(), LITE);
  assert.throws(() => bakeLite(S, baked, LITE), /baked already/);
  assert.throws(() => bakeLite(S, bundle(), { ...LITE, meshes: ['SM_None'] }), /SM_None: no such mesh/);
  assert.throws(() => bakeLite(S, bundle({ parentMoves: true }), LITE), /a node above it moves/);
});

test('liteIndex: each corner names the first vertex of its weld, so vertices equal in position, uv and colour count once', () => {
  // Two triangles of a quad whose shared corners are stored twice (vertices 3 and 4 repeat 0 and 2).
  const pos = Float32Array.from([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1]);
  const uv = Float32Array.from([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]);
  const col = new Float32Array(6 * 3).fill(1);
  const out = liteIndex(S, pos, uv, col, 3, Uint32Array.from([0, 2, 1, 3, 5, 4]), 1, 0.02);
  assert.equal(out.length, 6);
  assert.ok(!out.includes(3) && !out.includes(4), `corners ${[...out]}`);
});

test('liteIndex: a colour or uv apart keeps two vertices apart', () => {
  const pos = Float32Array.from([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1]);
  const uv = Float32Array.from([0, 0, 1, 0, 1, 1, 0.5, 0, 1, 1, 0, 1]);
  const col = new Float32Array(6 * 3).fill(1);
  col[4 * 3] = 0;
  const out = liteIndex(S, pos, uv, col, 3, Uint32Array.from([0, 2, 1, 3, 5, 4]), 1, 0.02);
  assert.ok(out.includes(3) && out.includes(4), `corners ${[...out]}`);
});

test('checkLite: misses a copy that is gone, one with too many triangles and one with a corner past the vertices', () => {
  const none = read(bundle());
  assert.deepEqual(checkLite(none.g, none.bin, LITE), ['SM_Test: 0 lighter copies, not one']);
  const whole = read(bakeLite(S, bundle(), LITE));
  const copy = whole.g.nodes!.find((n) => n.extras?.role === 'lite')!;
  (whole.g.meshes![copy.mesh!].primitives[0] as unknown as { indices: number }).indices = 3;
  assert.match(checkLite(whole.g, whole.bin, LITE).join('\n'), /288 triangles, over 0.5 of 288/);
  const past = read(bakeLite(S, bundle(), LITE));
  const pc = past.g.nodes!.find((n) => n.extras?.role === 'lite')!;
  const acc = past.g.accessors![(past.g.meshes![pc.mesh!].primitives[0] as unknown as { indices: number }).indices];
  const view = past.g.bufferViews![acc.bufferView!];
  past.bin.writeUInt16LE(SIDE * SIDE * 4, view.byteOffset ?? 0);
  assert.match(checkLite(past.g, past.bin, LITE).join('\n'), /a corner past the 576 vertices/);
  const moved = read(bakeLite(S, bundle(), LITE));
  moved.g.nodes!.find((n) => n.extras?.role === 'lite')!.scale = [2, 2, 2];
  assert.match(checkLite(moved.g, moved.bin, LITE).join('\n'), /not placed as its source/);
});
