// The rows through the map (TOR-T21): every Farm level keeps the map's rules with its real templates, and the things
// along the roads stand where TOR-T21-Q4 put them. The rules on hand-made rows: farmMap.test.ts. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ROAD_WIDTH, SETBACK } from './farmMap.ts';
import { KINDS, kindIndex } from './kinds.ts';
import { LEVELS, type LevelRow, type PatchSpec } from './levels.ts';
import { crowded, inRing, m1, m2, m3, m5, m6 } from './mapRules.ts';
import { layout, levelLayout, roadReach, validateRow, type Layout } from './place.ts';
import type { Rect } from './roads.ts';
import { radiusOf, TUNING } from './tuning.ts';

const all = LEVELS.map((row) => ({ row, L: levelLayout(row) }));
const inside = (q: Rect, x: number, z: number, pad = 0) => x > q.x0 - pad && x < q.x1 + pad && z > q.z0 - pad && z < q.z1 + pad;
/** A row's layout as the rules' checks read it. */
const view = (row: LevelRow, L: Layout) => ({ half: row.half, woods: row.woods, lanes: L.lanes, windbreak: L.windbreak, plots: L.patches });

test('on the Farm levels no plot is nearer another than a hedge or nearer a road than its verge', () => {
  for (const { row, L } of all) assert.deepEqual(crowded(view(row, L)), [], `level ${row.id}`);
  const { row, L } = all[0];
  assert.notDeepEqual(crowded({ ...view(row, L), plots: L.patches.map((p, i) => i ? p : { ...p, z0: p.z0 - 1 }) }), [], 'a plot moved a metre is found');
});

test('the Farm levels keep the map\'s rules with their real templates (M1, M2, M3, M5, M6, R2)', () => {
  for (const { row, L } of all) {
    const m = view(row, L);
    assert.deepEqual([m1, m2, m3].flatMap((check) => check(m)), [], `level ${row.id}`);
    if (row.patches.some((p) => p.type === 'farmstead')) assert.deepEqual(m5(m), [], `level ${row.id}`);
    if (row.patches.some((p) => p.at === 'hamlet')) assert.deepEqual(m6({ ...m, plots: m.plots.filter((p) => p.fx) }), [], `level ${row.id}`);
    // The plots the row puts near the start on purpose stand out of their rings: no more than those.
    const near = row.patches.filter((p) => p.at && p.at !== 'start').reduce((n, p) => n + (p.n ?? 1), 0) + row.patches.filter((p) => p.type === 'farmstead').length;
    const early = inRing(m.plots, row.spread);
    assert.ok(early.length <= near, `level ${row.id}: ${early.join(', ')}`);
  }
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

test('deep woods: no field but behind a plot, and the same row without them fills its roads (TOR-T22-Q8)', () => {
  const row = LEVELS.find((r) => r.woods)!;
  const cover = (L: Layout) => L.patches.reduce((a, p) => a + (p.x1 - p.x0) * (p.z1 - p.z0), 0) / (2 * row.half) ** 2;
  const [deep, open] = [levelLayout(row), levelLayout({ ...row, woods: false })];
  assert.ok(cover(deep) < 0.45 && cover(open) >= 0.45, `${cover(deep).toFixed(2)} and ${cover(open).toFixed(2)}`);
  assert.deepEqual(m3(view(row, deep)), []);
  assert.notDeepEqual(m3(view(row, open)), [], 'a woods row with its fields back is found');
});

/** The scarecrows that stand on no field. */
const astrayCrows = (L: Layout) => L.objects.filter((o) => KINDS[o.kind].id === 'scarecrow'
  && !L.patches.some((p) => p.type === 'field' && inside(p, o.x, o.z)));
test('every scarecrow stands in a field, none on a stony yard (TOR-T22-Q9, Q12)', () => {
  const crows = (L: Layout) => L.objects.filter((o) => KINDS[o.kind].id === 'scarecrow').length;
  for (const { row, L } of all) {
    assert.equal(astrayCrows(L).length, 0, `level ${row.id}`);
    if (row.id === 2 || row.id > 3) assert.ok(crows(L) > 0, `level ${row.id} has one`);
    for (const p of L.patches) assert.ok(crows({ ...L, objects: L.objects.filter((o) => inside(p, o.x, o.z)) }) <= 1, `level ${row.id}: one a field at most`);
  }
  // Level 2 with every yard asking for one and no field but the start's: they stay on the yards, and the check finds them.
  const row = LEVELS[1];
  const crowded = (spec: PatchSpec): PatchSpec => (spec.type === 'yard' ? { ...spec, with: { ...spec.with, scarecrow: [1, 1] } } : spec);
  const noField = layout({ ...row, patches: row.patches.filter((p) => p.type !== 'field' || p.at === 'start').map(crowded), holdings: row.holdings!.map((h) => h.map(crowded)) });
  assert.equal(astrayCrows(noField).length, 3);
});

/** The share of a layout's empty fields that grow `kind`. */
const share = (L: Layout, kind: string) => {
  const whole = L.patches.filter((p) => p.fill && p.fill.x0 === p.x0 && p.fill.x1 === p.x1 && p.fill.z0 === p.z0 && p.fill.z1 === p.z1);
  return whole.filter((p) => p.fill!.kind === kind).length / whole.length;
};
test('a level with a favourite grows it on more than half its empty fields (TOR-T22-Q7)', () => {
  for (const { row, L } of all) {
    const top = Object.entries(row.grows ?? {}).find(([, w]) => w > 1)?.[0];
    if (top) assert.ok(share(L, top) > 0.5, `level ${row.id}: ${top} on ${(100 * share(L, top)).toFixed(0)}%`);
  }
  const row = LEVELS.find((r) => r.id === 14)!;
  assert.ok(share(levelLayout({ ...row, grows: undefined }), 'corn') < 0.5, 'without the mix there is no favourite');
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
  assert.deepEqual(crowded(view(row, L)), []);
  assert.ok(L.objects.some((o) => o.kind === kindIndex('greenhouse')));
});
