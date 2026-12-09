// TOR-T12: the bundle check (tools/bundle_check.ts) on a made-up bundle's JSON, so it runs without the git-ignored
// Synty files. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS } from '../src/sim/kinds.ts';
import { TUNING } from '../src/sim/tuning.ts';
import { askedAlpha, askedAtlas, checkBundle, readGlbJson, type GltfJson } from './bundle_check.ts';

/** One node a kind, each a box whose footprint circle has its class's radius; one opaque and one clipped material. */
function bundle(): GltfJson {
  const g: Required<Pick<GltfJson, 'nodes' | 'meshes' | 'accessors' | 'materials'>> = {
    nodes: [], meshes: [], accessors: [],
    materials: [{ name: 'farm:PolygonFarm_01_A' }, { name: 'farm:Fence_01', alphaMode: 'MASK' }],
  };
  for (const k of KINDS) {
    const half = TUNING.objRadius[k.cls - 1] / Math.SQRT2; // a square of side 2*half: its circle has the radius
    g.accessors.push({ min: [-half, 0, -half], max: [half, 1, half] });
    g.meshes.push({ primitives: [{ attributes: { POSITION: g.accessors.length - 1 }, material: 0 }] });
    g.nodes.push({ name: k.id, mesh: g.meshes.length - 1, extras: { role: 'kind', kind: k.id } });
  }
  return g;
}

const alpha = { 'farm:PolygonFarm_01_A': 'OPAQUE', 'farm:Fence_01': 'MASK' };

test('a bundle with every kind at its footprint passes', () => {
  assert.deepEqual(checkBundle(bundle(), { tolerance: 0.02, alpha }), []);
});

test('a bundle with one kind left out fails on that kind', () => {
  const g = bundle();
  g.nodes = g.nodes!.filter((n) => n.extras?.kind !== 'silo');
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha }), ['kind silo: no model']);
});

test('a model at twice its radius fails', () => {
  const g = bundle();
  g.nodes!.find((n) => n.name === 'barn')!.scale = [2, 2, 2];
  const miss = checkBundle(g, { tolerance: 0.02, alpha });
  assert.equal(miss.length, 1);
  assert.match(miss[0], /^kind barn: barn has a footprint of radius 10\.000 m, its class 5 asks 5 m/);
});

test('a clipped material written as BLEND, and a material nobody asked for, fail', () => {
  const g = bundle();
  g.materials![1].alphaMode = 'BLEND';
  g.materials!.push({ name: 'farm:Stray' });
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha }), [
    'material farm:Fence_01: alphaMode BLEND, asked MASK',
    'material farm:Stray: no alphaMode asked for it',
  ]);
});

test('the asked alphaMode: the config\'s slot rules win over the build\'s side file', () => {
  const asked = askedAlpha({ packs: { farm: { slots: { Leaf_01: { tex: 'l.tga', clip: true },
    Glass: { color: [1, 1, 1, 0.4] }, A: { tex: 'a.png' } } } } }, { alphaMode: { 'farm:Leaf_01': 'OPAQUE', 'meadow:X': 'MASK' } });
  assert.deepEqual(asked, { 'farm:Leaf_01': 'MASK', 'farm:Glass': 'BLEND', 'farm:A': 'OPAQUE', 'meadow:X': 'MASK' });
});

test('readGlbJson reads the JSON chunk and refuses a file that is not a GLB', () => {
  const json = Buffer.from(JSON.stringify({ nodes: [{ name: 'n' }] }).padEnd(28, ' '));
  const head = Buffer.alloc(20);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(20 + json.length, 8);
  head.writeUInt32LE(json.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  assert.equal(readGlbJson(Buffer.concat([head, json])).nodes![0].name, 'n');
  assert.throws(() => readGlbJson(Buffer.alloc(32)), /not a GLB/);
});

test('no part may carry a third UV layer', () => {
  const g = bundle();
  const barn = g.meshes![g.nodes!.find((n) => n.name === 'barn')!.mesh!];
  barn.primitives[0].attributes.TEXCOORD_2 = 0;
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha }), ['barn: a part carries a third UV layer']);
});

test("palette B: a material with a gameTex must draw that picture (TOR-T12-Q25)", () => {
  const atlas = askedAtlas({ packs: { farm: { slots: { PolygonFarm_01_A: { tex: 'PolygonFarm_Texture_01_A.png', gameTex: 'art/synty-converted/look_B_farm.png' }, Fence_01: { tex: 'Fence_Alpha.tga', clip: true } } } } });
  assert.deepEqual(atlas, { 'farm:PolygonFarm_01_A': 'art/synty-converted/look_B_farm.png' });
  const g = bundle();
  g.materials![0].pbrMetallicRoughness = { baseColorTexture: { index: 0 } };
  g.textures = [{ source: 0 }];
  g.images = [{ name: 'look_B_farm' }];
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha, atlas }), []);
  g.images = [{ name: 'PolygonFarm_Texture_01_A' }];
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha, atlas }), ['material farm:PolygonFarm_01_A: draws polygonfarm_texture_01_a, asked look_b_farm']);
  delete g.materials![0].pbrMetallicRoughness;
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha, atlas }), ['material farm:PolygonFarm_01_A: draws (no texture), asked look_b_farm']);
  g.materials!.shift();
  assert.ok(checkBundle(g, { tolerance: 0.02, alpha, atlas }).includes('material farm:PolygonFarm_01_A: not in the bundle, asked to draw art/synty-converted/look_B_farm.png'));
});

test('every ground piece must draw the Farm material: one on another pack material fails (TOR-T12-Q59)', () => {
  const g = bundle();
  g.materials!.push({ name: 'town:PolygonTown_01_A' });
  g.accessors!.push({ min: [-1, 0, -1], max: [1, 0.01, 1] });
  const add = (name: string, material: number) => {
    g.meshes!.push({ primitives: [{ attributes: { POSITION: g.accessors!.length - 1 }, material }] });
    g.nodes!.push({ name, mesh: g.meshes!.length - 1, extras: { role: 'ground', model: name } });
  };
  add('ground:court_block', 0);
  const opt = { tolerance: 0.02, alpha: { ...alpha, 'town:PolygonTown_01_A': 'OPAQUE' }, ground: 'farm:PolygonFarm_01_A' };
  assert.deepEqual(checkBundle(g, opt), []);
  add('ground:house_path', 2);
  assert.deepEqual(checkBundle(g, opt), ['ground ground:house_path: draws town:PolygonTown_01_A, asked farm:PolygonFarm_01_A']);
});
