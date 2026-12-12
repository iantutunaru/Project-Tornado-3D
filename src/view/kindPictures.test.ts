import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { frameOf, shotFor, srgbByte, straightTable, toCanvasBytes } from './kindPictures.ts';

test('the frame is the smallest square round the points, centred on them', () => {
  assert.deepEqual(frameOf([[0, 0], [4, 1]]), { x: 2, y: 0.5, half: 2 });
  assert.deepEqual(frameOf([[-1, -3], [1, 3]]), { x: 0, y: 0, half: 3 });
  assert.throws(() => frameOf([]), /at least one point/);
});

test('people show from the waist up, buildings whole', () => {
  assert.equal(shotFor('farmer').top, 0.5);
  assert.equal(shotFor('barn').top, 1);
  assert.equal(shotFor('barn').model, 0); // every shot names its model
});

test('linear light becomes sRGB bytes', () => {
  assert.equal(srgbByte(0), 0);
  assert.equal(srgbByte(1), 255);
  assert.equal(srgbByte(0.5), 188); // a straight copy would give 128
});

/** The sums the pictures made for each pixel before the table (TOR-T32-Q14): the bytes the table must give. */
function slowBytes(raw: Uint8Array, n: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const s = ((n - 1 - y) * n + x) * 4;
      const d = (y * n + x) * 4;
      const a = raw[s + 3];
      for (let c = 0; c < 3; c++) out[d + c] = a ? srgbByte(Math.min(1, raw[s + c] / a)) : 0;
      out[d + 3] = a;
    }
  }
  return out;
}

test('the table gives the same byte as the sums, for every value and alpha', () => {
  const t = straightTable();
  for (let a = 0; a < 256; a++) {
    for (let v = 0; v < 256; v++) {
      const want = a ? srgbByte(Math.min(1, v / a)) : 0;
      if (t[a << 8 | v] !== want) assert.fail(`alpha ${a}, value ${v}: ${t[a << 8 | v]}, want ${want}`);
    }
  }
});

test("a target's pixels become the same canvas bytes as before, rows turned top down", () => {
  // 256 by 256 pixels: every pair of alpha and value once in each channel, the channels shifted so they differ.
  const n = 256;
  const raw = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    raw[i * 4] = i & 255;
    raw[i * 4 + 1] = (i + 85) & 255;
    raw[i * 4 + 2] = (i + 170) & 255;
    raw[i * 4 + 3] = i >> 8;
  }
  const out = new Uint8ClampedArray(n * n * 4);
  toCanvasBytes(raw, n, out);
  const want = slowBytes(raw, n);
  const i = out.findIndex((b, k) => b !== want[k]);
  assert.equal(i, -1, `byte ${i} (pixel ${i >> 2}, channel ${i & 3}): ${out[i]}, want ${want[i]}`);
  // The bottom row of the target, alpha 255, is the canvas's top row.
  assert.equal(out[3], 255);
});

// The bundle's list is git-ignored with the bundle (AGENTS.md, Safety): without it there is nothing to check.
const LIST = new URL('../../art/synty-converted/farm_kinds.json', import.meta.url);
test('the farmer is the bearded man, not the boy', { skip: !existsSync(LIST) && 'no farm_kinds.json: npm run kinds' }, () => {
  const { models } = JSON.parse(readFileSync(LIST, 'utf8')) as { models: { model: string; kind?: string }[] };
  const farmers = models.filter((m) => m.kind === 'farmer').map((m) => m.model).sort((a, b) => a.localeCompare(b));
  assert.equal(farmers[shotFor('farmer').model], 'SK_Chr_Farmer_Male_Old_01');
});
