// The event log and the A/B arm (rules.md section 9; criteria 6 and 17; TOR-T04-Q15, Q18). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { AB_KEY, EventLog, LOG_CAP, LOG_KEY, readAb, type KeyValueStore } from './log.ts';
import { Sessions } from './session.ts';

function memory(): KeyValueStore & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k) };
}

test('the link sets the arm and keeps it for later visits', () => {
  const s = memory();
  assert.equal(readAb('b', s, () => 0), 'B');
  assert.equal(readAb(null, s, () => 0), 'B');
  assert.equal(readAb('A', s, () => 0.9), 'A');
  assert.equal(s.map.get(AB_KEY), 'A');
});

test('a first visit with no ?ab= draws the arm 50/50 and keeps it (TOR-T04-Q15)', () => {
  const a = memory();
  assert.equal(readAb(null, a, () => 0.2), 'A');
  const b = memory();
  assert.equal(readAb(null, b, () => 0.7), 'B');
  assert.equal(readAb(null, b, () => 0.2), 'B', 'the kept arm, not a new draw');
  let draws = 0;
  const arms = Array.from({ length: 1000 }, (_, i) => readAb(null, memory(), () => { draws++; return (i + 0.5) / 1000; }));
  assert.equal(draws, 1000);
  assert.equal(arms.filter((x) => x === 'B').length, 500);
  assert.equal(readAb('x', null, () => 0.9), 'B', 'no store: the draw holds for the visit');
});

test('every event carries the arm and is kept in the store, newest LOG_CAP only', () => {
  const s = memory();
  let t = Date.parse('2026-12-07T10:00:00Z');
  const log = new EventLog(s, 'B', () => new Date((t += 1000)));
  log.log('level_start', { level: 1, try: 1 });
  log.log('level_complete', { level: 1, seconds: 12.5 });
  const again = new EventLog(s, 'B');
  assert.deepEqual(again.all().map((e) => [e.name, e.ab]), [['level_start', 'B'], ['level_complete', 'B']]);
  assert.equal(again.all()[1].data?.seconds, 12.5);
  for (let i = 0; i < LOG_CAP + 5; i++) log.log('x');
  assert.equal(JSON.parse(s.map.get(LOG_KEY)!).length, LOG_CAP);
});

test("a page load's own events only, not an earlier load's, even one written after this load began", () => {
  const s = memory();
  const before = new EventLog(s, 'A', () => new Date('2026-12-07T10:00:05Z'));
  before.log('level_start');
  const page = new EventLog(s, 'A', () => new Date('2026-12-07T10:00:01Z'));
  before.log('pause'); // the old page's unload, stored after the new page read the store
  const page2 = new EventLog(s, 'A', () => new Date('2026-12-07T10:00:02Z'));
  page2.log('session_start');
  page2.log('level_start');
  assert.deepEqual(page2.mine().map((e) => e.name), ['session_start', 'level_start']);
  assert.deepEqual(page.mine(), []);
  for (let i = 0; i < LOG_CAP + 5; i++) page2.log('x');
  assert.equal(page2.mine().length, LOG_CAP, 'past the cap: all that is kept');
});

test("an earlier load's late write is kept in the store when this load writes next", () => {
  const s = memory();
  const before = new EventLog(s, 'A');
  before.log('session_start');
  const page = new EventLog(s, 'A');
  page.log('session_start');
  before.log('session_end'); // the old page's unload, stored after the new page read the store
  page.log('level_start');
  assert.deepEqual(new EventLog(s, 'A').all().map((e) => e.name), ['session_start', 'session_start', 'session_end', 'level_start']);
  assert.deepEqual(page.mine().map((e) => e.name), ['session_start', 'level_start']);
});

test('a session runs from shown to hidden and is logged once with its seconds (TOR-T04-Q18)', () => {
  const out: [string, number | undefined][] = [];
  let now = 0;
  const ss = new Sessions((name, data) => out.push([name, data?.seconds]), () => now);
  ss.shown();
  now = 41_400;
  ss.hidden();
  ss.hidden(); // pagehide after visibilitychange: one end only
  now = 50_000;
  ss.shown();
  ss.shown();
  now = 53_000;
  ss.hidden();
  assert.deepEqual(out, [['session_start', undefined], ['session_end', 41], ['session_start', undefined], ['session_end', 3]]);
});
