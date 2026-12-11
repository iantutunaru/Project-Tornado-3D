// The fields' furrows (fields.ts, TOR-T12-Q63, TOR-T21-Q5): the rows run back from the road through the crops and on to
// the field's back, every crop stands on a ridge, a trough lies midway between rows, and the furrows stay inside the
// field.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kindIndex } from '../sim/kinds.ts';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type PatchRect } from '../sim/place.ts';
import { FURROW } from './groundPaint.ts';
import { fieldRows, FURROW_SPAN, furrowMask, isFieldRect, ROW_SIDE, ROW_STEP } from './fields.ts';

const HALF = 20;
const SIZE = 280; // 7 px a metre, as the game's masks
const px = (x: number, z: number) => Math.round(((z + HALF) * SIZE) / (2 * HALF) - 0.5) * SIZE
  + Math.round(((x + HALF) * SIZE) / (2 * HALF) - 0.5);
/** The mask in the shader's units (0 on a row, 1 midway), at a point. */
const u = (mask: Uint8Array, x: number, z: number) => (mask[px(x, z)] / 255) * FURROW_SPAN;

/** A strip 10 m wide and 16 deep below a road, with four columns of crops near its front (gaps 1.5 m), the sim's jitter
 * on each crop, and corn behind them. */
function strip(): { p: PatchRect; crops: { x: number; z: number }[]; cols: number[] } {
  const p: PatchRect = { type: 'field', x0: -5, z0: 0, x1: 5, z1: 16, fx: 0, fz: -1, fill: { kind: 'corn', x0: -5, x1: 5, z0: 6, z1: 16 } };
  const cols = [-2.5, -1, 0.5, 2];
  const crops: { x: number; z: number }[] = [];
  for (const x of cols) for (let k = 0; k < 3; k++) crops.push({ x: x + (k - 1) * 0.12, z: 1 + k * 1.4 });
  return { p, crops, cols };
}

test('fieldRows: a row through each column of crops, on to the sides at the same spacing; without crops a spacing of its own', () => {
  const { p, crops, cols } = strip();
  const rows = fieldRows(p, crops);
  assert.deepEqual(rows.map((v) => Math.round(v * 100) / 100), [-4, ...cols, 3.5]);
  const bare = fieldRows(p, []);
  for (let k = 1; k < bare.length; k++) assert.ok(Math.abs(bare[k] - bare[k - 1] - ROW_STEP) < 1e-9);
  assert.ok(bare[0] >= p.x0 + ROW_SIDE && bare[0] - ROW_STEP < p.x0 + ROW_SIDE, 'the rows fill the strip');
  // Across a field beside the up-and-down road the rows run the other way.
  const turned = fieldRows({ ...p, fx: 1, fz: 0 }, []);
  assert.ok(turned[0] >= p.z0 + ROW_SIDE && turned[turned.length - 1] <= p.z1 - ROW_SIDE && turned.length === 11, `${turned.length} rows`);
});

/** The widest gap between two rows next to each other, metres. */
const widest = (rows: readonly number[]) => Math.max(...rows.slice(1).map((v, i) => v - rows[i]));
test('a scarecrow that took whole columns leaves no bald stripe: their rows go on behind it (TOR-T22-Q9)', () => {
  // Six columns 1.5 m apart, the middle two gone.
  const left = [-3.75, -2.25, 2.25, 3.75].flatMap((x) => [{ x, z: 1 }, { x, z: 2.4 }]);
  assert.deepEqual(fieldRows(strip().p, left), [-3.75, -2.25, -0.75, 0.75, 2.25, 3.75]);
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const all = L.objects.filter((o) => o.kind === kindIndex('crop'));
    for (const q of L.patches.filter(isFieldRect)) assert.ok(widest(fieldRows(q, all)) < 2, `level ${row.id}: the field at ${q.x0}, ${q.z0}`);
  }
});

test('furrowMask: every crop on a ridge, a trough midway between rows, the same rows at the back, none outside', () => {
  const { p, crops, cols } = strip();
  const mask = furrowMask([p], crops, HALF, SIZE);
  for (const c of crops) assert.ok(u(mask, c.x, c.z) < FURROW.ridge, `crop at ${c.x}, ${c.z}: u ${u(mask, c.x, c.z)}`);
  for (const z of [2, 14]) {
    for (const x of cols) assert.ok(u(mask, x, z) < FURROW.ridge, `the row at x ${x} runs on at z ${z}: u ${u(mask, x, z)}`);
    const v = u(mask, (cols[0] + cols[1]) / 2, z);
    assert.ok(v > FURROW.troughFull && v < FURROW.fadeFrom, `midway at z ${z}: u ${v}`);
  }
  // Outside the field: no furrow.
  assert.equal(mask[px(0, 16.4)], 255);
  assert.equal(mask[px(5.4, 3)], 255);
  // A yard with the same crops gets none, nor does a field under wheat.
  for (const q of [{ ...p, type: 'yard' as const }, { ...p, fill: { ...p.fill!, kind: 'wheat' as const } }]) {
    assert.ok(furrowMask([q], crops, HALF, SIZE).every((v) => v === 255));
  }
});
