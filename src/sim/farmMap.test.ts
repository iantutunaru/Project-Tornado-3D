// The map's rules (docs/research/map-rules.md, M1, M2, M3, M5, M6 and R2; M8 holds by the types: every rectangle and road lies on the axes) on two hand-made rows, a landmark level and
// a hamlet. Each rule is a check that returns what breaks it (mapRules.ts); it must find nothing on farmMap()'s map and something on
// the same row as the ring scatter placed it before TOR-T21 (fixtures/farm-map-old.json, frozen at commit aa2b728).
// Run: npm test.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { EDGE_GAP, farmMap, fillers, type Lot, type LotRole } from './farmMap.ts';
import type { PatchType } from './levels.ts';
import { crowded, gap, inRing, m1, m2, m3, m5, m6, name, reversed, type MapView } from './mapRules.ts';
import { rng } from './rng.ts';

/** The templates' footprints at scale C, their margin included (place.ts). */
const SIZE: Record<PatchType, [number, number]> = {
  field: [9.5, 8], fencedField: [9.5, 9], yard: [12.5, 11.3], machineYard: [17, 11], housePlot: [19.1, 13.9],
  greenhouseRow: [22, 11.5], farmstead: [32.2, 23],
};
const lot = (type: PatchType, role: LotRole, holding?: number): Lot => ({ type, role, w: SIZE[type][0], d: SIZE[type][1], holding });
const LANDMARK = {
  half: 60, roads: [38], lots: [lot('field', 'start'), lot('farmstead', 'farmstead'), lot('machineYard', 'trail'), lot('yard', 'trail'),
    lot('yard', 'holding', 1), lot('housePlot', 'holding', 1), lot('yard', 'holding', 2), lot('machineYard', 'holding', 2),
    lot('housePlot', 'holding', 3), lot('field', 'field'), lot('field', 'field'), lot('field', 'field')],
};
const HAMLET = {
  half: 69, lots: [lot('field', 'start'), ...Array.from({ length: 5 }, () => lot('housePlot', 'hamlet')),
    lot('yard', 'holding', 1), lot('machineYard', 'holding', 1), lot('field', 'field'), lot('field', 'field')],
};
const now = { landmark: { half: 60, ...farmMap(LANDMARK, rng(5)) } as MapView, hamlet: { half: 69, ...farmMap(HAMLET, rng(6)) } as MapView };
const old = JSON.parse(readFileSync(new URL('./fixtures/farm-map-old.json', import.meta.url), 'utf8')) as typeof now;

const RULES: [string, (m: MapView) => string[], ('landmark' | 'hamlet')[]][] = [
  ['M1 roads first', m1, ['landmark', 'hamlet']], ['M2 plots line the roads', m2, ['landmark', 'hamlet']],
  ['M3 fields fill the land', m3, ['landmark', 'hamlet']], ['M5 the farmstead across road A', m5, ['landmark']],
  ['M6 the hamlet is a string of houses', m6, ['hamlet']],
];
for (const [title, check, rows] of RULES) {
  test(`${title}: the new map keeps it, the old placement breaks it`, () => {
    for (const k of rows) {
      assert.deepEqual(check(now[k]), [], `${k}, new`);
      assert.notDeepEqual(check(old[k]), [], `${k}, old: the check finds nothing`);
    }
  });
}

test('no two plots nearer than a hedge, none on a road or past the edge; a plot moved 1 m is found', () => {
  for (const m of Object.values(now)) {
    assert.deepEqual(crowded(m), []);
    const moved = { ...m, plots: m.plots.map((p, i) => i ? p : { ...p, z0: p.z0 - 1, z1: p.z1 - 1 }) };
    assert.notDeepEqual(crowded(moved), []);
  }
});

test('R2: a holding keeps its rings, and with no ring to keep it would stand nearer', () => {
  const ring = (m: MapView) => inRing(m.plots.filter((p) => (p.holding ?? -1) > 0));
  for (const m of Object.values(now)) assert.deepEqual(ring(m), []);
  const near = farmMap({ half: 60, spread: 0, lots: [lot('field', 'start'), lot('housePlot', 'holding', 1)] }, rng(5));
  assert.notDeepEqual(ring({ half: 60, ...near }), []);
});

test('M2: a plot of a holding moved 1 m from its neighbour is found', () => {
  for (const m of Object.values(now)) {
    const k = m.plots.findIndex((p, i) => (p.holding ?? -1) > 0 && m.plots[i - 1]?.holding === p.holding);
    const [dx, dz] = m.plots[k].fz ? [1, 0] : [0, 1];
    const moved = { ...m, plots: m.plots.map((p, i) => i === k ? { ...p, x0: p.x0 + dx, x1: p.x1 + dx, z0: p.z0 + dz, z1: p.z1 + dz } : p) };
    assert.match(m2(moved).join('; '), /m from its holding/);
  }
});

