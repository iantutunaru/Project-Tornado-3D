// The map's rules (docs/research/map-rules.md) as checks, for the tests only: each returns what breaks it. farmMap.test.ts
// shows each of them failing on the old placement; place.test.ts runs them on the Farm's ten rows.
import { EDGE_GAP, GARDEN, HOUSE_SETBACK, RING_IN, ROAD_WIDTH, roadRect, SETBACK, STRIP, WINDBREAK, type FarmMap, type Plot } from './farmMap.ts';
import type { PatchType } from './levels.ts';
import type { Rect } from './roads.ts';

/** A map as the checks read it: farmMap()'s, or a row's layout, whose plots have no lot and no holding. */
export type MapView = Pick<FarmMap, 'lanes'> & {
  half: number; woods?: boolean; windbreak?: readonly Rect[]; plots: readonly (Omit<Plot, 'lot' | 'holding'> & { lot?: number; holding?: number })[];
};

export const isField = (p: { type: PatchType }) => p.type === 'field' || p.type === 'fencedField';
export const name = (p: Rect & { type: PatchType }) => `${p.type} at ${((p.x0 + p.x1) / 2).toFixed(0)}, ${((p.z0 + p.z1) / 2).toFixed(0)}`;
/** Metres between two rectangles (0 when they touch or overlap). */
export const gap = (a: Rect, b: Rect) => Math.hypot(Math.max(a.x0 - b.x1, 0, b.x0 - a.x1), Math.max(a.z0 - b.z1, 0, b.z0 - a.z1));
const front = (p: Rect & { fx: number; fz: number }): Rect => ({
  x0: p.fx > 0 ? p.x1 : p.x0, x1: p.fx < 0 ? p.x0 : p.x1, z0: p.fz > 0 ? p.z1 : p.z0, z1: p.fz < 0 ? p.z0 : p.z1,
});
const size = (p: Rect & { fz: number }) => p.fz ? [p.x1 - p.x0, p.z1 - p.z0] : [p.z1 - p.z0, p.x1 - p.x0];

