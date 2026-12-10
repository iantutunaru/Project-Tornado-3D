// The rows through the map (TOR-T21): every Farm level keeps the map's rules with its real templates, and the things
// along the roads stand where TOR-T21-Q4 put them. The rules on hand-made rows: farmMap.test.ts. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { EDGE_GAP, ROAD_WIDTH, roadRect, SETBACK } from './farmMap.ts';
import { KINDS, kindIndex } from './kinds.ts';
import { LEVELS, type LevelRow, type PatchSpec } from './levels.ts';
import { layout, levelLayout, roadReach, validateRow, type Layout } from './place.ts';
import type { Rect } from './roads.ts';
import { radiusOf, TUNING } from './tuning.ts';

const all = LEVELS.map((row) => ({ row, L: levelLayout(row) }));
const inside = (q: Rect, x: number, z: number, pad = 0) => x > q.x0 - pad && x < q.x1 + pad && z > q.z0 - pad && z < q.z1 + pad;
const gap = (a: Rect, b: Rect) => Math.hypot(Math.max(a.x0 - b.x1, 0, b.x0 - a.x1), Math.max(a.z0 - b.z1, 0, b.z0 - a.z1));

/** Plots nearer each other than a hedge, or nearer a road than the verge. */
function crowded(L: Pick<Layout, 'patches' | 'lanes'>): string[] {
  const out: string[] = [];
  L.patches.forEach((p, i) => {
    for (const q of L.patches.slice(i + 1)) if (gap(p, q) < EDGE_GAP - 0.01) out.push(`${p.type} and ${q.type}`);
    for (const l of L.lanes) if (gap(p, roadRect(l)) < SETBACK - 0.01) out.push(`${p.type} on a road`);
  });
  return out;
}
test('on the ten Farm levels no plot is nearer another than a hedge or nearer a road than its verge', () => {
  for (const { row, L } of all) assert.deepEqual(crowded(L), [], `level ${row.id}`);
  const L = all[0].L;
  assert.notDeepEqual(crowded({ ...L, patches: L.patches.map((p, i) => i ? p : { ...p, z0: p.z0 - 1 }) }), [], 'a plot moved a metre is found');
});

test('every patch of a row stands on the ground once, with what its template holds', () => {
  for (const { row, L } of all) {
    const want: Record<string, number> = {};
    for (const p of [...row.patches, ...(row.holdings ?? []).flat()]) want[p.type] = (want[p.type] ?? 0) + (p.n ?? 1);
    const got: Record<string, number> = {};
    for (const p of L.patches) if (!p.fill || p.fill.z1 - p.fill.z0 < p.z1 - p.z0 || p.fill.x1 - p.fill.x0 < p.x1 - p.x0) got[p.type] = (got[p.type] ?? 0) + 1;
    assert.deepEqual(got, want, `level ${row.id}`);
  }
});

/** The things of a layout standing in its corn, wheat or furrows, where the saucer could not see them. */
const inFill = (L: Pick<Layout, 'objects' | 'patches'>) => L.objects.filter((o) => L.patches.some((p) => p.fill && inside(p.fill, o.x, o.z)));
test('nothing to lift stands in what the beam cannot lift (TOR-T21-Q1, Q5)', () => {
  for (const { row, L } of all) {
    assert.deepEqual(inFill(L).map((o) => KINDS[o.kind].id), [], `level ${row.id}`);
    assert.ok(L.patches.some((p) => p.fill?.kind === 'corn'), `level ${row.id}: some corn`);
  }
  const L = all[0].L;
  const f = L.patches.find((p) => p.fill)!.fill!;
  assert.equal(inFill({ patches: L.patches, objects: [{ kind: 0, x: (f.x0 + f.x1) / 2, z: (f.z0 + f.z1) / 2 }] }).length, 1, 'a thing put in the corn is found');
});

