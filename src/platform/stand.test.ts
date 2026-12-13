// TOR-T32's stands (stand.ts): the list's rows, the next row's link, the scan's grid. Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS } from '../sim/levels.ts';
import { MAX_STEP, TUNING } from '../sim/tuning.ts';
import {
  goalInReach, nextSeq, PLAYED_MAX_S, PLAYED_SPARE, PLAYED_STEP, playedStep, playedStop, readWalk, ROUND2_CHROME_ROWS, ROUND2_ROWS, ROUND3_CHROME_ROWS, ROUND3_ROWS, HOLDS3, HOLDS4, ROUND4_ROWS, scanSpots, SCAN_SPAN, seqIndex, STAND_ROWS, standParams, standRows, standScene,
  type StandRow,
} from './stand.ts';

test('a link without seq keeps its parameters as they are', () => {
  const p = standParams(new URLSearchParams('round=r&level=3&stage=1,2,3'));
  assert.equal(p.toString(), 'round=r&level=3&stage=1%2C2%2C3');
  assert.equal(p.has('stand'), false);
});

test('seq adds its row: the row wins, the stand is on, the round takes the row name', () => {
  const rows = [{ name: 'a', q: 'level=6&stage=-20,30,5', hold: 36 }, { name: 'see', q: 'level=6&see=0', hold: 36 }];
  const p = standParams(new URLSearchParams('round=t32-1&test&fresh&level=2&seq=1'), rows);
  assert.equal(p.get('level'), '6');
  assert.equal(p.get('see'), '0');
  assert.equal(p.get('round'), 't32-1-see');
  assert.equal(p.has('stand'), true);
  assert.equal(p.has('fresh'), true);
});

test('seq out of range or not a whole number is no row', () => {
  for (const raw of ['', 'x', '-1', '1.5', String(STAND_ROWS.length)]) {
    assert.equal(seqIndex(new URLSearchParams(`seq=${raw}`)), -1, raw);
    assert.equal(standParams(new URLSearchParams(`seq=${raw}`)).has('stand'), false, raw);
  }
});

test('the next row keeps the link and moves seq one on; none after the last', () => {
  assert.equal(nextSeq('?round=t32-1&test&seq=0'), '?round=t32-1&test=&seq=1');
  assert.equal(nextSeq(`?seq=${STAND_ROWS.length - 1}`), null);
  assert.equal(nextSeq('?round=t32-1'), null);
});

test('every row stands: a hold, or a walk that names its seconds; every level is scanned once at the biggest size', () => {
  const names = new Set<string>();
  for (const r of STAND_ROWS) {
    const q = new URLSearchParams(r.q);
    assert.ok(!names.has(r.name), r.name);
    names.add(r.name);
    assert.ok(r.hold !== undefined || Number.isFinite(readWalk(q.get('walk'))), r.name);
    assert.equal(q.get('stage')?.split(',').length, 3, r.name);
  }
  const scanned = STAND_ROWS.filter((r) => r.q.includes('walk=')).map((r) => new URLSearchParams(r.q));
  assert.deepEqual(scanned.map((q) => Number(q.get('level'))), LEVELS.map((l) => l.id));
  for (const q of scanned) assert.equal(q.get('stage')!.split(',')[2], String(MAX_STEP));
  // A, B, A: the look as it ships first, after the parts and at the very end.
  assert.deepEqual([STAND_ROWS[0].name, STAND_ROWS.at(-1)!.name], ['a', 'a3']);
});

test('walk takes 1 to 60 seconds and nothing else', () => {
  assert.equal(readWalk('3'), 3);
  assert.equal(readWalk('1.5'), 1.5);
  for (const raw of [null, '', '0', '61', 'x']) assert.ok(Number.isNaN(readWalk(raw)), String(raw));
});

test('the scan grid: neighbours no further apart than the view, inside the span, one spot on a small map', () => {
  const view = TUNING.viewRadius[MAX_STEP - 1];
  for (const { half } of LEVELS) {
    const spots = scanSpots(half, view);
    const k = Math.sqrt(spots.length);
    assert.equal(k, Math.round(k), `square grid, half ${half}`);
    const xs = [...new Set(spots.map((s) => s[0]))].sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= view + 1, `half ${half}: ${xs}`);
    for (const [x, z] of spots) assert.ok(Math.abs(x) <= half * SCAN_SPAN && Math.abs(z) <= half * SCAN_SPAN, `half ${half}`);
  }
  assert.deepEqual(scanSpots(10, 38), [[0, 0]]);
  assert.deepEqual(scanSpots(84, 38).length, 16);
});