/** A plot's middle to the start, metres. */
const far = (p: Rect) => Math.hypot((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2);

/** M1: road A crosses the whole world through the start, and no road ends inside the world but on another road. */
export function m1(m: MapView): string[] {
  const out: string[] = [];
  if (!m.lanes.some((l) => l.z0 === 0 && l.z1 === 0 && Math.min(l.x0, l.x1) <= -m.half && Math.max(l.x0, l.x1) >= m.half)) out.push('no road across the world at the start');
  for (const l of m.lanes) for (const [x, z] of [[l.x0, l.z0], [l.x1, l.z1]]) {
    if (Math.max(Math.abs(x), Math.abs(z)) >= m.half) continue;
    if (!m.lanes.some((o) => o !== l && gap({ x0: x, x1: x, z0: z, z1: z }, roadRect(o)) === 0)) out.push(`a dead end at ${x}, ${z}`);
  }
  return out;
}
/** M2: every plot but the fields has its front 0.5 to 1 m from a road it faces; a holding's plots stand 0.5 m apart. */
export function m2(m: MapView): string[] {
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
/** M3: fields and plots cover 45% of the world or more (but in deep woods, TOR-T22-Q8, where they cover less), a field is a strip of 8 to 12 by 8 to 20 m. */
export function m3(m: MapView): string[] {
  const out: string[] = [];
  const cover = m.plots.reduce((a, p) => a + (p.x1 - p.x0) * (p.z1 - p.z0), 0) / (2 * m.half) ** 2;
  if (m.woods ? cover >= 0.45 : cover < 0.45) out.push(`plots and fields cover ${(100 * cover).toFixed(0)}% of the world`);
  for (const p of m.plots.filter(isField)) {
    const [w, d] = size(p);
    if (w < STRIP.wide[0] - 0.01 || w > STRIP.wide[1] + 0.01 || d < STRIP.deep[0] - 0.01 || d > STRIP.deep[1] + 0.01) out.push(`${name(p)} is ${w.toFixed(1)} by ${d.toFixed(1)} m`);
  }
  return out;
}
/** M5: the farmstead's front on road A's verge, centred on the start, its trail 0.5 m beside it; the windbreak along its
 * back and the left side of its holding, its full depth, on no road and no plot. */
export function m5(m: MapView): string[] {
  const f = m.plots.find((p) => p.type === 'farmstead')!;
  const out: string[] = [];
  if (Math.abs(f.x0 + f.x1) > 0.02) out.push('not centred on the start');
  if (Math.abs(f.z1 + ROAD_WIDTH.main / 2 + SETBACK) > 0.01) out.push(`its front ${-f.z1.toFixed(1)} m up`);
  for (const t of ['yard', 'machineYard']) if (!m.plots.some((p) => p.type === t && Math.abs(gap(p, f) - EDGE_GAP) < 0.01)) out.push(`no ${t} beside it`);
  const trees = m.windbreak ?? [];
  if (!trees.some((w) => w.x0 <= f.x0 && w.x1 >= f.x1 - 0.01 && Math.abs(f.z0 - EDGE_GAP - w.z1) < 0.01 && Math.abs(w.z1 - w.z0 - WINDBREAK) < 0.01)) out.push('no trees along its back');
  if (!trees.some((w) => w.x1 <= f.x0 - EDGE_GAP + 0.01 && w.z1 >= f.z1 - 0.01 && Math.abs(w.x1 - w.x0 - WINDBREAK) < 0.01)) out.push('no trees along its left side');
  for (const w of trees) {
    if (Math.max(-w.x0, w.x1, -w.z0, w.z1) > m.half - 1 + 0.01) out.push('trees past the edge');
    if (m.lanes.some((l) => gap(w, roadRect(l)) < EDGE_GAP - 0.01)) out.push('trees on a road');
    for (const p of m.plots) if (gap(w, p) < EDGE_GAP - 0.01) out.push(`trees on ${name(p)}`);
  }
  return out;
}
/** M6: the hamlet's houses on both sides of one road up the screen, a garden between neighbours. */
export function m6(m: MapView): string[] {
  const out: string[] = [];
  const h = m.plots.filter((p) => p.type === 'housePlot');
  if (h.some((p) => !p.fx) || new Set(h.map((p) => p.fx)).size !== 2) out.push('not both sides of a road up the screen');
  for (const s of [-1, 1]) {
    const row = h.filter((p) => p.fx === s).sort((a, b) => a.z0 - b.z0);
    for (let k = 1; k < row.length; k++) if (Math.abs(row[k].z0 - row[k - 1].z1 - GARDEN) > 0.01) out.push(`${(row[k].z0 - row[k - 1].z1).toFixed(1)} m between two houses`);
  }
  return out;
}

/** Every pair of plots, or a plot and a road, nearer than a hedge's room; every plot past the world's edge. */
export function crowded(m: MapView): string[] {
  const out: string[] = [];
  m.plots.forEach((p, i) => {
    if (Math.max(-p.x0, p.x1, -p.z0, p.z1) > m.half - 1 + 0.01) out.push(`${name(p)} past the edge`);
    for (const q of m.plots.slice(i + 1)) if (gap(p, q) < EDGE_GAP - 0.01) out.push(`${name(p)} and ${name(q)}`);
    for (const l of m.lanes) if (gap(p, roadRect(l)) < SETBACK - 0.01) out.push(`${name(p)} on a road`);
  });
  return out;
}

/** R2: the plots nearer the start than their ring, times the row's spread. */
export function inRing(plots: MapView['plots'], spread = 1): string[] {
  return plots.filter((p) => far(p) < RING_IN[p.type] * spread - 0.01).map(name);
}

/** M2: the holdings whose plots do not stand ever further from the start, in the order the row lists them (small to big). */
export function reversed(m: MapView): string[] {
  return [...new Set(m.plots.map((p) => p.holding ?? -1))].filter((id) => id > 0).flatMap((id) => {
    const h = m.plots.filter((p) => p.holding === id);
    return h.some((p, k) => k > 0 && far(p) < far(h[k - 1]) - 0.01) ? [`holding ${id}: ${h.map(name).join(', ')}`] : [];
  });
}
