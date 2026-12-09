// The painted ground's masks (TOR-T12-Q27): which area each pixel falls in, and the blurred masks the shader turns
// into soft borders, on hand-placed worlds and on the Farm's real layouts. Run: npm test.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout } from '../sim/place.ts';
import type { Lane, PatchRect } from '../sim/place.ts';
import { addFans, areaMap, CHANNELS, CORNER, detailGlsl, groundMasks, maskSize, MAX_SIZE, PATTERN_OF, PX_PER_M, REPEAT, SAMPLE, type Pattern } from './groundPaint.ts';

const HALF = 20;
const SIZE = maskSize(HALF);

/** The pixel whose centre is nearest to world x, z. */
function px(x: number, z: number, size = SIZE, half = HALF): number {
  const m = size / (2 * half);
  return Math.floor((z + half) * m) * size + Math.floor((x + half) * m);
}

/** A channel's value at world x, z, read as the shader's linear filter reads it. */
function maskAt(pic: Uint8Array, o: number, x: number, z: number, size = SIZE, half = HALF): number {
  const m = size / (2 * half);
  const u = (x + half) * m - 0.5;
  const v = (z + half) * m - 0.5;
  const i = Math.floor(u);
  const j = Math.floor(v);
  const fu = u - i;
  const fv = v - j;
  const at = (a: number, b: number) => pic[(b * size + a) * 4 + o];
  return (at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv;
}

const field: PatchRect = { type: 'field', x0: -5, z0: -5, x1: 5, z1: 5 };
const lane: Lane = { x0: -15, z0: 0, x1: 15, z1: 0, cls: 'branch' };
const FIELD = CHANNELS.indexOf('field');

test('areaMap: a patch pixel is its channel, a lane pixel 0, grass -1; the patch drawn over the lane', () => {
  assert.equal(SIZE, 280, 'a 40 m world at 7 px a metre');
  const ids = areaMap({ patches: [field], lanes: [lane] }, HALF, SIZE);
  assert.equal(ids[px(0, 0)], FIELD, 'the field where the lane runs under it');
  assert.equal(ids[px(3, 3)], FIELD, 'the field off the lane');
  assert.equal(ids[px(-10, 0)], 0, 'the lane outside the patch');
  assert.equal(ids[px(-10, 1.3)], 0, 'the lane 1.3 m off its line (half its 3 m width is 1.5)');
  assert.equal(ids[px(-10, 1.8)], -1, 'grass 1.8 m off the lane line');
  assert.equal(ids[px(-10, 10)], -1, 'grass away from both');
  // The field covers its rectangle and no more: 10 m by 10 m at 7 px a metre.
  const n = ids.reduce((s, v) => s + (v === FIELD ? 1 : 0), 0);
  assert.ok(Math.abs(n - 70 * 70) <= 2 * 70, `field pixels ${n}, about 4900`);
});

test('groundMasks: about 128 on a straight border, solid 3 m inside, empty 3 m outside', () => {
  const tall: PatchRect = { type: 'field', x0: -5, z0: -12, x1: 5, z1: 12 };
  const masks = groundMasks({ patches: [tall], lanes: [] }, HALF);
  const o = FIELD % 4;
  const pic = FIELD < 4 ? masks.a : masks.b;
  for (const x of [-5, 5]) {
    const v = maskAt(pic, o, x, 0);
    assert.ok(Math.abs(v - 128) <= 10, `the border at x = ${x} reads ${v.toFixed(1)}, about 128`);
  }
  // A soft ramp, not a step: half a metre either side of the border reads between (an unblurred mask reads 255 and 0).
  const inside = maskAt(pic, o, 4.5, 0);
  const outside = maskAt(pic, o, 5.5, 0);
  assert.ok(inside > 150 && inside < 230, `0.5 m inside reads ${inside.toFixed(0)}, a soft ramp`);
  assert.ok(outside > 25 && outside < 105, `0.5 m outside reads ${outside.toFixed(0)}, a soft ramp`);
  assert.ok(maskAt(pic, o, 2, 0) >= 250, 'solid 3 m inside');
  assert.ok(maskAt(pic, o, 8, 0) <= 5, 'empty 3 m outside');
  // The other channels stay empty.
  for (let c = 0; c < CHANNELS.length; c++) {
    if (c === FIELD) continue;
    assert.equal(maskAt(c < 4 ? masks.a : masks.b, c % 4, 0, 0), 0, `${CHANNELS[c]} empty`);
  }
});

test('groundMasks: the lane channel goes on under a patch', () => {
  const masks = groundMasks({ patches: [field], lanes: [lane] }, HALF);
  // A 3 m lane blurred by the corner's sigma (about 0.93 m) peaks near 227 on its line, so under the patch it must read
  // as it does in the open.
  const open = maskAt(masks.a, 0, -10, 0);
  assert.ok(open >= 200, `the lane in the open reads ${open.toFixed(0)}`);
  for (const x of [0, 4.5, -4.5]) {
    const v = maskAt(masks.a, 0, x, 0);
    assert.ok(Math.abs(v - open) <= 2, `the lane at x = ${x} under the field reads ${v.toFixed(0)}, as in the open`);
  }
  assert.ok(maskAt(masks.a, FIELD % 4, 0, 0) >= 250, 'the field solid over it');
});

test('the Farm levels: masks within the phone budget, each patch solid at its centre in its own channel', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const half = row.half;
    const masks = groundMasks(L, half);
    assert.ok(masks.size <= MAX_SIZE, `level ${row.id}: ${masks.size} px`);
    assert.ok(masks.size >= Math.min(MAX_SIZE, 2 * half * PX_PER_M), `level ${row.id}: ${PX_PER_M} px a metre`);
    for (const p of L.patches) {
      const c = CHANNELS.indexOf(p.type);
      const v = maskAt(c < 4 ? masks.a : masks.b, c % 4, (p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2, masks.size, half);
      assert.ok(v >= 250, `level ${row.id}: ${p.type} at its centre reads ${v.toFixed(0)}`);
    }
  }
});

