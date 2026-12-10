import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countBelow, fadeAt, rankOf, rankProps, shareAt, SOFT, THIN, thinClass } from './thinning.ts';

const RADII = [9, 13, 19, 28, 38];

test('the share follows the steps: full at the first, the last value at the last, linear between (TOR-T12-Q84)', () => {
  assert.equal(shareAt(THIN.low.byStep, 9, RADII), 1);
  assert.equal(shareAt(THIN.low.byStep, 5, RADII), 1);
  assert.equal(shareAt(THIN.low.byStep, 38, RADII), 0);
  assert.equal(shareAt(THIN.low.byStep, 60, RADII), 0);
  assert.ok(Math.abs(shareAt(THIN.low.byStep, 16, RADII) - 0.55) < 1e-9);
});

test('ranks are fixed by where a prop stands and spread over [0, 1)', () => {
  assert.equal(rankOf(3.21, -7.5), rankOf(3.21, -7.5));
  const ranks = Array.from({ length: 2000 }, (_, i) => rankOf((i % 50) * 1.7, Math.floor(i / 50) * 2.3));
  assert.ok(ranks.every((r) => r >= 0 && r < 1));
  const low = ranks.filter((r) => r < 0.5).length / ranks.length;
  assert.ok(low > 0.45 && low < 0.55, `share below 0.5: ${low}`);
});

test('rankProps keeps a class below its base share, leaves the rest, and sorts by rank; off keeps all at rank 0', () => {
  const props = Array.from({ length: 400 }, (_, i) => ({ model: i % 2 ? 'SM_Generic_Grass_Patch_03' : 'SM_Prop_Well_01',
    x: i * 0.91, z: (i % 7) * 3.3, yaw: 0, scale: 1 }));
  const kept = rankProps(props, true);
  const grass = kept.filter((p) => p.model.includes('Grass'));
  assert.equal(kept.filter((p) => p.model.includes('Well')).length, 200);
  assert.ok(grass.every((p) => p.rank < THIN.low.base));
  assert.ok(grass.length > 70 && grass.length < 130, `grass kept: ${grass.length}`);
  for (let k = 1; k < kept.length; k++) assert.ok(kept[k].rank >= kept[k - 1].rank);
  const off = rankProps(props, false);
  assert.equal(off.length, 400);
  assert.ok(off.every((p) => p.rank === 0));
});

test('classes: tufts, bushes and wildflowers are low, the woods, the corn, the hedges and the rest none', () => {
  assert.equal(thinClass('SM_Env_Grass_Bush_01'), 'low');
  assert.equal(thinClass('SM_Env_Wildflowers_01'), 'low');
  for (const m of ['SM_Generic_Tree_03', 'SM_Generic_Tree_Patch_01', 'corn', 'hedge']) assert.equal(thinClass(m), null);
  assert.equal(thinClass('SM_Prop_Power_Pole_01'), null);
  assert.equal(thinClass('SM_Env_Flowers_Flat_01'), null);
});

test('countBelow and fadeAt: the props drawn and their size near the line', () => {
  const props = [0.1, 0.2, 0.3, 0.4].map((rank) => ({ rank }));
  assert.equal(countBelow(props, 0.25), 2);
  assert.equal(countBelow(props, 0), 0);
  assert.equal(countBelow(props, 1), 4);
  assert.equal(fadeAt(0.1, 0.4, 0.5), 1);
  assert.equal(fadeAt(0.4, 0.4, 0.5), 0);
  assert.ok(Math.abs(fadeAt(0.4 - (SOFT * 0.5) / 2, 0.4, 0.5) - 0.5) < 1e-9);
});
