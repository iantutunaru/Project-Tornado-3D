// How things are turned (TOR-T12-Q16, T1): hand-placed patches and lanes, then the Farm's real layouts. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS } from './kinds.ts';
import { LEVELS } from './levels.ts';
import { levelLayout, type Lane, type PatchRect } from './place.ts';
import { facing, patchAt, yawOf, yaws } from './turn.ts';

const kind = (id: string) => KINDS.findIndex((k) => k.id === id);
const field: PatchRect = { type: 'fencedField', x0: 0, z0: 0, x1: 10, z1: 6, fx: 0, fz: 1 };
const near = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 1e-9;

test('a fence runs along the line it makes with its neighbour, even nearer a side edge', () => {
  // A house plot's garden as place.ts set it before scale C (its fences now stand 3 m apart): a back row at v 7.6 whose last fence is 2.1 m from the side edge
  // and 2.4 m from the back edge, and a lone fence on the side.
  const plot: PatchRect = { type: 'housePlot', x0: 0, z0: 0, x1: 16, z1: 10, fx: 0, fz: 1 };
  const f = kind('fence');
  const xs = [9.7, 11.8, 13.9, 15.9];
  const zs = [7.6, 7.6, 7.6, 5.5];
  const y = yaws([f, f, f, f], xs, zs, { patches: [plot], lanes: [] });
  assert.ok(near(y[2], 0), `the row's last fence along the row (x): ${y[2]}`);
  assert.ok(near(y[3], Math.PI / 2), `the lone side fence along its edge (z): ${y[3]}`);
});

test('a lone fence runs along the nearest edge of its patch', () => {
  const L = { patches: [field], lanes: [] };
  assert.ok(near(yawOf(kind('fence'), 5, -0.2, 0, L), 0), 'on the front edge (z0): along x');
  assert.ok(near(yawOf(kind('fence'), 5, 6.1, 0, L), 0), 'on the back edge (z1): along x');
  assert.ok(near(yawOf(kind('fence'), -0.2, 3, 0, L), Math.PI / 2), 'on a side edge (x0): along z');
});

test('a building faces its plot\'s front, whichever way it looks', () => {
  for (const [fx, fz, want] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
    const plot: PatchRect = { type: 'housePlot', x0: 20, z0: 20, x1: 30, z1: 30, fx, fz };
    assert.ok(near(facing(plot), want), `front ${fx}, ${fz}`);
    assert.ok(near(yawOf(kind('house'), 25, 25, 0, { patches: [plot], lanes: [] }), want), 'the house on it too');
  }
});

test('a thing on a road\'s verge stands along the road, though a plot\'s front is nearer; one inside the plot does not', () => {
  const plot: PatchRect = { type: 'yard', x0: -5, z0: 2.5, x1: 5, z1: 12, fx: 0, fz: -1 };
  const L = { patches: [plot], lanes: [{ x0: -30, z0: 0, x1: 30, z1: 0, cls: 'main' } as Lane] };
  assert.ok(near(yawOf(kind('cart'), 0, 2.25, 0, L), Math.PI / 2), 'on the verge');
  assert.ok(near(yawOf(kind('cart'), 0, 5, 0, L), Math.PI), 'in the yard');
});

test('a thing on a lane stands along it; a thing on open ground square to the world', () => {
  const lane: Lane = { x0: 0, z0: 0, x1: 10, z1: 10, cls: 'branch' };
  const y = yawOf(kind('tractor'), 5, 5.5, 3, { patches: [], lanes: [lane] });
  assert.ok(near(y, Math.PI / 4), `along the lane: ${y}`);
  const open = yawOf(kind('crate'), 100, 100, 7, { patches: [], lanes: [lane] });
  assert.ok(near(open % (Math.PI / 2), 0) || near(open % (Math.PI / 2), Math.PI / 2), `a quarter turn: ${open}`);
});

test('people face anywhere, the same way on every load', () => {
  const L = { patches: [field], lanes: [] };
  const a = [0, 1, 2, 3].map((i) => yawOf(kind('farmer'), 5, 3, i, L));
  assert.equal(new Set(a.map((v) => v.toFixed(3))).size, 4, 'four people, four turns');
  assert.deepEqual(a, [0, 1, 2, 3].map((i) => yawOf(kind('farmer'), 5, 3, i, L)), 'stable');
});

test('on the real Farm levels fences in one row share one turn, and every fence is square to the world', () => {
  // A row: two fences on one line (same z, or same x, within 0.5 m) and within 4.5 m of each other.
  let rows = 0;
  let fences = 0;
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const y = yaws(L.objects.map((o) => o.kind), L.objects.map((o) => o.x), L.objects.map((o) => o.z), L);
    const f = L.objects.map((o, i) => ({ ...o, i })).filter((o) => o.kind === kind('fence'));
    for (const a of f) {
      assert.ok(near(y[a.i], 0) || near(y[a.i], Math.PI / 2), `level ${row.id}: fence ${a.i} square`);
      fences++;
      for (const b of f) {
        if (b.i <= a.i || Math.hypot(b.x - a.x, b.z - a.z) > 4.5 || patchAt(a.x, a.z, L.patches) !== patchAt(b.x, b.z, L.patches)) continue;
        const want = Math.abs(b.z - a.z) <= 0.5 ? 0 : Math.abs(b.x - a.x) <= 0.5 ? Math.PI / 2 : null;
        if (want === null) continue;
        rows++;
        assert.ok(near(y[a.i], want) && near(y[b.i], want),
          `level ${row.id}: fences ${a.i} and ${b.i} at (${a.x.toFixed(1)}, ${a.z.toFixed(1)}) and (${b.x.toFixed(1)}, ${b.z.toFixed(1)}) run along their row`);
      }
    }
  }
  assert.ok(fences > 20 && rows > 10, `fences on the Farm: ${fences}, pairs in rows: ${rows}`);
});
