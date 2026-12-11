// The shop's packs and the album's cards (TOR-T25-Q10, Q11), and what a save keeps of them. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS } from '../sim/kinds.ts';
import { CARDS, cardOf, takeCard } from './album.ts';
import { newProgress, readProgress } from './save.ts';
import { PACKS, takePack } from './shop.ts';

test('a pack pays its credits once a saved game; a second time, or an unknown one, pays nothing', () => {
  const p = newProgress();
  assert.equal(takePack(p, 'medium'), 600);
  assert.equal(p.credits, 600);
  assert.equal(takePack(p, 'medium'), null);
  assert.equal(takePack(p, 'huge'), null);
  const back = readProgress(JSON.stringify(p))!;
  assert.equal(takePack(back, 'medium'), null, 'and not after a reload');
  assert.equal(back.credits, 600);
  assert.equal(takePack(back, 'small'), 200);
  assert.deepEqual(PACKS.map((k) => k.credits), [200, 600, 1500]);
});

test('the album has 16 cards with 16 names: a kind each, the farmer as three people', () => {
  assert.equal(CARDS.length, 16);
  assert.equal(new Set(CARDS.map((c) => c.id)).size, 16);
  assert.equal(new Set(CARDS.map((c) => c.name)).size, 16);
  for (const c of CARDS) assert.notEqual(c.name, c.kind, `${c.kind} has a name of its own`);
  assert.deepEqual(new Set(CARDS.map((c) => c.kind)), new Set(KINDS.map((k) => k.id)));
  assert.equal(CARDS.filter((c) => c.person).length, 3);
});

test('a lifted farmer is the person its number draws; another kind has one card whatever its number', () => {
  const farmer = KINDS.findIndex((k) => k.id === 'farmer');
  const barn = KINDS.findIndex((k) => k.id === 'barn');
  assert.deepEqual([3, 4, 5].map((i) => cardOf(farmer, i).name), ['Farm boy', 'Farmer', 'Old farmer']);
  assert.deepEqual([3, 4].map((i) => cardOf(barn, i).name), ['Barn', 'Barn']);
});

test('a card comes once, is new until the album shows it, and is saved; odd saved lists read as none', () => {
  const p = newProgress();
  assert.equal(takeCard(p, 'barn'), true);
  assert.equal(takeCard(p, 'barn'), false);
  p.newCards = [];
  assert.equal(takeCard(p, 'barn'), false, 'seen, and still held');
  takeCard(p, 'fence');
  const back = readProgress(JSON.stringify(p))!;
  assert.deepEqual(new Set(back.cards), new Set(['barn', 'fence']));
  assert.deepEqual(back.newCards, ['fence']);
  const odd = readProgress('{"unlocked":2,"credits":5,"upgrades":{},"cards":["barn","barn","ufo",3],"newCards":["silo"],"packs":"small"}')!;
  assert.deepEqual([odd.cards, odd.newCards, odd.packs], [['barn'], [], []]);
});
