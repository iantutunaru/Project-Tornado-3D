// The meta layer's arithmetic (rules.md section 6; TOR-T04-Q12, Q13). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildUpgrades, expectedUpgrades, planPurchases, winCredits } from './economy.ts';

test('a win pays 50, plus 20 a level past the first, plus 2 a whole leftover second; the ad doubles it', () => {
  assert.equal(winCredits(1, 0), 50);
  assert.equal(winCredits(1, 10.9), 70);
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

test('until the shop exists a build plays with the expected upgrades; ?ups=none with none (TOR-T10-Q1)', () => {
  const want = expectedUpgrades(6);
  assert.ok(want.startSize + want.speed + want.time > 0, 'level 6 expects some upgrades');
  assert.deepEqual(buildUpgrades(6, false), want);
  assert.deepEqual(buildUpgrades(6, true), { startSize: 0, speed: 0, time: 0 });
});
