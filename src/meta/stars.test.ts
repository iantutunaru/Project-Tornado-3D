// The stars' rules (TOR-Q27; TOR-T30-Q4, Q5, Q7). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { MAX_UPGRADES, TUNING } from '../sim/tuning.ts';
import { expectedUpgrades } from './economy.ts';
import { readProgress } from './save.ts';
import { STAR_TIMES } from './starTimes.ts';
import { fittedClock, levelMarks, marksOn, starsFor, starTimesFrom, totalStars, recordStars, upgradeTip } from './stars.ts';

// Level 4 at the prototype's fit (TOR-T30 run log): screen clock 21 s, the middle bot's median 14.4 s and 90% time 16.0 s.
const level4 = starTimesFrom(21, 16.0);

test('the 3-star time is the middle bot\'s 90% time rounded up, the 2-star time halfway to the clock, rounded down', () => {
  assert.deepEqual(level4, { three: 16, two: 18 });
  assert.deepEqual(starTimesFrom(32, 26.1), { three: 27, two: 29 });
});

test('a win at the middle bot\'s median gives 3 stars, a win in the last second 1 (TOR-T30 Done when 3)', () => {
  assert.equal(starsFor(level4, 14.4, false), 3);
  assert.equal(starsFor(level4, 16, false), 3);
  assert.equal(starsFor(level4, 16.01, false), 2);
  assert.equal(starsFor(level4, 18, false), 2);
  assert.equal(starsFor(level4, 20.5, false), 1);
});

test('a win after the "+15 s" ad is 1 star, however fast (TOR-T30-Q4)', () => {
  assert.equal(starsFor(level4, 10, true), 1);
});

test('the best per level is kept, and the total adds them', () => {
  const p = { stars: [] as number[] };
  recordStars(p, 2, 2);
  recordStars(p, 2, 1);
  recordStars(p, 1, 3);
  assert.deepEqual(p.stars, [3, 2]);
  assert.equal(totalStars(p), 5);
  recordStars(p, 2, 3);
  assert.equal(totalStars(p), 6);
});

test('a save from before the stars counts 1 for each level won (TOR-T30-Q7); a save with stars keeps them', () => {
  const old = readProgress(JSON.stringify({ unlocked: 4, credits: 10, upgrades: { startSize: 0, speed: 0, time: 0 }, metUpgrades: true }));
  assert.deepEqual(old?.stars, [1, 1, 1]);
  const kept = readProgress(JSON.stringify({ unlocked: 4, credits: 10, upgrades: { startSize: 0, speed: 0, time: 0 }, stars: [3, 9, 'x', 2] }));
  assert.deepEqual(kept?.stars, [3, 3, 0, 2]);
  const long = readProgress(JSON.stringify({ unlocked: 2, credits: 0, upgrades: { startSize: 0, speed: 0, time: 0 }, stars: [3, 3, 3, 3] }));
  assert.deepEqual(long?.stars, [3, 3], 'no stars past the levels open');
});

test('the game\'s table: every level has its times, 3 before 2 before the clock it shows with the expected upgrades, and a win in its last second is 1 star', () => {
  assert.equal(STAR_TIMES.length, LEVELS.length);
  LEVELS.forEach((row, i) => {
    const clock = row.clock + TUNING.upgrade.time * expectedUpgrades(row.id).time;
    const t = STAR_TIMES[i];
    assert.ok(t.three < t.two && t.two < clock, `level ${row.id}: ${t.three} and ${t.two} s against ${clock} s`);
    assert.equal(starsFor(t, clock - 0.5, false), 1, `level ${row.id}'s last second`);
    assert.equal(starsFor(t, t.three, false), 3, `level ${row.id} at its 3-star time`);
  });
});

// TOR-T37: the marks inside every player's clock.
test('every level, at every count of time upgrades: the marks fall inside the clock, a win in its last second is 1 star (TOR-T37 Done when)', () => {
  LEVELS.forEach((row) => {
    for (let t = 0; t <= MAX_UPGRADES.time; t++) {
      const clock = row.clock + TUNING.upgrade.time * t;
      const m = levelMarks(row.id, row.clock, clock)!;
      assert.ok(m.three < m.two && m.two < clock, `level ${row.id}, ${t} time upgrades: ${m.three} and ${m.two} s against ${clock} s`);
      assert.equal(starsFor(m, clock - 0.5, false), 1, `level ${row.id}, ${t} time upgrades: the last second`);
      assert.equal(starsFor(m, m.three, false), 3, `level ${row.id}, ${t} time upgrades: at its 3-star mark`);
    }
  });
});

test('on the clock the table was fitted on, or a longer one, the marks are the table\'s (TOR-T37-Q5)', () => {
  LEVELS.forEach((row, i) => {
    const fitted = fittedClock(row.id, row.clock);
    assert.equal(STAR_TIMES[i].two, Math.floor((STAR_TIMES[i].three + fitted) / 2), `level ${row.id}: the table was fitted on ${fitted} s`);
    assert.deepEqual(levelMarks(row.id, row.clock, fitted), STAR_TIMES[i]);
    assert.deepEqual(levelMarks(row.id, row.clock, fitted + 4), STAR_TIMES[i]);
  });
});

test('on a shorter clock each mark keeps its share of the clock: level 20 with no time upgrades (TOR-T37-Q5)', () => {
  const m = marksOn({ three: 29, two: 31 }, 34, 24);
  assert.ok(Math.abs(m.three - (29 * 24) / 34) < 1e-9 && Math.abs(m.two - (31 * 24) / 34) < 1e-9, `${m.three} / ${m.two}`);
  assert.equal(starsFor(m, 20, false), 3);
  assert.equal(starsFor(m, 21, false), 2);
  assert.equal(starsFor(m, 23, false), 1);
});

test('the win card names Extra time while the player owns fewer time upgrades than the level expects (TOR-T37-Q6)', () => {
  const level20 = expectedUpgrades(20).time; // 5
  assert.equal(upgradeTip({ startSize: 0, speed: 0, time: level20 }, 20), 'Speed and Start size get you there faster.');
  assert.equal(upgradeTip({ startSize: 0, speed: 0, time: 0 }, 20), 'Speed, Start size and Extra time get you there.');
  assert.equal(upgradeTip({ startSize: 5, speed: 5, time: 0 }, 20), 'Extra time gets you there.');
  assert.equal(upgradeTip({ startSize: 5, speed: 5, time: level20 }, 20), '');
  assert.equal(upgradeTip({ startSize: 0, speed: 0, time: 0 }, 3), 'Speed and Start size get you there faster.', 'level 3 expects no time upgrade');
});
