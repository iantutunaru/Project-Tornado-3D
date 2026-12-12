// TOR-T32's stands (stand.ts): the list's rows, the next row's link, the scan's grid. Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../sim/levels.ts';
import { MAX_STEP, TUNING } from '../sim/tuning.ts';
import { nextSeq, readWalk, scanSpots, SCAN_SPAN, seqIndex, STAND_ROWS, standParams, standScene } from './stand.ts';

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
