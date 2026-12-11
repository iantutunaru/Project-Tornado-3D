// TOR-T12: the bundle check (tools/bundle_check.ts) on a made-up bundle's JSON, so it runs without the git-ignored
// Synty files. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS } from '../src/sim/kinds.ts';
import { TUNING } from '../src/sim/tuning.ts';
import { askedAlpha, askedAtlas, askedHeights, checkBundle, checkLegs, GAME_MAX_TEXTURE, readGlbBin, readGlbJson, type GltfJson } from './bundle_check.ts';

/** One node a kind, each a box whose footprint circle has its kind's radius, a building's box its walls (tuning.ts
 * `kindBox`, whose half sides make that radius); one opaque and one clipped material. */
function bundle(): GltfJson {
  const g: Required<Pick<GltfJson, 'nodes' | 'meshes' | 'accessors' | 'materials'>> = {
    nodes: [], meshes: [], accessors: [],
    materials: [{ name: 'farm:PolygonFarm_01_A' }, { name: 'farm:Fence_01', alphaMode: 'MASK' }],
  };
  for (const k of KINDS) {
    const half = TUNING.kindRadius[k.id] / Math.SQRT2; // a square of side 2*half: its circle has the radius
    const [hx, hz] = (k.building && TUNING.kindBox[k.id]) || [half, half];
    g.accessors.push({ min: [-hx, 0, -hz], max: [hx, 1, hz] });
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
  assert.equal(miss.length, 2);
  assert.match(miss[0], /^kind barn: barn has a footprint of radius 10\.060 m, its kind asks 5\.03 m/);
  assert.match(miss[1], /^kind barn: barn has walls 8\.00 x 6\.10 m centred at \(0\.00, 0\.00\), kindBox asks 4 x 3\.05 m/);
});

test("a building's walls off kindBox, or off centre, fail; a building with no kindBox fails (TOR-T20-Q7)", () => {
  // The house's walls 3.14 x 2.56: swapped (turned a quarter) the footprint circle is the same, the walls are not.
  const g = bundle();
  const acc = (name: string) => g.accessors![g.meshes![g.nodes!.find((n) => n.name === name)!.mesh!].primitives[0].attributes.POSITION];
  Object.assign(acc('house'), { min: [-2.56, 0, -3.14], max: [2.56, 1, 3.14] });
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha }),
    ['kind house: house has walls 2.56 x 3.14 m centred at (0.00, 0.00), kindBox asks 3.14 x 2.56 m centred (tolerance 2%)']);
  const h = bundle();
  const a = h.accessors![h.meshes![h.nodes!.find((n) => n.name === 'shed')!.mesh!].primitives[0].attributes.POSITION];
  Object.assign(a, { min: [-1.47 + 0.3, 0, -1.07], max: [1.47 + 0.3, 1, 1.07] });
  assert.deepEqual(checkBundle(h, { tolerance: 0.02, alpha }),
    ['kind shed: shed has walls 1.47 x 1.07 m centred at (0.30, 0.00), kindBox asks 1.47 x 1.07 m centred (tolerance 2%)']);
  const box = TUNING.kindBox as Record<string, readonly [number, number]>;
  const silo = box.silo;
  delete box.silo;
  try {
    assert.deepEqual(checkBundle(bundle(), { tolerance: 0.02, alpha }), ['kind silo: a building with no walls in tuning.ts kindBox']);
  } finally {
    box.silo = silo;
  }
});

test("a kind at its pick's height passes; the silo before it was lowered fails (TOR-T20-Q14)", () => {
  assert.deepEqual(askedHeights({ kinds: { windmill: { pick: [{ shorten: { height: 12 } }] } } }), { windmill: 12 });
  const heights = askedHeights({ kinds: { barn: { pick: [{}] }, crop: { pick: ['Corn'] }, silo: { pick: [{ lower: { height: 10.5 } }] } } });
  assert.deepEqual(heights, { silo: 10.5 });
  const g = bundle();
  const a = g.accessors![g.meshes![g.nodes!.find((n) => n.name === 'silo')!.mesh!].primitives[0].attributes.POSITION];
  a.max![1] = 10.5;
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha, heights }), []);
  a.max![1] = 15.24;
  assert.deepEqual(checkBundle(g, { tolerance: 0.02, alpha, heights }), ['kind silo: silo is 15.24 m tall, its pick asks 10.5 m (tolerance 2%)']);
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

/** Gives the barn a props child (TOR-T12-Q34) whose vertices are the given x, z points (y 0), in a binary chunk. */
function withProps(points: [number, number][]): { g: GltfJson; bin: Buffer } {
  const g = bundle();
  const bin = Buffer.alloc(points.length * 12);
  points.forEach(([x, z], i) => { bin.writeFloatLE(x, i * 12); bin.writeFloatLE(0, i * 12 + 4); bin.writeFloatLE(z, i * 12 + 8); });
  g.bufferViews = [{ byteOffset: 0 }];
  g.accessors!.push({ bufferView: 0, count: points.length, componentType: 5126, type: 'VEC3', min: [-9, 0, -9], max: [9, 0, 9] });
  g.meshes!.push({ primitives: [{ attributes: { POSITION: g.accessors!.length - 1 }, material: 0 }] });
  g.nodes!.push({ name: 'barn:props', mesh: g.meshes!.length - 1, extras: { role: 'prop', kind: 'barn' } });
  g.nodes!.find((n) => n.name === 'barn')!.children = [g.nodes!.length - 1];
  return { g, bin };
}

