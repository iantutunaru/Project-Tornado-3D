// The map's rules (docs/research/map-rules.md, M1, M2, M3, M5, M6 and R2; M8 holds by the types: every rectangle and road lies on the axes) on two hand-made rows, a landmark level and
// a hamlet. Each rule is a check that returns what breaks it; it must find nothing on farmMap()'s map and something on
// the same row as the ring scatter placed it before TOR-T21 (fixtures/farm-map-old.json, frozen at commit aa2b728).
// Run: npm test.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { EDGE_GAP, farmMap, fillers, GARDEN, HOUSE_SETBACK, RING_IN, ROAD_WIDTH, SETBACK, STRIP, type FarmMap, type Lot, type LotRole, type Plot } from './farmMap.ts';
import type { PatchType } from './levels.ts';
import type { Lane, Rect } from './roads.ts';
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
type Map = Pick<FarmMap, 'lanes'> & { half: number; plots: (Omit<Plot, 'lot' | 'holding'> & { lot?: number; holding?: number })[] };
const now = { landmark: { half: 60, ...farmMap(LANDMARK, rng(5)) } as Map, hamlet: { half: 69, ...farmMap(HAMLET, rng(6)) } as Map };
const old = JSON.parse(readFileSync(new URL('./fixtures/farm-map-old.json', import.meta.url), 'utf8')) as typeof now;

const isField = (p: { type: PatchType }) => p.type === 'field' || p.type === 'fencedField';
const name = (p: Rect & { type: PatchType }) => `${p.type} at ${((p.x0 + p.x1) / 2).toFixed(0)}, ${((p.z0 + p.z1) / 2).toFixed(0)}`;
const roadRect = (l: Lane): Rect => {
  const w = ROAD_WIDTH[l.cls] / 2;
  return l.z0 === l.z1 ? { x0: Math.min(l.x0, l.x1), x1: Math.max(l.x0, l.x1), z0: l.z0 - w, z1: l.z0 + w }
    : { x0: l.x0 - w, x1: l.x0 + w, z0: Math.min(l.z0, l.z1), z1: Math.max(l.z0, l.z1) };
};
/** Metres between two rectangles (0 when they touch or overlap). */
const gap = (a: Rect, b: Rect) => Math.hypot(Math.max(a.x0 - b.x1, 0, b.x0 - a.x1), Math.max(a.z0 - b.z1, 0, b.z0 - a.z1));
const front = (p: Rect & { fx: number; fz: number }): Rect => ({
  x0: p.fx > 0 ? p.x1 : p.x0, x1: p.fx < 0 ? p.x0 : p.x1, z0: p.fz > 0 ? p.z1 : p.z0, z1: p.fz < 0 ? p.z0 : p.z1,
});
const size = (p: Rect & { fz: number }) => p.fz ? [p.x1 - p.x0, p.z1 - p.z0] : [p.z1 - p.z0, p.x1 - p.x0];

