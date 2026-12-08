// The race's win-chance table from a bite batch (tools/race_rates.ts; TOR-T05 chat 3). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ratesFromCells, tableSource, type Cell } from './race_rates.ts';

const cell = (level: number, skill: string, wins: number, upgrades = 'expected', runs = 200): Cell => ({ level, skill, upgrades, wins, runs });

test('the table takes the expected-upgrade cells per skill and level, in level order', () => {
  const cells = [cell(2, 'low', 93), cell(1, 'low', 200), cell(1, 'low', 10, 'none'), cell(1, 'mid', 200), cell(2, 'mid', 190), cell(2, 'mid', 5, 'none')];
  assert.deepEqual(ratesFromCells(cells, ['low', 'mid']), { low: [1, 0.465], mid: [1, 0.95] });
});

test('a missing level or a missing skill makes no table', () => {
  assert.throws(() => ratesFromCells([cell(1, 'low', 200), cell(3, 'low', 100)], ['low']), /miss level 2/);
  assert.throws(() => ratesFromCells([cell(1, 'low', 200)], ['low', 'mid']), /no mid cell for level 1/);
  assert.throws(() => ratesFromCells([cell(1, 'low', 200, 'none')], ['low']), /no expected-upgrade cells/);
});

test('the data file holds both rows', () => {
  const src = tableSource([1, 0.79], [1, 1], 'x.json');
  assert.match(src, /low: \[1, 0\.79\],/);
  assert.match(src, /mid: \[1, 1\],/);
});
