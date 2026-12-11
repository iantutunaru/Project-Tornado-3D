// The words on the Upgrades screen's rows (src/ui/upgrades.ts). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { givesText } from './gives.ts';

test('a row says what the upgrade gives now and next (TOR-T25-Q6)', () => {
  assert.equal(givesText('speed', 0), 'Next +6%');
  assert.equal(givesText('speed', 1), '+6%, next +12%');
  assert.equal(givesText('startSize', 4), '+80%, next +100%');
  assert.equal(givesText('time', 5), '+10 s', 'at the top nothing is next');
});