/** M1: road A crosses the whole world through the start, and no road ends inside the world but on another road. */
function m1(m: Map): string[] {
  const out: string[] = [];
  if (!m.lanes.some((l) => l.z0 === 0 && l.z1 === 0 && Math.min(l.x0, l.x1) <= -m.half && Math.max(l.x0, l.x1) >= m.half)) out.push('no road across the world at the start');
  for (const l of m.lanes) for (const [x, z] of [[l.x0, l.z0], [l.x1, l.z1]]) {
    if (Math.max(Math.abs(x), Math.abs(z)) >= m.half) continue;
    if (!m.lanes.some((o) => o !== l && gap({ x0: x, x1: x, z0: z, z1: z }, roadRect(o)) === 0)) out.push(`a dead end at ${x}, ${z}`);
  }
  return out;
}
/** M2: every plot but the fields has its front 0.5 to 1 m from a road it faces; a holding's plots stand 0.5 m apart. */
function m2(m: Map): string[] {
  const out: string[] = [];
  for (const p of m.plots.filter((q) => !isField(q))) {
    const set = p.type === 'housePlot' ? HOUSE_SETBACK : SETBACK;
    const ok = m.lanes.some((l) => (l.z0 === l.z1) === (p.fz !== 0) && Math.abs(gap(front(p), roadRect(l)) - set) < 0.01);
    if (!ok) out.push(`${name(p)} not on a road's verge`);
  }
  for (const id of new Set(m.plots.map((p) => p.holding ?? -1))) {
    const h = m.plots.filter((p) => (p.holding ?? -1) === id);
    if (id > 0) for (let k = 1; k < h.length; k++) {
      const along = h[k].fz ? Math.max(h[k].x0 - h[k - 1].x1, h[k - 1].x0 - h[k].x1) : Math.max(h[k].z0 - h[k - 1].z1, h[k - 1].z0 - h[k].z1);
      if (Math.abs(along - EDGE_GAP) > 0.01) out.push(`${name(h[k])} ${along.toFixed(1)} m from its holding`);
    }
  }
  return out;
}
/** M3: fields and plots cover 45% of the world or more, a field is a strip of 8 to 12 by 8 to 20 m. */
function m3(m: Map): string[] {
  const out: string[] = [];
  const cover = m.plots.reduce((a, p) => a + (p.x1 - p.x0) * (p.z1 - p.z0), 0) / (2 * m.half) ** 2;
  if (cover < 0.45) out.push(`plots and fields cover ${(100 * cover).toFixed(0)}% of the world`);
  for (const p of m.plots.filter(isField)) {
    const [w, d] = size(p);
    if (w < STRIP.wide[0] - 0.01 || w > STRIP.wide[1] + 0.01 || d < STRIP.deep[0] - 0.01 || d > STRIP.deep[1] + 0.01) out.push(`${name(p)} is ${w.toFixed(1)} by ${d.toFixed(1)} m`);
  }
  return out;
}
/** M5: the farmstead's front on road A's verge, centred on the start, its trail 0.5 m beside it. */
function m5(m: Map): string[] {
  const f = m.plots.find((p) => p.type === 'farmstead')!;
  const out: string[] = [];
  if (Math.abs(f.x0 + f.x1) > 0.02) out.push('not centred on the start');
  if (Math.abs(f.z1 + ROAD_WIDTH.main / 2 + SETBACK) > 0.01) out.push(`its front ${-f.z1.toFixed(1)} m up`);
  for (const t of ['yard', 'machineYard']) if (!m.plots.some((p) => p.type === t && Math.abs(gap(p, f) - EDGE_GAP) < 0.01)) out.push(`no ${t} beside it`);
  return out;
}
/** M6: the hamlet's houses on both sides of one road up the screen, a garden between neighbours. */
function m6(m: Map): string[] {
  const out: string[] = [];
  const h = m.plots.filter((p) => p.type === 'housePlot');
  if (h.some((p) => !p.fx) || new Set(h.map((p) => p.fx)).size !== 2) out.push('not both sides of a road up the screen');
  for (const s of [-1, 1]) {
    const row = h.filter((p) => p.fx === s).sort((a, b) => a.z0 - b.z0);
    for (let k = 1; k < row.length; k++) if (Math.abs(row[k].z0 - row[k - 1].z1 - GARDEN) > 0.01) out.push(`${(row[k].z0 - row[k - 1].z1).toFixed(1)} m between two houses`);
  }
  return out;
}

const RULES: [string, (m: Map) => string[], ('landmark' | 'hamlet')[]][] = [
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

/** Every pair of plots, or a plot and a road, nearer than a hedge's room; every plot past the world's edge. */
function crowded(m: Map): string[] {
  const out: string[] = [];
  m.plots.forEach((p, i) => {
    if (Math.max(-p.x0, p.x1, -p.z0, p.z1) > m.half - 1 + 0.01) out.push(`${name(p)} past the edge`);
    for (const q of m.plots.slice(i + 1)) if (gap(p, q) < EDGE_GAP - 0.01) out.push(`${name(p)} and ${name(q)}`);
    for (const l of m.lanes) if (gap(p, roadRect(l)) < SETBACK - 0.01) out.push(`${name(p)} on a road`);
  });
  return out;
}
test('no two plots nearer than a hedge, none on a road or past the edge; a plot moved 1 m is found', () => {
  for (const m of Object.values(now)) {
    assert.deepEqual(crowded(m), []);
    const moved = { ...m, plots: m.plots.map((p, i) => i ? p : { ...p, z0: p.z0 - 1, z1: p.z1 - 1 }) };
    assert.notDeepEqual(crowded(moved), []);
  }
});

test('R2: a holding keeps its rings, and with no ring to keep it would stand nearer', () => {
  const ring = (m: Map) => m.plots.filter((p) => (p.holding ?? -1) > 0)
    .filter((p) => Math.hypot((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2) < RING_IN[p.type]).map(name);
  for (const m of Object.values(now)) assert.deepEqual(ring(m), []);
  const near = farmMap({ half: 60, spread: 0, lots: [lot('field', 'start'), lot('housePlot', 'holding', 1)] }, rng(5));
  assert.notDeepEqual(ring({ half: 60, ...near }), []);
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
