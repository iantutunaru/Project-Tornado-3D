// The meta layer's arithmetic (rules.md section 6; TOR-T04-Q12, Q13). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { buyUpgrade, canBuy, expectedUpgrades, linkUpgrades, PACE_LEFT, planPurchases, racePrizes, winCredits, winPay } from './economy.ts';

test('a win pays 50, plus 20 a level past the first, plus 2 a leftover second as the clock shows it; the ad doubles it', () => {
  assert.equal(winCredits(1, 0), 50);
  assert.equal(winCredits(1, 10.9), 72, 'the clock and the card show 11 s (TOR-T25-Q4)');
  assert.deepEqual(winPay(5, 11.2), { base: 130, seconds: 12, spare: 24, total: 154 });
  assert.equal(winCredits(18, 5), 50 + 20 * 17 + 10);
  assert.equal(winCredits(3, 4, true), 2 * (50 + 40 + 8));
});

test('the pacing player buys the cheapest next level while it can pay, ties in start, speed, time order', () => {
  const prices = [100, 150, 200, 250, 300];
  const { owned, boughtAfter } = planPurchases([90, 120, 400], prices);
  assert.deepEqual(owned[0], { startSize: 0, speed: 0, time: 0 });
  assert.deepEqual(owned[1], { startSize: 0, speed: 0, time: 0 }, '90 buys nothing');
  assert.deepEqual(owned[2], { startSize: 1, speed: 1, time: 0 }, '210 buys start size 1, then speed 1 (100 each), 10 left');
  assert.deepEqual(boughtAfter, [2, 2, 3, 3, 3], 'then 410: time 1 (100), start size 2, speed 2 (150 each), 10 left');
});

test('no upgrades are expected on level 1', () => {
  assert.deepEqual(expectedUpgrades(1), { startSize: 0, speed: 0, time: 0 });
});

test('a link sets the upgrades for a round or a check; a plain one sets none (the player\'s own play)', () => {
  const want = expectedUpgrades(6);
  assert.ok(want.startSize + want.speed + want.time > 0, 'level 6 expects some upgrades');
  assert.deepEqual(linkUpgrades('plan', 6), want);
  assert.deepEqual(linkUpgrades('none', 6), { startSize: 0, speed: 0, time: 0 });
  assert.deepEqual(linkUpgrades('2/0/5', 6), { startSize: 2, speed: 0, time: 5 });
  for (const plain of [null, '', '6/0/0', '1/1']) assert.equal(linkUpgrades(plain, 6), null, `${plain}`);
});

test('an upgrade costs its price and steps up by one; out of reach or at the top nothing changes (TOR-T25-Q6)', () => {
  const w = { credits: 300, upgrades: { startSize: 0, speed: 1, time: 5 } };
  assert.equal(buyUpgrade(w, 'startSize'), 120);
  assert.deepEqual(w, { credits: 180, upgrades: { startSize: 1, speed: 1, time: 5 } });
  assert.equal(buyUpgrade(w, 'time'), null, 'at the top');
  assert.equal(buyUpgrade(w, 'speed'), 170);
  assert.equal(buyUpgrade(w, 'speed'), null, '10 left, 240 asked');
  assert.deepEqual(w, { credits: 10, upgrades: { startSize: 1, speed: 2, time: 5 } });
});

test('the mark: some upgrade can be paid for now', () => {
  const none = { startSize: 0, speed: 0, time: 0 };
  assert.equal(canBuy({ credits: 119, upgrades: none }), false);
  assert.equal(canBuy({ credits: 120, upgrades: none }), true);
  assert.equal(canBuy({ credits: 120, upgrades: { startSize: 1, speed: 1, time: 0 } }, 'speed'), false);
  assert.equal(canBuy({ credits: 9999, upgrades: { startSize: 5, speed: 5, time: 5 } }), false, 'all bought');
});

test('the race pays 1st the cheapest next upgrade price, 2nd half, 3rd a quarter, rounded to 10 (TOR-T05-Q7)', () => {
  const prices = [120, 170, 240, 350, 490];
  assert.deepEqual(racePrizes({ startSize: 0, speed: 0, time: 0 }, prices), [120, 60, 30]);
  assert.deepEqual(racePrizes({ startSize: 2, speed: 1, time: 3 }, prices), [170, 90, 40], 'speed 2 at 170 is the cheapest; 85 and 42.5 round to 90 and 40');
  assert.deepEqual(racePrizes({ startSize: 5, speed: 5, time: 4 }, prices), [490, 250, 120], 'only time 5 is left');
  assert.deepEqual(racePrizes({ startSize: 5, speed: 5, time: 5 }, prices), [490, 250, 120], 'all bought: the top price');
});

test('a bonus after a level joins the level income before buying (the race prize, TOR-T05-Q7)', () => {
  const prices = [100, 150, 200, 250, 300];
  const seen: string[] = [];
  const { owned } = planPurchases([90, 0, 0], prices, (level, own) => { seen.push(`${level}:${own.startSize}`); return level === 1 ? 10 : 0; });
  assert.deepEqual(owned[1], { startSize: 1, speed: 0, time: 0 }, '90 and a bonus of 10 buy start size 1 after level 1');
  assert.deepEqual(seen, ['1:0', '2:1', '3:1'], 'the bonus is asked after each level with the upgrades owned then');
});

test('the pace names every level of the table (a level past its end would get the last one\'s upgrades unnoticed)', () => {
  assert.equal(PACE_LEFT.length, LEVELS.length);
  assert.notEqual(PACE_LEFT.slice(0, 10).length, LEVELS.length, 'a pace for ten levels is found');
});