/** The lane things off the verges (a cart: off the road), past the last plot with things, or short of the row's count. */
function astray(row: LevelRow, L: Layout, objects = L.objects): string[] {
  const out: string[] = [];
  // A plot with things is one not filled edge to edge.
  const plots = L.patches.map((p) => ({ ...p, lot: p.fill && p.fill.x0 === p.x0 && p.fill.x1 === p.x1 && p.fill.z0 === p.z0 && p.fill.z1 === p.z1 ? -1 : 0 }));
  const counts: Record<string, number> = {};
  for (const o of objects.slice(L.laneFrom)) {
    const id = KINDS[o.kind].id;
    counts[id] = (counts[id] ?? 0) + 1;
    const off = radiusOf(TUNING, o.kind) > SETBACK ? () => 0 : (w: number) => w / 2 + SETBACK / 2;
    const ok = L.lanes.some((l) => {
      const across = l.z0 === l.z1;
      const reach = roadReach(l, plots);
      const [along, from] = across ? [o.x, o.z - l.z0] : [o.z, o.x - l.x0];
      return reach && Math.abs(Math.abs(from) - off(ROAD_WIDTH[l.cls])) < 0.01 && along >= reach[0] - 0.01 && along <= reach[1] + 0.01;
    });
    if (!ok) out.push(`${id} at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`);
  }
  for (const [id, n] of Object.entries(row.laneThings ?? {})) if (counts[id] !== n) out.push(`${counts[id]} ${id} of ${n}`);
  return out;
}
test('the lane things stand on both verges no further than the last plot with things, carts on the road (TOR-T21-Q4)', () => {
  for (const { row, L } of all) {
    assert.deepEqual(astray(row, L), [], `level ${row.id}`);
    const sides = new Set(L.objects.slice(L.laneFrom).filter((o) => Math.abs(Math.abs(o.z) - 2.25) < 0.01).map((o) => Math.sign(o.z)));
    assert.equal(sides.size, 2, `level ${row.id}: both verges of the road through the start`);
  }
  // Level 5's farms end well short of the world's edge on the right.
  const { row, L } = all[4];
  const past = Math.max(...L.patches.filter((p) => !p.fill || p.type === 'fencedField').map((p) => p.x1)) + 5;
  assert.ok(past < row.half, 'there is road past the last plot');
  const moved = L.objects.map((o, i) => i === L.laneFrom ? { ...o, x: past, z: 2.25 } : o);
  assert.equal(astray(row, L, moved).length, 1, 'one moved past the last plot is found');
});

test('a row whose roads cannot hold its lane things fails, as a short goal does (TOR-T12 chat 27)', () => {
  assert.throws(() => levelLayout({ ...LEVELS[0], laneThings: { bucket: 2000 } }), /lane things of kind bucket, the lanes hold \d+/);
});

test('a row that places a patch nowhere, or two things up the screen, is refused', () => {
  const yard: PatchSpec = { type: 'yard' };
  const errs = (over: Partial<LevelRow>) => validateRow({ ...LEVELS[5], ...over }).join('; ');
  for (const row of LEVELS) assert.deepEqual(validateRow(row), [], `level ${row.id}`);
  assert.match(errs({ patches: [...LEVELS[5].patches, yard] }), /a yard in no holding/);
  assert.match(errs({ holdings: [[{ type: 'field' }]] }), /a field in a holding/);
  assert.match(errs({ patches: [...LEVELS[5].patches, { type: 'yard', at: 'up' }] }), /one thing only/);
  assert.match(errs({ roads: [90] }), /past the world's edge/);
});

test('roads and holdings take more than the Farm uses: two roads up the screen, farms on each', () => {
  const row: LevelRow = {
    ...LEVELS[0], half: 70, roads: [-35, 35], holdings: [[{ type: 'yard' }, { type: 'housePlot' }], [{ type: 'yard', n: 2 }], [{ type: 'greenhouseRow' }]],
  };
  const L = layout(row);
  assert.equal(L.lanes.length, 3);
  assert.deepEqual(crowded(L), []);
  assert.ok(L.objects.some((o) => o.kind === kindIndex('greenhouse')));
});