test('the stand scene names the spot and the size', () => {
  assert.equal(standScene(-20, 30, 5), 'stand -20,30,5');
  assert.equal(standScene(1.234, -0.016, 2), 'stand 1.23,-0.02,2');
});

test('rows picks the list: 4 round 4\'s, 3 and 3c round 3\'s, 2 and 2c round 2\'s, anything else round 1', () => {
  assert.equal(standRows(new URLSearchParams('rows=4')), ROUND4_ROWS);
  assert.equal(standRows(new URLSearchParams('rows=3')), ROUND3_ROWS);
  assert.equal(standRows(new URLSearchParams('rows=3c')), ROUND3_CHROME_ROWS);
  assert.equal(standRows(new URLSearchParams('rows=2')), ROUND2_ROWS);
  assert.equal(standRows(new URLSearchParams('rows=2c')), ROUND2_CHROME_ROWS);
  for (const q of ['', 'rows=1', 'rows=5', 'rows=4c', 'rows=']) assert.equal(standRows(new URLSearchParams(q)), STAND_ROWS, q);
  // The list follows the link through seq, the row's parameters and the next row.
  // A row past round 1's 31 is still a row of round 2's list (the round check: seqIndex's own default).
  assert.equal(seqIndex(new URLSearchParams('rows=2&seq=35')), 35);
  assert.equal(seqIndex(new URLSearchParams('seq=35')), -1);
  const p = standParams(new URLSearchParams('rows=2&round=t32-2&seq=3'));
  assert.equal(p.get('round'), 't32-2-listfront');
  assert.equal(p.get('cull'), 'list');
  assert.equal(p.get('faces'), 'front');
  assert.equal(standParams(new URLSearchParams('round=t32-1&seq=4')).get('round'), 't32-1-scenery');
  const lastC = ROUND2_CHROME_ROWS.length - 1;
  assert.equal(nextSeq(`?rows=2c&seq=${lastC}`), null);
  assert.equal(nextSeq(`?seq=${lastC}`), `?seq=${lastC + 1}`);
  assert.equal(nextSeq(`?rows=2&seq=${ROUND2_ROWS.length - 1}`), null);
});

const methods = (r: StandRow) => { const q = new URLSearchParams(r.q); return `${q.get('cull') ?? ''}/${q.get('faces') ?? ''}`; };

test('round 2: A, B, A at level 6\'s stand, each method alone and together; every level scanned and the slow ones held with both', () => {
  const names = ROUND2_ROWS.map((r) => r.name);
  assert.equal(new Set(names).size, names.length);
  for (const r of ROUND2_ROWS) {
    const q = new URLSearchParams(r.q);
    assert.ok(r.hold !== undefined || Number.isFinite(readWalk(q.get('walk'))), r.name);
    assert.equal(q.get('stage')?.split(',')[2], String(MAX_STEP), r.name);
  }
  const at6 = ROUND2_ROWS.slice(0, 5);
  assert.deepEqual(at6.map((r) => r.name), ['a', 'list', 'front', 'listfront', 'a2']);
  assert.deepEqual(at6.map(methods), ['off/both', 'list/both', 'off/front', 'list/front', 'off/both']);
  for (const r of at6) assert.equal(new URLSearchParams(r.q).get('stage'), '-20,30,5', r.name);
  const scans = ROUND2_ROWS.filter((r) => r.q.includes('walk='));
  assert.deepEqual(scans.map((r) => Number(new URLSearchParams(r.q).get('level'))), LEVELS.map((l) => l.id));
  for (const r of scans) assert.equal(methods(r), 'list/front', r.name);
  const holds = ROUND2_ROWS.filter((r) => r.name.startsWith('h'));
  assert.deepEqual(holds.map((r) => Number(new URLSearchParams(r.q).get('level'))), [6, 8, 10, 13, 14, 15, 17, 18, 19, 20]);
  for (const r of holds) { assert.equal(methods(r), 'list/front', r.name); assert.equal(r.hold, 36, r.name); }
  assert.equal(new URLSearchParams(holds.find((r) => r.name === 'h13')!.q).get('stage'), '48,16,5');
  assert.equal(ROUND2_ROWS.at(-1)!.name, 'a3');
  assert.equal(methods(ROUND2_ROWS.at(-1)!), 'off/both');
  // Round 1's rows measure the game as it shipped then, whatever the defaults are now (TOR-T32-Q12).
  for (const r of STAND_ROWS) assert.equal(methods(r), 'off/both', r.name);
});

