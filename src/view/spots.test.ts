import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPOT, spotChannel, spotMask } from './spots.ts';

test('a spot is painted in its kind channel, full at the foot, nothing past its radius (TOR-T12-Q85)', () => {
  // 20 m world, 20 px: a pixel a metre. A bush (channel 1) of footprint 2 m at scale 1 at the centre.
  const m = spotMask([{ model: 'SM_Env_Grass_Bush_01', x: 0.5, z: 0.5, scale: 1 }], 10, 20, () => 2);
  const at = (i: number, j: number, ch: number) => m[(j * 20 + i) * 4 + ch];
  assert.equal(at(10, 10, 1), 255);
  assert.equal(at(10, 10, 0), 0);
  assert.equal(at(10, 10, 2), 0);
  const r = 2 * SPOT.size;
  assert.equal(at(10 + Math.ceil(r), 10, 1), 0);
  assert.ok(at(11, 10, 1) > 0 && at(11, 10, 1) < 255);
});

test('rocks and trees leave no spot; overlapping spots keep the greater value', () => {
  assert.equal(spotChannel('SM_Env_Rock_01'), -1);
  assert.equal(spotChannel('SM_Generic_Tree_03'), -1);
  const none = spotMask([{ model: 'SM_Env_Rock_01', x: 0, z: 0, scale: 1 }], 10, 20, () => 2);
  assert.ok(none.every((v) => v === 0));
  const two = spotMask([{ model: 'SM_Generic_Grass_Patch_03', x: 0.5, z: 0.5, scale: 1 },
    { model: 'SM_Generic_Grass_Patch_02', x: 1.5, z: 0.5, scale: 1 }], 10, 20, () => 2);
  assert.equal(two[(10 * 20 + 10) * 4], 255);
  assert.equal(two[(10 * 20 + 11) * 4], 255);
});
