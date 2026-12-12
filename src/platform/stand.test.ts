// TOR-T32's stands (stand.ts): the list's rows, the next row's link, the scan's grid. Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../sim/levels.ts';
import { MAX_STEP, TUNING } from '../sim/tuning.ts';
import {
  nextSeq, readWalk, ROUND2_CHROME_ROWS, ROUND2_ROWS, scanSpots, SCAN_SPAN, seqIndex, STAND_ROWS, standParams, standRows, standScene,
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

test('rows picks the list: 2 is round 2, 2c its Chrome list, anything else round 1', () => {
  assert.equal(standRows(new URLSearchParams('rows=2')), ROUND2_ROWS);
  assert.equal(standRows(new URLSearchParams('rows=2c')), ROUND2_CHROME_ROWS);
  for (const q of ['', 'rows=1', 'rows=3', 'rows=']) assert.equal(standRows(new URLSearchParams(q)), STAND_ROWS, q);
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