test('round 2 in Chrome: the stand as it ships and with both, three holds, as it ships again', () => {
  assert.deepEqual(ROUND2_CHROME_ROWS.map((r) => r.name), ['a', 'listfront', 'h06', 'h13', 'h20', 'a2']);
  assert.deepEqual(ROUND2_CHROME_ROWS.map(methods), ['off/both', 'list/front', 'list/front', 'list/front', 'list/front', 'off/both']);
  for (const r of ROUND2_CHROME_ROWS) {
    const twin = ROUND2_ROWS.find((s) => s.name === r.name)!;
    assert.deepEqual(r, twin, r.name);
  }
});

test('the played size of each level is the most any run reached in chat 6\'s 20-seed table', () => {
  const most = new Map<number, number>();
  for (const line of readFileSync(new URL('../../docs/research/t32/steps_20seeds.txt', import.meta.url), 'utf8').split('\n')) {
    const m = /^L(\d+) /.exec(line);
    if (!m) continue;
    const steps = [...line.matchAll(/(\d)x\d+/g)].map((x) => Number(x[1]));
    most.set(Number(m[1]), Math.max(most.get(Number(m[1])) ?? 0, ...steps));
  }
  assert.equal(most.size, LEVELS.length);
  assert.deepEqual(PLAYED_STEP, LEVELS.map((r) => most.get(r.id)));
});

test('played=n names a size from 1 to the biggest; anything else, or nothing, takes the level\'s', () => {
  assert.equal(playedStep(6, null), 5);
  assert.equal(playedStep(1, ''), 2);
  assert.equal(playedStep(4, '3'), 3);
  assert.equal(playedStep(4, String(MAX_STEP)), MAX_STEP);
  for (const bad of ['0', String(MAX_STEP + 1), '2.5', 'x', '-1']) assert.equal(playedStep(4, bad), PLAYED_STEP[3], bad);
  assert.equal(playedStep(99, null), PLAYED_STEP.at(-1));
});

test('the played stand stops at the size, short of the win or when the time is up, and plays on otherwise', () => {
  assert.equal(playedStop(5, 5, 40, 30), 'size');
  assert.equal(playedStop(4, 5, 40, 30), null);
  assert.equal(playedStop(4, 5, PLAYED_SPARE + 1, 30), null);
  assert.equal(playedStop(4, 5, PLAYED_SPARE, 30), 'goal');
  assert.equal(playedStop(4, 5, 40, PLAYED_MAX_S - 0.1), null);
  assert.equal(playedStop(4, 5, 40, PLAYED_MAX_S), 'time');
  assert.equal(playedStop(5, 5, 0, PLAYED_MAX_S), 'size', 'the size first');
});

test('the goal counts toward the stop only once every goal left can be lifted at the size the saucer has', () => {
  assert.equal(goalInReach([{ cls: 5, left: 1 }], 4), Infinity, 'level 6: the barn waits for size 5');
  assert.equal(goalInReach([{ cls: 5, left: 1 }], 5), 1);
  assert.equal(goalInReach([{ cls: 2, left: 3 }, { cls: 4, left: 2 }], 3), Infinity);
  assert.equal(goalInReach([{ cls: 2, left: 3 }, { cls: 4, left: 2 }], 4), 5);
  assert.equal(goalInReach([{ cls: 2, left: 0 }, { cls: 4, left: -1 }, { cls: 1, left: 2 }], 1), 2, 'goals met, or more than met, count nothing');
});

