// What a saved text becomes (src/meta/save.ts). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { buyUpgrade, paceIncomes } from './economy.ts';
import { newProgress, readProgress, winLevel } from './save.ts';

test('a win paid in and an upgrade bought come back from the saved text (TOR-T25, Done when 2)', () => {
  const p = newProgress();
  assert.deepEqual(winLevel(p, 1, 10, 20), { base: 50, seconds: 10, spare: 20, total: 70 });
  assert.deepEqual(winLevel(p, 2, 15.2, 20), { base: 70, seconds: 16, spare: 32, total: 102 }, 'the seconds as the card shows them, rounded up');
  assert.equal(p.unlocked, 3);
  assert.equal(p.credits, 70 + 102);
  assert.equal(winLevel(p, 1, 30, 20).total, 110, 'a level won again pays again');
  assert.equal(p.unlocked, 3, 'and opens nothing new');
  p.credits -= 110;
  assert.equal(buyUpgrade(p, 'speed'), 120);
  p.metUpgrades = true;
  assert.deepEqual(readProgress(JSON.stringify(p)), { unlocked: 3, credits: 52, upgrades: { startSize: 0, speed: 1, time: 0 }, metUpgrades: true, packs: [], cards: [], newCards: [], stars: [] });
});

test('a save from before the upgrades gets what its won levels would have paid, once, on top of its credits', () => {
  const two = paceIncomes()[0] + paceIncomes()[1];
  const p = readProgress('{"unlocked":3,"credits":60}')!;
  assert.equal(p.credits, 60 + two);
  assert.deepEqual(p.upgrades, { startSize: 0, speed: 0, time: 0 });
  assert.equal(readProgress(JSON.stringify(p))!.credits, 60 + two, 'saved again, it is not paid twice');
  assert.equal(readProgress('{"unlocked":1,"credits":0}')!.credits, 0, 'no level won, nothing paid');
});

test('a broken or odd text never breaks the page', () => {
  for (const bad of [null, '', '{', 'null', '7']) assert.equal(readProgress(bad), null, `${bad}`);
  const p = readProgress('{"unlocked":"x","credits":-5,"upgrades":{"speed":9,"time":"2","startSize":-1}}')!;
  assert.deepEqual(p, { unlocked: 1, credits: 0, upgrades: { startSize: 0, speed: 5, time: 2 }, metUpgrades: false, packs: [], cards: [], newCards: [], stars: [] });
});
