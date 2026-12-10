// How things are turned (TOR-T12-Q16, T1): hand-placed patches and lanes, then the Farm's real layouts. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS } from './kinds.ts';
import { LEVELS } from './levels.ts';
import { levelLayout, type Lane, type PatchRect } from './place.ts';
import { facing, yawOf, yaws } from './turn.ts';

const kind = (id: string) => KINDS.findIndex((k) => k.id === id);
const field: PatchRect = { type: 'fencedField', x0: 0, z0: 0, x1: 10, z1: 6 };
const near = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 1e-9;

test('a fence runs along the line it makes with its neighbour, even nearer a side edge', () => {
  // A house plot's garden as place.ts set it before scale C (its fences now stand 3 m apart): a back row at v 7.6 whose last fence is 2.1 m from the side edge
  // and 2.4 m from the back edge, and a lone fence on the side.
  const plot: PatchRect = { type: 'housePlot', x0: 0, z0: 0, x1: 16, z1: 10 };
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

test('a building faces the edge its lane ends at', () => {
  const plot: PatchRect = { type: 'housePlot', x0: 20, z0: 20, x1: 30, z1: 30 };
  // A road's stub ends just inside its plot's front (place.ts).
  const up: Lane = { x0: 25, z0: 0, x1: 25, z1: 20.5, cls: 'branch' };
  assert.ok(near(facing(plot, [up]), Math.PI), 'lane ends at z0: faces -z');
  const right: Lane = { x0: 50, z0: 25, x1: 29.5, z1: 25, cls: 'branch' };
  assert.ok(near(facing(plot, [right]), Math.PI / 2), 'lane ends at x1: faces +x');
  // A road turning a corner 0.2 m off the plot's side, nearer its edge than the door's stub end (the right-angle roads
  // run along plots, on whole metres), is not its door.
  const past: Lane = { x0: 30.2, z0: 10, x1: 30.2, z1: 28, cls: 'branch' };
  assert.ok(near(facing(plot, [past, up]), Math.PI), 'a corner beside the plot does not turn it');
  assert.ok(near(facing(plot, []), 0), 'no lane: faces +z');
  assert.ok(near(yawOf(kind('house'), 25, 25, 0, { patches: [plot], lanes: [up] }), Math.PI), 'the house on it too');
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
        if (b.i <= a.i || Math.hypot(b.x - a.x, b.z - a.z) > 4.5) continue;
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
