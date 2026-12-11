// The race's rules (rules.md section 7; TOR-T05 Done when 1, decisions TOR-T05-Q1 to Q11, Q24, Q25). Run: npm test.
// Every test injects the clock and a table of chances; 0 and 1 make a rival's turn certain, so the tests need no seed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chance, collect, expire, levelEnded, openRace, parseState, place, Race, RACE, waitingState, wonAfterLoss, type Arm, type RaceHost, type RaceState, type WinTable } from './race.ts';

const T0 = Date.UTC(2026, 11, 8, 12, 0, 0);
const PRIZES = [240, 120, 60];
const flat = (p: number, n = 10): WinTable => ({ low: Array(n).fill(p), mid: Array(n).fill(p) });
const ALWAYS = flat(1);
const NEVER = flat(0);

/** Plays levels on a core state: each entry is a won (true) or lost (false) level, at `level` and one minute apart. */
function play(s: RaceState, results: boolean[], table: WinTable, level = 3, at = T0 + 60_000): RaceState {
  let st = s;
  results.forEach((won, i) => { st = levelEnded(st, level, won, at + i * 60_000, table, PRIZES, st.arm).state; });
  return st;
}

test('the race opens on the first level win, on the next level, with everyone at 0 (TOR-T05-Q4)', () => {
  const w = waitingState();
  assert.equal(levelEnded(w, 1, false, T0, ALWAYS, PRIZES, 'A').state.status, 'waiting', 'a lost level opens nothing');
  const r = levelEnded(w, 1, true, T0, ALWAYS, PRIZES, 'A');
  assert.equal(r.state.status, 'running');
  assert.equal(r.state.race, 1);
  assert.equal(r.state.startLevel, 2, 'the ladders start on the level the player plays next');
  assert.equal(r.state.player, 0, 'the opening win does not count');
  assert.deepEqual(r.state.rivals.map((x) => [x.wins, x.level]), [[0, 2], [0, 2], [0, 2], [0, 2]]);
  assert.equal(r.state.endsAt - r.state.openedAt, 24 * 3600 * 1000, 'a 24 hour window');
  assert.deepEqual(r.events.map((e) => e.name), ['race_start']);
});

test('every finished level, won or lost, gives each rival a turn', () => {
  const s = openRace(1, 2, T0, 'A');
  const lost = play(s, [false], ALWAYS);
  assert.deepEqual(lost.rivals.map((x) => x.wins), [1, 1, 1, 1], 'a lost level: every rival took its turn');
  const won = play(s, [true], ALWAYS);
  assert.deepEqual(won.rivals.map((x) => x.wins), [1, 1, 1, 1], 'a won level too');
  const none = play(s, [false, true], NEVER);
  assert.deepEqual(none.rivals.map((x) => x.wins), [0, 0, 0, 0]);
  assert.ok(none.rivals.every((r, i) => r.seed !== s.rivals[i].seed), 'each turn used a draw even when it lost');
  assert.equal(none.finished, 2);
  assert.deepEqual(lost.last, { level: 3, won: false, rivals: [true, true, true, true] }, 'the strip gets the last turn');
});

test('a won level steps the player forward, a lost one does not', () => {
  const s = openRace(1, 2, T0, 'A');
  assert.equal(play(s, [true], NEVER).player, 1);
  assert.equal(play(s, [false], NEVER).player, 0);
  assert.equal(play(s, [true, false, true], NEVER).player, 2);
});

test('each rival climbs its own ladder: a win moves it up a level, and its chance is its own level\'s (TOR-T05-Q10)', () => {
  const s = openRace(1, 2, T0, 'A');
  // Level 2 always won, every later level never: each rival wins its first turn, then is stuck a level up.
  const t: WinTable = { low: [0, 1, 0, 0, 0], mid: [0, 1, 0, 0, 0] };
  const e = play(s, [false, false, false], t, 7);
  assert.deepEqual(e.rivals.map((x) => [x.wins, x.level]), [[1, 3], [1, 3], [1, 3], [1, 3]], 'the player\'s level (7) plays no part');
});

test('the first to 5 ends the race: rivals at 5 put a player with fewer wins last', () => {
  const s = openRace(1, 2, T0, 'A');
  const four = play(s, [false, false, false, false], ALWAYS);
  assert.equal(four.status, 'running');
  const r = levelEnded(four, 3, false, T0 + 3_600_000, ALWAYS, PRIZES, 'A');
  assert.equal(r.state.status, 'ended');
  assert.deepEqual(r.state.result, { place: 5, prize: 0, reason: 'five', endedAt: T0 + 3_600_000 });
  assert.deepEqual(r.events.map((e) => e.name), ['race_turn', 'race_end']);
  assert.equal(play(r.state, [true, true], ALWAYS).player, 0, 'an ended race takes no more levels');
});

