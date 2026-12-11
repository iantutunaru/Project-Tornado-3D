// The star table from the fit (TOR-T30-Q4, Q5). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { starTable } from './star_table.ts';

const fit = (level: number, screenClock: number, p90: number) => ({ level, screenClock, mid: { p90 } });

test('each level in order, its times from the middle bot\'s 90% time and the clock', () => {
  assert.deepEqual(starTable([fit(2, 25, 11.6), fit(1, 15, 6.6)]), [{ three: 7, two: 11 }, { three: 12, two: 18 }]);
});

test('a missing or doubled level, or times with no room before the clock, make no table', () => {
  assert.throws(() => starTable([fit(1, 15, 6.6), fit(3, 25, 13)]), /level 2/);
  assert.throws(() => starTable([fit(1, 15, 6.6), fit(1, 15, 6.6)]), /level 2/);
  assert.throws(() => starTable([fit(1, 15, 14.2)]), /level 1/);
});
