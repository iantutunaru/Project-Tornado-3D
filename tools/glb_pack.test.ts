// TOR-T35: the pack (tools/glb_pack.py) on a made-up float bundle written as a real GLB, then read back with the bundle
// check's readers (tools/bundle_check.ts): the same footprints, positions within a step of the 16-bit grid, normals and
// colours within theirs, the picture a WebP of the same size, and the game set's packed check passing only after the
// pack. Skipped where Python with numpy and Pillow is missing. Run: npm test.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { crc32, deflateSync } from 'node:zlib';
import { KINDS } from '../src/sim/kinds.ts';
import { TUNING } from '../src/sim/tuning.ts';
import { checkBundle, footprint, meshNode, positions, readAccessor, readGlbBin, readGlbJson, textureImage, webpSize, type GltfJson } from './bundle_check.ts';

const PY = process.platform === 'win32' ? 'python' : 'python3';
const ready = spawnSync(PY, ['-c', 'import numpy, PIL.features as f; assert f.check("webp")']).status === 0;

/** A 4 by 2 RGBA PNG whose pixels differ, one clear. */
function png(): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const t = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    t.copy(out, 4);
    out.writeUInt32BE(crc32(t), 8 + data.length);
    return out;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(4, 0); ihdr.writeUInt32BE(2, 4); ihdr[8] = 8; ihdr[9] = 6;
  const rows = Buffer.from([0, 255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 10, 20, 30, 0,
    0, 1, 2, 3, 255, 200, 100, 50, 255, 7, 7, 7, 128, 255, 255, 255, 255]);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

/** A float bundle as Blender writes one: one node a kind, each a box at its footprint (a building's at its walls),
 * standing on the ground, with normals, texture coordinates in 0 to 1, a 16-bit colour and one PNG atlas. */
function floatBundle(): Buffer {
  const parts: Buffer[] = [];
  let size = 0;
  const g: GltfJson & Record<string, unknown> = { asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [],
    materials: [{ name: 'farm:PolygonFarm_01_A', pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }],
    textures: [{ source: 0 }], images: [{ name: 'look_B_farm', mimeType: 'image/png', bufferView: 0 }] };
  const view = (b: Buffer) => {
    const pad = Buffer.alloc((4 - (size % 4)) % 4);
    parts.push(pad); size += pad.length;
    g.bufferViews!.push({ byteOffset: size, byteLength: b.length });
    parts.push(b); size += b.length;
    return g.bufferViews!.length - 1;
  };
  view(png());
  const floats = (a: number[]) => Buffer.from(new Float32Array(a).buffer);
  for (const k of KINDS) {
    const half = TUNING.kindRadius[k.id] / Math.SQRT2;
    const [hx, hz] = (k.building && TUNING.kindBox[k.id]) || [half, half];
    const p = [[-hx, 0, -hz], [hx, 0, -hz], [hx, 2.5, hz], [-hx, 1, hz]];
    const n = [[0, 1, 0], [0.6, 0.8, 0], [0, 0, -1], [-0.48, 0.6, 0.64]];
    const uv = [[0.1, 0.2], [0.9, 0.2], [0.5, 0.999], [0.003, 0.5]];
    const col = [[29491, 29491, 29491, 65535], [65535, 65535, 65535, 65535], [40000, 40000, 40000, 65535], [50000, 50000, 50000, 65535]];
    const at = (b: Buffer, ctype: number, type: string, extra: object = {}) => {
      g.accessors!.push({ bufferView: view(b), componentType: ctype, count: 4, type, ...extra });
      return g.accessors!.length - 1;
    };
    const POSITION = at(floats(p.flat()), 5126, 'VEC3', { min: [-hx, 0, -hz], max: [hx, 2.5, hz] });
    const NORMAL = at(floats(n.flat()), 5126, 'VEC3');
    const TEXCOORD_0 = at(floats(uv.flat()), 5126, 'VEC2');
    const COLOR_0 = at(Buffer.from(new Uint16Array(col.flat()).buffer), 5123, 'VEC4', { normalized: true });
    const indices = at(Buffer.from(new Uint16Array([0, 1, 2, 0, 2, 3]).buffer), 5123, 'SCALAR');
    g.accessors![indices].count = 6;
    g.meshes!.push({ name: k.id, primitives: [{ attributes: { POSITION, NORMAL, TEXCOORD_0, COLOR_0 }, indices, material: 0 } as never] });
    g.nodes!.push({ name: k.id, mesh: g.meshes!.length - 1, extras: { role: 'kind', kind: k.id } });
    (g.scenes as { nodes: number[] }[])[0].nodes.push(g.nodes!.length - 1);
  }
  const bin = Buffer.concat(parts);
  const binPad = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
  g.buffers = [{ byteLength: binPad.length }];
  let js = Buffer.from(JSON.stringify(g));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + binPad.length, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(binPad.length, 0); bh.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, jh, js, bh, binPad]);
}

