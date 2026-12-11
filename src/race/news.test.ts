// The fail card's race line (news.ts, TOR-T03-Q11). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { climbFrom, failNews, leaders } from './news.ts';
import { openRace, type RaceState } from './race.ts';

/** A race after a lost level: the rivals' wins now, and who stepped in its turn. */
const after = (player: number, rivals: number[], stepped: number[], status: RaceState['status'] = 'running'): RaceState => {
  const s = openRace(1, 2, 0, 'A');
  return { ...s, status, player, finished: 1, rivals: s.rivals.map((r, i) => ({ ...r, wins: rivals[i] })),
    last: { level: 2, won: false, rivals: rivals.map((_, i) => stepped.includes(i)) },
    result: status === 'ended' ? { place: 2, prize: 0, reason: 'five', endedAt: 0 } : null };
};
const words = (s: RaceState): string => { const n = failNews(s); return n ? `${n.who ?? '-'} | ${n.lead} | ${n.you}` : 'none'; };

test('the player leads a tie; tied rivals lead together', () => {
  assert.deepEqual(leaders([2, 2, 1, 0, 2]), [0]);
  assert.deepEqual(leaders([1, 2, 1, 0, 2]), [1, 4]);
});

test("a lost level's news: who leads, what changed, the player's place", () => {
  assert.equal(words(after(2, [2, 1, 0, 0], [0])), '0 | You still lead the race | ');
  assert.equal(words(after(1, [2, 1, 0, 0], [0])), '1 | New race leader: Zib | You drop to 2nd');
  assert.equal(words(after(1, [3, 1, 0, 0], [0])), '1 | Zib still leads the race | You are 2nd');
  assert.equal(words(after(1, [3, 2, 0, 0], [1])), '1 | Zib still leads the race | You drop to 3rd');
  assert.equal(words(after(1, [3, 2, 2, 3], [3])), '- | Zib and Nox now lead the race | You are 5th');
  assert.equal(words(after(1, [3, 1, 1, 3], [0, 3])), '- | Zib and Nox still lead the race | You are 3rd');
  assert.equal(words(after(1, [2, 2, 0, 0], [0, 1])), '- | New race leaders: Zib and Kora | You drop to 3rd');
  assert.equal(words(after(1, [3, 2, 0, 2], [0])), '1 | New race leader: Zib | You are 4th');
  assert.equal(words(after(0, [1, 1, 1, 1], [0, 1, 2, 3])), '- | All 4 rivals now lead the race | You drop to 5th');
  assert.equal(words(after(0, [2, 2, 2, 2], [0, 1, 2, 3])), '- | All 4 rivals still lead the race | You are 5th');
  assert.equal(words(after(1, [2, 2, 0, 2], [0, 1, 3])), '- | New race leaders: Zib, Kora and Nox | You drop to 4th');
  assert.equal(words(after(0, [2, 2, 1, 1], [0, 1])), '- | Zib and Kora now lead the race | You are 5th'); // of four leaders, two went on
});

test('the next climb starts where the last one stopped, with the turns of the lost levels between in it', () => {
  const lost = after(0, [1, 1, 0, 0], [0, 1]);
  assert.deepEqual(climbFrom(null, lost), [0, 0, 0, 0, 0]);
  const twice = after(0, [2, 1, 0, 1], [0, 3]);
  assert.deepEqual(climbFrom({ race: 1, wins: climbFrom(null, lost) }, twice), [0, 0, 0, 0, 0]);
  assert.deepEqual(climbFrom(null, twice), [0, 1, 1, 0, 0]); // nothing seen: the last turn alone
  assert.deepEqual(climbFrom({ race: 2, wins: [4, 4, 4, 4, 4] }, twice), [0, 1, 1, 0, 0]); // another race's wins do not count
});

test('a race that ended names its winner, or its end; with no race there is no news', () => {
  assert.equal(words(after(3, [4, 5, 5, 0], [1, 2], 'ended')), '2 | Kora wins the race | You are 4th');
  const timed = after(1, [2, 0, 0, 0], [], 'ended');
  timed.result!.reason = 'time';
  assert.equal(words(timed), '- | The Saucer Race is over | ');
  assert.equal(failNews({ ...after(0, [0, 0, 0, 0], []), status: 'waiting' }), null);
  assert.equal(failNews(openRace(1, 2, 0, 'A')), null);
});