test('detailGlsl: each area mixes in its own Meadow pattern, in the order of the masks, over the grass', () => {
  const glsl = detailGlsl();
  assert.ok(glsl.includes('vec3 d = d_grass;'), 'the grass pattern under everything');
  const mixes = [...glsl.matchAll(/d = mix\(d, d_(\w+), (e[ab])\.([xyzw])\);/g)];
  assert.equal(mixes.length, CHANNELS.length, 'a mix a channel');
  CHANNELS.forEach((c, k) => {
    const [, pattern, pic, ch] = mixes[k];
    assert.deepEqual([pattern, pic, ch], [PATTERN_OF[c], k < 4 ? 'ea' : 'eb', 'xyzw'[k % 4]], `${c} wears ${PATTERN_OF[c]} by its own weight`);
    assert.ok(glsl.includes(`vec3 d_${pattern} = `), `${pattern} read before it is mixed`);
  });
  // TOR-T12-Q30's mapping.
  assert.deepEqual([PATTERN_OF.lane, PATTERN_OF.field, PATTERN_OF.yard, PATTERN_OF.machineYard, PATTERN_OF.housePlot,
    PATTERN_OF.greenhouseRow, PATTERN_OF.farmstead], ['dirt', 'dirt', 'gravel', 'mudGravel', 'clover', 'cracked', 'cobble']);
});