test('round 3: every row played by the bot first, the game\'s defaults; level 6, every level\'s scan, the holds at scan spots, level 6 again', () => {
  const q = (r: StandRow) => new URLSearchParams(r.q);
  for (const r of [...ROUND3_ROWS, ...ROUND3_CHROME_ROWS]) {
    assert.ok(q(r).has('played'), r.name);
    assert.ok(!q(r).has('cull') && !q(r).has('faces'), `${r.name}: the defaults`);
    assert.ok(r.hold !== undefined || readWalk(q(r).get('walk')) > 0, r.name);
  }
  assert.deepEqual(ROUND3_ROWS.map((r) => r.name), ['a', ...LEVELS.map((r) => `scan${String(r.id).padStart(2, '0')}`),
    ...HOLDS3.map(([l]) => `h${String(l).padStart(2, '0')}`), 'a2']);
  assert.ok(HOLDS3.length >= 3);
  assert.equal(new Set(HOLDS3.map(([l]) => l)).size, HOLDS3.length, 'one hold a level');
  for (const [level, x, z] of HOLDS3) {
    const spots = scanSpots(LEVELS[level - 1].half, TUNING.viewRadius[PLAYED_STEP[level - 1] - 1]);
    assert.ok(spots.some(([a, b]) => a === x && b === z), `h${level} (${x}, ${z}) is a scan spot`);
    const row = ROUND3_ROWS.find((r) => r.name === `h${String(level).padStart(2, '0')}`)!;
    assert.equal(q(row).get('stage'), `${x},${z}`);
    assert.equal(q(row).get('level'), String(level));
  }
  for (const r of ROUND3_ROWS.filter((r) => r.name.startsWith('scan'))) assert.ok(!q(r).has('stage'), `${r.name} walks the level's spots`);
  const [first, last] = [ROUND3_ROWS[0], ROUND3_ROWS.at(-1)!];
  assert.equal(first.q, last.q, 'a and a2 stand at one spot');
  const [x6, z6] = q(first).get('stage')!.split(',').map(Number);
  assert.ok(scanSpots(LEVELS[5].half, TUNING.viewRadius[PLAYED_STEP[5] - 1]).some(([a, b]) => a === x6 && b === z6), 'a is a level 6 scan spot');
  assert.deepEqual(ROUND3_CHROME_ROWS.map((r) => r.name), ['a', ...HOLDS3.slice(0, 3).map(([l]) => `h${String(l).padStart(2, '0')}`), 'a2']);
  assert.equal(seqIndex(new URLSearchParams(`rows=3&seq=${ROUND3_ROWS.length - 1}`)), ROUND3_ROWS.length - 1);
  assert.equal(nextSeq(`?rows=3&seq=${ROUND3_ROWS.length - 1}`), null);
  assert.equal(nextSeq(`?rows=3c&seq=${ROUND3_CHROME_ROWS.length - 1}`), null);
});

test('round 4: level 6\'s played stand, the four holds of round 3\'s heaviest spots after the low bot, level 6 again', () => {
  const q = (r: StandRow) => new URLSearchParams(r.q);
  assert.deepEqual(ROUND4_ROWS.map((r) => r.name), ['a', 'h20a', 'h20b', 'h18a', 'h18b', 'a2']);
  assert.equal(ROUND4_ROWS[0], ROUND3_ROWS[0], 'a as round 3 stood it');
  assert.equal(ROUND4_ROWS.at(-1), ROUND3_ROWS.at(-1), 'a2 as round 3 stood it');
  assert.deepEqual(HOLDS4.map(([, l, x, z]) => [l, x, z]), [[20, 18, 18], [20, 18, 54], [18, -16, 48], [18, -16, 16]]);
  for (const r of ROUND4_ROWS) {
    assert.ok(q(r).has('played'), r.name);
    assert.ok(!q(r).has('cull') && !q(r).has('faces') && !q(r).has('lite') && !q(r).has('walk'), `${r.name}: the defaults, a hold`);
    assert.equal(r.hold, ROUND3_ROWS[0].hold, `${r.name}: round 3's hold`);
  }
  for (const [name, level, x, z] of HOLDS4) {
    const spots = scanSpots(LEVELS[level - 1].half, TUNING.viewRadius[PLAYED_STEP[level - 1] - 1]);
    assert.ok(spots.some(([a, b]) => a === x && b === z), `${name} (${x}, ${z}) is a scan spot`);
    const row = ROUND4_ROWS.find((r) => r.name === name)!;
    assert.equal(q(row).get('stage'), `${x},${z}`);
    assert.equal(q(row).get('level'), String(level));
  }
  assert.equal(standParams(new URLSearchParams('rows=4&seq=1&round=t32-4c')).get('round'), 't32-4c-h20a');
  assert.equal(nextSeq(`?rows=4&seq=${ROUND4_ROWS.length - 2}`), `?rows=4&seq=${ROUND4_ROWS.length - 1}`);
  assert.equal(nextSeq(`?rows=4&seq=${ROUND4_ROWS.length - 1}`), null);
});