/** A crowded row whose last holding the placement before TOR-T21's read laid big to small, its free end being the far one. */
const FULL: [PatchType, number][] = [['yard', 1], ['machineYard', 1], ['housePlot', 1], ['yard', 2], ['machineYard', 2], ['housePlot', 2],
  ['machineYard', 3], ['greenhouseRow', 3], ['machineYard', 4], ['greenhouseRow', 4], ['yard', 5], ['machineYard', 5], ['housePlot', 5]];
test('M2: a holding runs small to big away from the start, or the row is refused', () => {
  const spec = (more: [PatchType, number][]) => ({ half: 58, roads: [20], lots: [lot('field', 'start'), ...[...FULL, ...more].map(([t, h]) => lot(t, 'holding', h))] });
  for (const m of [...Object.values(now), { half: 58, ...farmMap(spec([]), rng(58)) }]) assert.deepEqual(reversed(m), []);
  assert.throws(() => farmMap(spec([['machineYard', 6], ['greenhouseRow', 6]]), rng(58)), /no room for the holding machineYard, greenhouseRow/);
  const m = now.landmark;
  assert.equal(reversed({ ...m, plots: [...m.plots].reverse() }).length, 2, 'the two holdings of more than one plot, turned round, are found');
});

test('M5: a windbreak moved off its place is found; a road through it refuses the row', () => {
  const m = now.landmark;
  const moved = { ...m, windbreak: m.windbreak!.map((w) => ({ ...w, x0: w.x0 + 5, x1: w.x1 + 5 })) };
  assert.match(m5(moved).join('; '), /trees on machineYard/);
  assert.match(m5({ ...m, windbreak: m.windbreak!.slice(0, 1) }).join('; '), /left side/);
  assert.match(m5({ ...m, windbreak: [] }).join('; '), /along its back/);
  assert.throws(() => farmMap({ ...LANDMARK, roads: [-38.5] }, rng(5)), /no room for the windbreak/);
});

test('every lot gets one plot of its type, the row\'s fields the strips nearest the start; a world too small throws', () => {
  for (const [spec, m] of [[LANDMARK, now.landmark], [HAMLET, now.hamlet]] as const) {
    spec.lots.forEach((l, i) => assert.deepEqual(m.plots.filter((p) => p.lot === i).map((p) => p.type), [l.type], `lot ${i}`));
  }
  assert.throws(() => farmMap({ ...LANDMARK, half: 30, roads: [] }, rng(5)), /no room/);
});

test('the same spec and seed give the same map', () => {
  assert.deepEqual(farmMap(LANDMARK, rng(5)), farmMap(LANDMARK, rng(5)));
});

test('every field with nothing to lift grows something, all three kinds on a map, neighbours rarely the same (TOR-T21-Q5)', () => {
  const { plots } = farmMap(LANDMARK, rng(5));
  const grows = fillers(plots, rng(1));
  plots.forEach((p, i) => assert.equal(grows[i] !== null, p.lot === -1, name(p)));
  assert.equal(new Set(grows.filter(Boolean)).size, 3);
  /** The share of touching pairs of such fields that grow the same. */
  const same = (g: readonly (string | null)[]) => {
    const pairs = plots.flatMap((p, i) => plots.flatMap((q, k) => k > i && g[i] && g[k] && gap(p, q) < EDGE_GAP + 0.01 ? [g[i] === g[k]] : []));
    return pairs.filter(Boolean).length / pairs.length;
  };
  assert.ok(same(grows) < 0.25, `${(100 * same(grows)).toFixed(0)}% of neighbours the same`);
  assert.ok(same(grows.map((g) => g && 'corn')) > 0.25, 'corn everywhere is found');
});

test('a level grows its own mix: the heavy weight most, nothing off the list; the plain list is the patchwork (TOR-T22-Q7)', () => {
  const { plots } = farmMap(LANDMARK, rng(5));
  const count = (g: readonly (string | null)[], f: string) => g.filter((k) => k === f).length;
  for (let seed = 1; seed <= 20; seed++) {
    const g = fillers(plots, rng(seed), { orchard: 3, corn: 1, wheat: 1 });
    assert.equal(count(g, 'bare'), 0);
    assert.ok(count(g, 'orchard') > count(g, 'corn') && count(g, 'orchard') > count(g, 'wheat'), `seed ${seed}: ${g.join(' ')}`);
    assert.deepEqual(fillers(plots, rng(seed)), fillers(plots, rng(seed), { corn: 1, wheat: 1, bare: 1 }));
    assert.equal(count(fillers(plots, rng(seed)), 'orchard'), 0, 'levels 1 to 10 grow no orchard');
  }
});