test('ties go to the player: at 4 all, the player\'s win ends the race in 1st (TOR-T05-Q3)', () => {
  const s = openRace(1, 2, T0, 'A');
  const four = play(s, [true, true, true, true], ALWAYS);
  assert.deepEqual([four.player, ...four.rivals.map((x) => x.wins)], [4, 4, 4, 4, 4]);
  const e = play(four, [true], ALWAYS);
  assert.equal(e.status, 'ended');
  assert.equal(e.result?.place, 1);
  assert.deepEqual(e.rivals.map((x) => x.wins), [4, 4, 4, 4], 'the race ended before the rivals\' turns');
  // A tie when the window ends: equal wins still rank the player ahead.
  const two = play(s, [true, true], ALWAYS);
  assert.equal(place(two), 1, 'player 2, every rival 2');
});

test('the window\'s end ends the race: on the clock check, and before any turn on a level finished late (TOR-T05-Q6)', () => {
  const s = play(openRace(1, 2, T0, 'A'), [true, true], NEVER);
  const late = s.endsAt;
  assert.equal(expire(s, late - 1, PRIZES).state.status, 'running');
  const x = expire(s, late, PRIZES);
  assert.equal(x.state.status, 'ended');
  assert.equal(x.state.result?.reason, 'time');
  assert.equal(x.state.result?.place, 1);
  assert.deepEqual(x.events.map((e) => e.name), ['race_end']);
  const l = levelEnded(s, 3, true, late + 5, ALWAYS, PRIZES, 'A').state;
  assert.equal(l.status, 'ended');
  assert.equal(l.player, 2, 'the late level did not count');
  assert.equal(l.finished, 2);
  assert.deepEqual(l.rivals.map((r) => r.wins), [0, 0, 0, 0], 'and gave no turns');
});

test('the results give the place and its prize: 1st to 3rd paid, 4th and 5th nothing', () => {
  const s = openRace(1, 2, T0, 'A');
  // Two rivals at 2 wins, two at 0, the player at 1: place 3.
  const st: RaceState = { ...s, player: 1, finished: 3, rivals: s.rivals.map((r, i) => ({ ...r, wins: i < 2 ? 2 : 0 })) };
  const e = expire(st, st.endsAt, PRIZES).state;
  assert.deepEqual([e.result?.place, e.result?.prize, e.paid], [3, 60, false]);
  const fourth: RaceState = { ...st, rivals: st.rivals.map((r, i) => ({ ...r, wins: i < 3 ? 2 : 0 })) };
  // A host that offers a 4th amount still pays nothing below 3rd.
  const f = expire(fourth, fourth.endsAt, [...PRIZES, 30]).state;
  assert.deepEqual([f.result?.place, f.result?.prize, f.paid], [4, 0, true]);
});

test('the results\' one tap pays the prize once; the next level win opens the next race (TOR-T05-Q25)', () => {
  const s = play(openRace(1, 2, T0, 'A'), [true, true, true, true, true], NEVER);
  assert.equal(s.result?.place, 1);
  const n = collect(s);
  assert.equal(n.prize, 240);
  assert.deepEqual([n.state.status, n.state.race], ['waiting', 1], 'no race opens at the tap');
  assert.deepEqual(n.events.map((e) => e.name), ['race_prize']);
  assert.deepEqual([collect(n.state).prize, collect(n.state).state], [0, n.state], 'a waiting race pays nothing more');
  const r = openRace(1, 2, T0, 'A');
  assert.equal(collect(r).state, r, 'a running race is not collected');
  assert.equal(levelEnded(n.state, 6, false, T0 + 9_000_000, ALWAYS, PRIZES, 'B').state.status, 'waiting', 'a lost level opens nothing');
  const o = levelEnded(n.state, 6, true, T0 + 9_000_000, ALWAYS, PRIZES, 'B');
  assert.deepEqual([o.state.status, o.state.race, o.state.startLevel, o.state.player, o.state.arm], ['running', 2, 7, 0, 'B']);
  assert.deepEqual(o.events.map((e) => e.name), ['race_start']);
});

