// `&hide=` (layers.ts, TOR-T32). Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readHide } from './layers.ts';

test('no hide leaves every part in', () => {
  assert.equal(readHide(null).size, 0);
  assert.equal(readHide('').size, 0);
});

test('hide names parts, comma separated; unknown names are ignored', () => {
  assert.deepEqual([...readHide('ground')], ['ground']);
  assert.deepEqual([...readHide('scenery,moving,nope,saucer')], ['scenery', 'moving', 'saucer']);
  assert.equal(readHide('Ground').size, 0);
});