const alpha = { 'farm:PolygonFarm_01_A': 'OPAQUE' };
const pack = (input: string, output: string) => spawnSync(PY, ['tools/glb_pack.py', input, '--out', output], { encoding: 'utf8', cwd: join(import.meta.dirname, '..') });

test('the pack keeps every footprint, position, normal, colour and the picture; the game set fails a float bundle and passes it packed', { skip: !ready && 'no Python with numpy and Pillow' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'glb_pack_'));
  try {
    const src = join(dir, 'float.glb');
    const dst = join(dir, 'packed.glb');
    const raw = floatBundle();
    writeFileSync(src, raw);
    const run = pack(src, dst);
    assert.equal(run.status, 0, run.stdout + run.stderr);
    const a = readGlbJson(raw); const abin = readGlbBin(raw)!;
    const buf = readFileSync(dst);
    const b = readGlbJson(buf); const bbin = readGlbBin(buf)!;
    // The float bundle fails the packed check; the packed one passes it and every other check.
    assert.ok(checkBundle(a, { tolerance: 0.02, alpha, bin: abin, packed: true }).some((m) => /not packed/.test(m)));
    assert.deepEqual(checkBundle(b, { tolerance: 0.02, alpha, bin: bbin, packed: true, maxTexture: 2048, atlas: { 'farm:PolygonFarm_01_A': 'look_B_farm.png' } }), []);
    for (const [i, na] of a.nodes!.entries()) {
      const nb = b.nodes![i];
      assert.equal(nb.mesh, undefined, `${nb.name}: the mesh moved to the child`);
      const m = meshNode(b, nb)!;
      const fa = footprint(a, na); const fb = footprint(b, nb);
      const step = m.scale / 32767;
      assert.ok(Math.abs(fa.radius - fb.radius) <= 2 * step, `${na.name}: radius ${fa.radius} against ${fb.radius}`);
      positions(a, abin, na).forEach((p, v) => p.forEach((x, c) => assert.ok(Math.abs(x - positions(b, bbin, nb)[v][c]) <= step, `${na.name} vertex ${v}`)));
      const pa = a.meshes![na.mesh!].primitives[0].attributes; const pb = b.meshes![m.mesh].primitives[0].attributes;
      const near = (key: string, tol: number) => readAccessor(a, abin, pa[key]).forEach((e, v) => e.forEach((x, c) =>
        assert.ok(Math.abs(x - readAccessor(b, bbin, pb[key])[v][c]) <= tol, `${na.name} ${key} ${v}.${c}`)));
      near('NORMAL', 0.5 / 127 + 1e-6);
      near('TEXCOORD_0', 0.5 / 65535 + 1e-7);
      near('COLOR_0', 0.5 / 255 + 1e-6);
    }
    const im = b.images![textureImage(b, 0)!];
    const v = b.bufferViews![im.bufferView!];
    assert.equal(im.mimeType, 'image/webp');
    assert.deepEqual(webpSize(bbin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength!)), { w: 4, h: 2 });
    // Packing twice is refused, and nothing is written.
    const again = pack(dst, join(dir, 'twice.glb'));
    assert.equal(again.status, 1);
    assert.match(again.stdout, /packed already/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('webpSize reads a lossless WebP header and refuses a PNG', () => {
  // RIFF....WEBPVP8L, size, signature 0x2f, then 14-bit width-1 and height-1: 300 by 7.
  const b = Buffer.alloc(30);
  b.write('RIFF', 0, 'ascii'); b.write('WEBPVP8L', 8, 'ascii'); b[20] = 0x2f;
  b.writeUInt32LE((300 - 1) | ((7 - 1) << 14), 21);
  assert.deepEqual(webpSize(b), { w: 300, h: 7 });
  assert.equal(webpSize(png()), null);
});
