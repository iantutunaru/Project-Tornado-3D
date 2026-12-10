// The fields' furrows (fields.ts, TOR-T12-Q63): every crop stands on a ridge, a trough lies midway between rows and
// beside the outer ones, and the furrows stay inside the field.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PatchRect } from '../sim/place.ts';
import { FURROW } from './groundPaint.ts';
import { FURROW_SPAN, furrowMask } from './fields.ts';

const HALF = 20;
const SIZE = 280; // 7 px a metre, as the game's masks
const px = (x: number, z: number) => Math.round(((z + HALF) * SIZE) / (2 * HALF) - 0.5) * SIZE
  + Math.round(((x + HALF) * SIZE) / (2 * HALF) - 0.5);
/** The mask in the shader's units (0 on a row, 1 midway), at a point. */
const u = (mask: Uint8Array, x: number, z: number) => (mask[px(x, z)] / 255) * FURROW_SPAN;

/** A field 12 by 7 m with three uneven rows along x (gaps 1.4 and 2.0 m), the sim's jitter on each crop. */
function field(): { p: PatchRect; crops: { x: number; z: number }[]; rowsZ: number[] } {
  const p: PatchRect = { type: 'field', x0: -6, z0: -3.5, x1: 6, z1: 3.5, fx: 0, fz: 1 };
  const rowsZ = [-1.6, -0.2, 1.8];
  const crops: { x: number; z: number }[] = [];
  for (const z of rowsZ) for (let k = 0; k < 6; k++) crops.push({ x: -4.2 + k * 1.7, z: z + ((k % 3) - 1) * 0.1 });
  return { p, crops, rowsZ };
}

test('furrowMask: every crop on a ridge, a trough midway between rows and beside the outer rows, none outside', () => {
  const { p, crops, rowsZ } = field();
  const mask = furrowMask([p], crops, HALF, SIZE);
  for (const c of crops) assert.ok(u(mask, c.x, c.z) < FURROW.ridge, `crop at ${c.x}, ${c.z}: u ${u(mask, c.x, c.z)}`);
  // Midway between rows, whatever the gap.
  for (const mid of [(rowsZ[0] + rowsZ[1]) / 2, (rowsZ[1] + rowsZ[2]) / 2]) {
    const v = u(mask, 0, mid);
    assert.ok(v > FURROW.troughFull && v < FURROW.fadeFrom, `midway at z ${mid}: u ${v}`);
  }
  // Beside the outer rows, half the inside gap out: a trough, then plain soil further out.
  const outer = u(mask, 0, rowsZ[0] - 0.7);
  assert.ok(outer > FURROW.troughFull && outer < FURROW.fadeFrom, `beside the first row: u ${outer}`);
  assert.ok(u(mask, 0, rowsZ[2] + 1.6) >= FURROW.fadeTo, 'past the last row the soil is plain');
  // Outside the field, and past the rows' ends along them: no furrow.
  assert.equal(mask[px(0, 3.9)], 255);
  assert.equal(mask[px(5.9, -1.6)], 255);
  // A yard with the same crops gets none.
  const yard = furrowMask([{ ...p, type: 'yard' }], crops, HALF, SIZE);
  assert.ok(yard.every((v) => v === 255));
});
