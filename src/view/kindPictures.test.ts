import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { frameOf, shotFor, srgbByte } from './kindPictures.ts';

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

// The bundle's list is git-ignored with the bundle (AGENTS.md, Safety): without it there is nothing to check.
const LIST = new URL('../../art/synty-converted/farm_kinds.json', import.meta.url);
test('the farmer is the bearded man, not the boy', { skip: !existsSync(LIST) && 'no farm_kinds.json: npm run kinds' }, () => {
  const { models } = JSON.parse(readFileSync(LIST, 'utf8')) as { models: { model: string; kind?: string }[] };
  const farmers = models.filter((m) => m.kind === 'farmer').map((m) => m.model).sort((a, b) => a.localeCompare(b));
  assert.equal(farmers[shotFor('farmer').model], 'SK_Chr_Farmer_Male_Old_01');
});