test('a race in which the player finished no level lapses when its window ends: no results, no prize (TOR-T05-Q24)', () => {
  const s = openRace(3, 2, T0, 'A');
  const x = expire(s, s.endsAt, PRIZES);
  assert.deepEqual([x.state.status, x.state.race, x.state.result], ['waiting', 3, null]);
  assert.deepEqual(x.events.map((e) => [e.name, e.data.reason, e.data.prize]), [['race_end', 'lapsed', 0]]);
  // A level finished after the window: the race lapses, and the level then counts as one played while waiting.
  const won = levelEnded(s, 2, true, s.endsAt + 5, ALWAYS, PRIZES, 'A');
  assert.deepEqual([won.state.status, won.state.race, won.state.player], ['running', 4, 0]);
  assert.deepEqual(won.events.map((e) => e.name), ['race_end', 'race_start']);
  const lost = levelEnded(s, 2, false, s.endsAt + 5, ALWAYS, PRIZES, 'A');
  assert.deepEqual([lost.state.status, lost.events.map((e) => e.name)], ['waiting', ['race_end']]);
  // One level finished, even lost, is a race raced: the window's end gives results.
  const one = play(s, [false], NEVER);
  assert.deepEqual([expire(one, one.endsAt, PRIZES).state.status, expire(one, one.endsAt, PRIZES).state.result?.reason], ['ended', 'time']);
});

test('the arm sets the pace: A at the low bot, B failing half as often (TOR-T05-Q1, Q11); a race keeps its arm', () => {
  const t: WinTable = { low: [1, 0.5, 0.4], mid: [1, 1, 1] };
  assert.equal(chance(t, 'A', 2), 0.5);
  assert.equal(chance(t, 'B', 2), 0.75);
  assert.equal(chance(t, 'B', 3), 0.7);
  assert.equal(chance(t, 'A', 9), 0.4, 'past the last row its chance repeats (TOR-T05-Q8)');
  // Over many races the B rivals win more of their turns than the A rivals.
  const wins = (arm: Arm) => {
    let n = 0;
    for (let k = 0; k < 400; k++) n += play(openRace(1, 2, T0 + k, arm), [false], t).rivals.filter((r) => r.wins).length;
    return n / 1600;
  };
  const a = wins('A');
  const b = wins('B');
  assert.ok(Math.abs(a - 0.5) < 0.05 && Math.abs(b - 0.75) < 0.05, `A ${a}, B ${b}`);
  // A race opened in B keeps B's pace when a later visit is in A: with the low bot at 0, only B's rivals ever win.
  const split: WinTable = { low: [0, 0, 0], mid: [1, 1, 1] };
  let bWins = 0;
  for (let k = 0; k < 50; k++) {
    const turned = levelEnded(openRace(1, 2, T0 + k, 'B'), 2, false, T0 + k + 1, split, PRIZES, 'A').state;
    assert.equal(turned.arm, 'B');
    bWins += turned.rivals.filter((r) => r.wins).length;
  }
  assert.ok(bWins > 50, `the race's own arm sets the pace (${bWins} of 200 turns won)`);
});

/** A host with a memory store, a clock the test moves and a log it reads. */
function host(table: WinTable, arm: Arm = 'A') {
  const box: { raw: string | null; now: number; log: [string, Record<string, unknown>][] } = { raw: null, now: T0, log: [] };
  const h: RaceHost = {
    now: () => box.now, arm, table, prizes: () => PRIZES,
    log: (name, data) => { box.log.push([name, data]); },
    store: { load: () => box.raw, save: (raw) => { box.raw = raw; } },
  };
  return { h, box };
}

test('the state survives a save and a load, and the next turn draws as if the page never closed', () => {
  const t = flat(0.5);
  const one = host(t);
  const a = new Race(one.h);
  a.levelEnded(1, true);
  for (let i = 0; i < 2; i++) { one.box.now += 60_000; a.levelEnded(2, i === 0); }
  const saved = one.box.raw;
  const b = new Race(one.h);
  assert.deepEqual(b.state, a.state, 'loaded as saved');
  one.box.now += 60_000;
  a.levelEnded(3, false);
  const fromA = a.state.rivals.map((r) => r.wins);
  one.box.raw = saved;
  const c = new Race(one.h);
  c.levelEnded(3, false);
  assert.deepEqual(c.state.rivals.map((r) => r.wins), fromA, 'same draws after the reload');
  const noEnd: Record<string, unknown> = JSON.parse(saved!);
  delete noEnd.endsAt;
  assert.equal(parseState(JSON.stringify(noEnd)), null, 'a save missing endsAt is refused');
  assert.ok(parseState(saved), 'the whole save is taken');
  assert.equal(new Race({ ...one.h, store: { load: () => 'not json', save: () => {} } }).state.status, 'waiting');
});