test('detailGlsl: each pattern read from its own picture and channel at the Synty tile times the world scale, one pair of reads a picture and repeat', () => {
  const glsl = detailGlsl();
  assert.equal(REPEAT.cobble, 3 * 0.85);
  assert.equal(REPEAT.mudGravel, 12 * 0.85);
  const used = new Set<Pattern>(['grass', ...CHANNELS.map((c) => PATTERN_OF[c])]);
  for (const p of used) {
    const [pic, ch] = SAMPLE[p];
    const m = glsl.match(new RegExp(`vec3 d_${p} = vec3\\(t(\\d+)\\.${ch}\\);`));
    assert.ok(m, `${p} takes channel ${ch}`);
    const k = m![1];
    assert.ok(glsl.includes(`vec2 u${k} = vGround / ${REPEAT[p].toFixed(2)};`), `${p} at ${REPEAT[p].toFixed(2)} m`);
    assert.ok(glsl.includes(`vec3 t${k} = mix(texture2D(gD${pic.toUpperCase()}, u${k})`), `${p} from picture ${pic}`);
  }
  const groups = new Set([...used].map((p) => `${SAMPLE[p][0]}@${REPEAT[p]}`));
  assert.equal((glsl.match(/texture2D\(gD[ABC]/g) ?? []).length, 2 * groups.size, 'two reads a group, none a pattern more');
  assert.equal(groups.size, 4, 'grass, dirt and gravel share one read; clover and cracked dirt another');
});

test('SAMPLE matches the packs npm run ground writes (tools/ground_meadow.json): each pattern in its set\'s picture, channel by pack order', () => {
  const spec = JSON.parse(readFileSync(new URL('../../tools/ground_meadow.json', import.meta.url), 'utf8')) as
    { sets: Record<string, { pack: string[] }> };
  const packed = Object.entries(spec.sets).flatMap(([set, s]) => s.pack.map((role, i) => [role, [set, 'rgb'[i]]] as const));
  assert.equal(packed.length, Object.keys(SAMPLE).length, 'every pattern packed once');
  for (const [role, where] of packed) assert.deepEqual(SAMPLE[role as Pattern], where, `${role} at ${where.join('.')}`);
});
test('addFans: a branch widens to FAN_WIDTH at its plot door and narrows back to the lane over FAN_LENGTH', () => {
  // A plot below z = 0, its door 0.5 m inside the front, the branch leaving it toward -z.
  const plot: PatchRect = { type: 'yard', x0: -5, z0: 0, x1: 5, z1: 10 };
  const stub: Lane = { x0: 0, z0: 0.5, x1: 0, z1: -15, cls: 'branch' };
  const L = { patches: [plot], lanes: [stub] };
  const plain = areaMap({ patches: [], lanes: [stub] }, HALF, SIZE, 'branch');
  const fanned = areaMap({ patches: [], lanes: [stub] }, HALF, SIZE, 'branch');
  addFans(fanned, L, HALF, SIZE);
  // 2.2 m off the line a metre out of the plot: past the lane's 1.5 m, inside the fan (2.33 m there).
  assert.equal(plain[px(2.2, -0.5)], -1);
  assert.equal(fanned[px(2.2, -0.5)], 0);
  // Past the fan's length the branch is its own width again.
  assert.equal(fanned[px(2.2, -4)], -1);
  // A lane end in the open gets no fan.
  assert.equal(fanned[px(2.2, -14.5)], -1);
});

test('groundMasks: the main road has its own mask, 4 m wide, and stays out of the branch channel', () => {
  const main: Lane = { x0: -15, z0: 0, x1: 15, z1: 0, cls: 'main' };
  const masks = groundMasks({ patches: [], lanes: [main] }, HALF);
  const at = (pic: Uint8Array, x: number, z: number) => pic[px(x, z, masks.size)];
  assert.ok(at(masks.c, 0, 0) > 200, `main mask at the road's middle: ${at(masks.c, 0, 0)}`);
  // 1.8 m off its middle: inside a 4 m road, outside a 3 m one (blurred, so over half).
  assert.ok(at(masks.c, 0, 1.8) > 128, `main mask 1.8 m out: ${at(masks.c, 0, 1.8)}`);
  assert.ok(at(masks.c, 0, 4) < 20, `main mask 4 m out: ${at(masks.c, 0, 4)}`);
  assert.equal(maskAt(masks.a, 0, 0, 0), 0, 'no branch paint under the main road');
});

/** The masks as the whole-picture blur made them before TOR-T12 chat 21: the reference the boxed blur must match. */
function wholeMasks(L: Parameters<typeof groundMasks>[0], half: number): { a: Uint8Array; b: Uint8Array; c: Uint8Array } {
  const size = maskSize(half);
  const ids = areaMap(L, half, size);
  const lanes = areaMap({ patches: [], lanes: L.lanes }, half, size, 'branch');
  addFans(lanes, L, half, size);
  const main = areaMap({ patches: [], lanes: L.lanes }, half, size, 'main');
  const r = Math.max(1, Math.round(CORNER * (size / (2 * half)) - 0.5));
  const lines = (src: Float32Array, dst: Float32Array, step: number, next: number) => {
    for (let n = 0; n < size; n++) {
      const at = (k: number) => src[n * next + (k < 0 ? 0 : k >= size ? size - 1 : k) * step];
      let acc = 0;
      for (let k = -r; k <= r; k++) acc += at(k);
      for (let k = 0; k < size; k++) {
        dst[n * next + k * step] = acc / (2 * r + 1);
        acc += at(k + r + 1) - at(k - r);
      }
    }
  };
  const ch = new Float32Array(size * size);
  const tmp = new Float32Array(size * size);
  const blurred = (src: Int8Array, id: number) => {
    for (let k = 0; k < ch.length; k++) ch[k] = src[k] === id ? 255 : 0;
    for (let pass = 0; pass < 3; pass++) { lines(ch, tmp, 1, size); lines(tmp, ch, size, 1); }
    return ch;
  };
  const out = { a: new Uint8Array(size * size * 4), b: new Uint8Array(size * size * 4), c: new Uint8Array(size * size) };
  if (main.includes(0)) blurred(main, 0).forEach((v, k) => { out.c[k] = Math.round(v); });
  CHANNELS.forEach((_, c) => {
    const src = c === 0 ? lanes : ids;
    if (!src.includes(c)) return;
    const dst = c < 4 ? out.a : out.b;
    blurred(src, c).forEach((v, k) => { dst[k * 4 + (c % 4)] = Math.round(v); });
  });
  return out;
}

test('groundMasks: blurring each channel inside its box gives the whole-picture blur byte for byte, on every Farm level', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const got = groundMasks(L, row.half);
    const want = wholeMasks(L, row.half);
    for (const pic of ['a', 'b', 'c'] as const) {
      let diff = 0;
      for (let k = 0; k < want[pic].length; k++) if (got[pic][k] !== want[pic][k]) diff++;
      assert.equal(diff, 0, `level ${row.id}: picture ${pic} differs in ${diff} bytes`);
    }
  }
});
