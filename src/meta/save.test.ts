// What a saved text becomes (src/meta/save.ts). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { buyUpgrade, paceIncomes } from './economy.ts';
import { countsInRace, newProgress, readProgress, winLevel } from './save.ts';

test('a win paid in and an upgrade bought come back from the saved text (TOR-T25, Done when 2)', () => {
  const p = newProgress();
  assert.deepEqual(winLevel(p, 1, 10, 20), { base: 50, seconds: 10, spare: 20, total: 70, best: 0, paid: 70 });
  assert.deepEqual(winLevel(p, 2, 15.2, 20), { base: 70, seconds: 16, spare: 32, total: 102, best: 0, paid: 102 }, 'the seconds as the card shows them, rounded up');
  assert.equal(p.unlocked, 3);
  assert.equal(p.credits, 70 + 102);
  assert.equal(winLevel(p, 1, 30, 20).paid, 40, 'a level won again pays what it beats its best by (TOR-T34-Q2)');
  assert.equal(p.unlocked, 3, 'and opens nothing new');
  p.credits -= 40;
  assert.equal(buyUpgrade(p, 'speed'), 120);
  p.metUpgrades = true;
  assert.deepEqual(readProgress(JSON.stringify(p)), { unlocked: 3, credits: 52, upgrades: { startSize: 0, speed: 1, time: 0 }, metUpgrades: true, packs: [], cards: [], newCards: [], stars: [],
    bestPay: [110, 102], warnRace: true, saucer: 'teal', hat: 'none', seenLooks: [] });
});

test('the looks worn and seen come back; a locked or unknown one reads as the free look (TOR-T27)', () => {
  const p = newProgress();
  p.unlocked = 6;
  p.stars = [3, 3, 3, 3]; // 12: the straw hat and the pink saucer open
  Object.assign(p, { saucer: 'S1-pink', hat: 'straw', seenLooks: ['straw'] });
  const back = readProgress(JSON.stringify(p))!;
  assert.deepEqual([back.saucer, back.hat, back.seenLooks], ['S1-pink', 'straw', ['straw']]);
  p.stars = [3, 3, 3, 2]; // 11: the pink saucer is one star away
  assert.equal(readProgress(JSON.stringify(p))!.saucer, 'teal', 'a look worn one star short of its count');
  assert.equal(readProgress(JSON.stringify({ ...p, hat: 'tophat' }))!.hat, 'none', 'a hat the game no longer has');
  assert.deepEqual(readProgress(JSON.stringify({ ...p, seenLooks: ['crown', 'x', 7] }))!.seenLooks, ['crown'], 'only the ladder\'s ids');
  const old = readProgress('{"unlocked":2,"credits":0,"upgrades":{}}')!;
  assert.deepEqual([old.saucer, old.hat, old.seenLooks], ['teal', 'none', []], 'a save from before the looks');
});

test('a replay pays only what its pay beats the level\'s best by; the best is kept (TOR-T34-Q2, Done when 3)', () => {
  const p = newProgress();
  assert.equal(winLevel(p, 2, 17, 20).paid, 104, 'a first win pays its whole pay');
  assert.equal(p.credits, 104);
  const up = winLevel(p, 2, 23, 20);
  assert.deepEqual([up.total, up.best, up.paid], [116, 104, 12], 'a better replay pays the difference');
  assert.equal(p.credits, 116);
  const down = winLevel(p, 2, 14, 20);
  assert.deepEqual([down.total, down.best, down.paid], [98, 116, 0], 'a slower replay pays nothing');
  assert.equal(p.credits, 116, 'the credits stand');
  assert.deepEqual(p.bestPay, [0, 116], 'the best kept, level 1 not won');
  assert.equal(winLevel(p, 2, 0, 20).paid, 0, 'a win after the ad\'s 15 s, its base alone, pays nothing over the best');
  assert.deepEqual(p.bestPay, [0, 116]);
});

test('the best pay as saved: an old save gets the plan\'s pay for each level with stars; odd values read as 0 (TOR-T34-Q2)', () => {
  assert.deepEqual(readProgress('{"unlocked":3,"credits":0,"upgrades":{},"stars":[3,1]}')!.bestPay, paceIncomes().slice(0, 2));
  assert.deepEqual(readProgress('{"unlocked":4,"credits":0,"upgrades":{},"stars":[2,0,1]}')!.bestPay, [paceIncomes()[0], 0, paceIncomes()[2]], 'a level with no stars has no best');
  assert.deepEqual(readProgress('{"unlocked":3,"credits":0,"upgrades":{},"bestPay":[90,"x",-4,7]}')!.bestPay, [90, 0, 0], 'whole numbers from 0, no longer than the levels open');
  assert.equal(readProgress('{"unlocked":2,"credits":0,"upgrades":{}}')!.warnRace, true, 'the race\'s warning is on until ticked off');
  assert.equal(readProgress('{"unlocked":2,"credits":0,"upgrades":{},"warnRace":false}')!.warnRace, false);
});

test('a replay moves no race; the newest open level does, and level 20 again once all are won (TOR-T34-Q1)', () => {
  const p = newProgress();
  assert.equal(countsInRace(p, 1), true, 'level 1, the newest open one');
  winLevel(p, 1, 5, 20);
  p.stars = [2];
  assert.equal(countsInRace(p, 2), true, 'the newest open one');
  assert.equal(countsInRace(p, 1), false, 'a won level below it is a replay');
  assert.equal(countsInRace(p, 5), true, 'a level a link opens, never won, counts (the checks need it)');
  const all = { ...newProgress(), unlocked: 20, stars: Array.from({ length: 20 }, () => 1) };
  assert.equal(countsInRace(all, 20), true, 'level 20 with all won');
  assert.equal(countsInRace(all, 19), false);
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
  assert.deepEqual(p, { unlocked: 1, credits: 0, upgrades: { startSize: 0, speed: 5, time: 2 }, metUpgrades: false, packs: [], cards: [], newCards: [], stars: [],
    bestPay: [], warnRace: true, saucer: 'teal', hat: 'none', seenLooks: [] });
});