test("a building's props inside its footprint circle pass; one vertex past it, or no binary chunk, fails (TOR-T12-Q34)", () => {
  // The barn's kind asks 5.03 m: (3, -3.9) lies 4.92 m out, outside the walls' 3.05 m half depth but inside the circle.
  const inside = withProps([[3, -3.9], [-2, -4.5], [0, 4.9]]);
  assert.deepEqual(checkBundle(inside.g, { tolerance: 0.02, alpha, bin: inside.bin }), []);
  const out = withProps([[3, -3.9], [3.6, -3.9]]);
  assert.deepEqual(checkBundle(out.g, { tolerance: 0.02, alpha, bin: out.bin }),
    ["kind barn: barn:props reaches 5.308 m from the centre, outside its kind's footprint of 5.03 m"]);
  assert.deepEqual(checkBundle(inside.g, { tolerance: 0.02, alpha }), ['kind barn: barn:props cannot be measured without the binary chunk']);
  inside.g.nodes!.find((n) => n.name === 'barn:props')!.translation = [1, 0, 0];
  assert.deepEqual(checkBundle(inside.g, { tolerance: 0.02, alpha, bin: inside.bin }),
    ["kind barn: barn:props is transformed; props are baked in the building's frame"]);
});

test('readGlbBin reads the binary chunk after the JSON one, and gives null when there is none', () => {
  const json = Buffer.from('{}'.padEnd(8, ' '));
  const data = Buffer.from([1, 2, 3, 4]);
  const head = Buffer.alloc(20);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(json.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  const binHead = Buffer.alloc(8);
  binHead.writeUInt32LE(data.length, 0); binHead.writeUInt32LE(0x004e4942, 4);
  assert.deepEqual([...readGlbBin(Buffer.concat([head, json, binHead, data]))!], [1, 2, 3, 4]);
  assert.equal(readGlbBin(Buffer.concat([head, json])), null);
});

/** A binary chunk holding PNG headers of these sizes, one after another, and the images and buffer views that point at
 * them. */
function pngs(sizes: [number, number][]): { bin: Buffer; images: GltfJson['images']; bufferViews: GltfJson['bufferViews'] } {
  const parts = sizes.map(([w, h]) => {
    const b = Buffer.alloc(33);
    b.writeUInt32BE(0x89504e47, 0); b.writeUInt32BE(0x0d0a1a0a, 4); b.writeUInt32BE(13, 8); b.write('IHDR', 12, 'ascii');
    b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20);
    return b;
  });
  return {
    bin: Buffer.concat(parts),
    images: sizes.map((_, i) => ({ name: `tex${i}`, bufferView: i })),
    bufferViews: parts.map((_, i) => ({ byteOffset: i * 33, byteLength: 33 })),
  };
}

test('textures at most the game set side pass; one at 4096 fails, named with its size (TOR-T12-Q73)', () => {
  const ok = pngs([[2048, 2048], [1024, 512]]);
  assert.deepEqual(checkBundle({ ...bundle(), images: ok.images, bufferViews: ok.bufferViews },
    { tolerance: 0.02, alpha, bin: ok.bin, maxTexture: GAME_MAX_TEXTURE }), []);
  const big = pngs([[2048, 2048], [4096, 4096]]);
  assert.deepEqual(checkBundle({ ...bundle(), images: big.images, bufferViews: big.bufferViews },
    { tolerance: 0.02, alpha, bin: big.bin, maxTexture: GAME_MAX_TEXTURE }), ['image tex1: 4096x4096, over 2048']);
});

test("the windmill's legs are measured under the smallest saucer; walls off them, or an upper part let in, fail (TOR-T22-Q13)", () => {
  // Legs of 1.72 m a side round z 1.87 on the ground, a wheel and a tail 7 m up that reach further.
  const points = [[-1.72, 0, 0.15], [1.72, 0, 3.59], [1.1, 3.1, 3], [-3.09, 7, 3.9], [3.09, 8, -3.97]];
  const made = (at: number[][]): [GltfJson, Buffer] => {
    const bin = Buffer.alloc(at.length * 12);
    at.flat().forEach((v, i) => bin.writeFloatLE(v, i * 4));
    return [{
      nodes: [{ name: 'mill', mesh: 0, extras: { role: 'kind', kind: 'windmill' } }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      accessors: [{ bufferView: 0, count: at.length, componentType: 5126, type: 'VEC3' }], bufferViews: [{ byteOffset: 0 }],
    }, bin];
  };
  assert.deepEqual(checkLegs(...made(points)), []);
  // The wheel low enough to meet the saucer: the legs' box would let it through.
  const low = points.map((p) => (p[1] === 7 ? [p[0], 3, p[2]] : p));
  assert.deepEqual(checkLegs(...made(low)), ['kind windmill: mill reaches x -3.09 to 1.72, z 0.15 to 3.90 m below 3.2 m, kindLegs asks x -1.72 to 1.72, z 0.15 to 3.59 (within 0.10 m)']);
  assert.deepEqual(checkLegs(made(points)[0], null), ['kind windmill: its legs cannot be measured without the binary chunk']);
});