test('a race whose window ended while the page was closed shows its results on the next visit (TOR-T05-Q6)', () => {
  const one = host(NEVER);
  const a = new Race(one.h);
  a.levelEnded(1, true);
  one.box.now += 60_000;
  a.levelEnded(2, true);
  one.box.now += RACE.windowMs;
  const b = new Race(one.h);
  assert.equal(b.state.status, 'running', 'loading alone changes nothing');
  b.tick();
  assert.deepEqual([b.state.status, b.state.result?.reason, b.state.result?.place, b.state.result?.prize], ['ended', 'time', 1, 240]);
  assert.equal(b.collect(), 240, 'the tap pays the prize');
  assert.deepEqual([new Race(one.h).state.status, new Race(one.h).state.race], ['waiting', 1], 'the paid state is saved');
  b.levelEnded(4, true);
  assert.equal(new Race(one.h).state.race, 2, 'the next win opens race 2, saved');
  // A race left with no level played lapses on the clock check.
  one.box.now += RACE.windowMs;
  b.tick();
  assert.deepEqual([b.state.status, b.state.race], ['waiting', 2]);
});

test('a race that ends on a level through the host pays its place\'s prize at the tap', () => {
  const one = host(NEVER);
  const r = new Race(one.h);
  r.levelEnded(1, true);
  for (let i = 0; i < 5; i++) { one.box.now += 60_000; r.levelEnded(2 + i, true); }
  assert.deepEqual([r.state.status, r.state.result?.place, r.state.result?.prize, r.state.result?.reason], ['ended', 1, 240, 'five']);
  assert.equal(r.collect(), 240);
  assert.equal(r.collect(), 0, 'paid once');
});

test('every race event goes to the host\'s log with the race\'s arm', () => {
  const one = host(ALWAYS, 'B');
  const r = new Race(one.h);
  r.levelEnded(1, true);
  for (let i = 0; i < 5; i++) { one.box.now += 60_000; r.levelEnded(2 + i, false); }
  r.collect();
  one.box.now += 60_000;
  r.levelEnded(7, true);
  assert.deepEqual(one.box.log.map(([n]) => n), ['race_start', 'race_turn', 'race_turn', 'race_turn', 'race_turn', 'race_turn', 'race_end', 'race_start']);
  assert.equal(one.box.log[7][1].race, 2);
  assert.ok(one.box.log.every(([, d]) => d.raceArm === 'B'));
  const endData = one.box.log[6][1];
  assert.deepEqual([endData.place, endData.prize, endData.reason, endData.finished], [5, 0, 'five', 5]);
});

test('a level won after its loss steps the player alone; the rivals moved at the loss (TOR-T25-Q8)', () => {
  const s = openRace(1, 2, T0, 'A');
  const lost = play(s, [false], ALWAYS);
  const w = wonAfterLoss(lost, 3, T0 + 90_000, ALWAYS, PRIZES, 'A');
  assert.equal(w.state.player, 1);
  assert.deepEqual(w.state.rivals, lost.rivals, 'no second turn, no draw used');
  assert.equal(w.state.finished, 1, 'one level finished, not two');
  assert.deepEqual(w.state.last, { level: 3, won: true, rivals: [true, true, true, true] });
  assert.equal(levelEnded(lost, 3, true, T0 + 90_000, ALWAYS, PRIZES, 'A').state.rivals[0].wins, 2, 'the plain win would move them again');
  const fifth = wonAfterLoss({ ...play(s, [false], NEVER), player: 4 }, 3, T0 + 90_000, NEVER, PRIZES, 'A').state;
  assert.equal(fifth.status, 'ended');
  assert.equal(fifth.result?.place, 1);
});

test('a race a rival won on the loss stays won; with no race open the win opens one (TOR-T25-Q8)', () => {
  const s = openRace(1, 2, T0, 'A');
  const over = play({ ...s, rivals: s.rivals.map((r, i) => ({ ...r, wins: i === 0 ? 4 : 0 })) }, [false], ALWAYS);
  assert.equal(over.status, 'ended');
  assert.equal(wonAfterLoss(over, 3, T0 + 90_000, ALWAYS, PRIZES, 'A').state, over);
  assert.equal(wonAfterLoss(waitingState(), 1, T0, NEVER, PRIZES, 'A').state.status, 'running');
});
