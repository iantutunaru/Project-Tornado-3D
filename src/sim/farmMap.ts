// The Farm's map from above (docs/research/map-rules.md, M1 to M3, M5, M6, M8; TOR-T17, TOR-T21): the roads first, the
// plots along them, then fields over the land that is left. It knows footprints only: place.ts turns a row into lots
// (their sizes from its templates) and puts the things on the plots this gives back. Same input, same map.
// Order: the start field, the farmstead and its trail or the patch up the screen, the hamlet, the holdings as listed
// (each to the free frontage nearest the start that keeps its rings, R2), the strips along the roads, the strips
// behind every plot, then the row's own fields take the strips nearest the start.
// Coordinates as in place.ts: x across the screen, z down it; the saucer starts at (0, 0), over the middle of road A
// (TOR-T21-Q2).
import type { PatchType } from './levels.ts';
import type { Lane, LaneClass, Rect } from './roads.ts';
import type { Rng } from './rng.ts';

/** A road's width by class, metres (the view paints the same, src/view/groundPaint.ts). */
export const ROAD_WIDTH: Readonly<Record<LaneClass, number>> = { main: 4, branch: 3 };
/** From a road's edge to a plot's front (M2), metres; a house plot stands back further. */
export const SETBACK = 0.5;
export const HOUSE_SETBACK = 1;
/** Between two plots of one holding, and between two strips: a hedge's room (M2, M3), metres. */
export const EDGE_GAP = 0.5;
/** Between two houses of the hamlet (M6): a garden, metres. */
export const GARDEN = 3;
/** A field strip's width along the road, least and most, and its depth back from it (M3), metres. */
export const STRIP = { wide: [8, 12], deep: [8, 20] } as const;
/** The windbreak's depth behind and left of the farmstead (M5), metres. */
export const WINDBREAK = 3;
/** R2: how near the start a plot's centre may stand, metres (times the row's spread), so the next size is met as the
 * saucer steps up. The start field, the patch up the screen, the farmstead and its trail, and the hamlet are free. */
export const RING_IN: Readonly<Record<PatchType, number>> = {
  field: 0, fencedField: 0, yard: 8, machineYard: 16, housePlot: 24, greenhouseRow: 24, farmstead: 13,
};

export type LotRole = 'start' | 'up' | 'farmstead' | 'trail' | 'hamlet' | 'holding' | 'field';

/** A plot to place: its footprint along the road and back from it (a field's least; its strip is bigger). Lots of one
 * holding share its number and are listed small to big, the first nearest the start. */
export interface Lot { type: PatchType; w: number; d: number; role: LotRole; holding?: number }

/** A placed plot: its footprint, the way its front faces (a unit axis vector, toward its road), the lot it holds (-1: a
 * field with nothing to lift) and its holding (-1: none). */
export interface Plot extends Rect { type: PatchType; fx: number; fz: number; lot: number; holding: number }

export interface FarmMap { lanes: Lane[]; plots: Plot[]; windbreak: Rect[] }

export interface MapSpec {
  half: number;
  /** Where road B crosses road A (x, metres); none on a small world. */
  roads?: readonly number[];
  spread?: number;
  /** Deep woods (TOR-T22-Q8): no strips along the roads, only behind the plots, so the rest of the land is woods. */
  woods?: boolean;
  lots: readonly Lot[];
}

/** What grows on a field with nothing to lift (TOR-T21-Q5): corn, wheat, nothing yet (bare furrows), or fruit trees
 * (TOR-T22-Q1). */
export type Filler = 'corn' | 'wheat' | 'bare' | 'orchard';
/** How much of each a level grows, as weights: at 4 to 1 to 1 about two fields in three or more. */
export type Grows = Readonly<Partial<Record<Filler, number>>>;
/** What levels 1 to 10 grow, and every row that names nothing else. */
export const PATCHWORK: Grows = { corn: 1, wheat: 1, bare: 1 };

/** The strip of ground a road covers. */
export function roadRect(l: Lane): Rect {
  const w = ROAD_WIDTH[l.cls] / 2;
  return l.z0 === l.z1 ? { x0: Math.min(l.x0, l.x1), x1: Math.max(l.x0, l.x1), z0: l.z0 - w, z1: l.z0 + w }
    : { x0: l.x0 - w, x1: l.x0 + w, z0: Math.min(l.z0, l.z1), z1: Math.max(l.z0, l.z1) };
}

/** What each plot grows, by plot: one of `grows` on a field with nothing to lift, the one fewest of its neighbours grow
 * (ties drawn by weight; a kind of weight w may have w - 1 neighbours alike before they count), so the land reads as a
 * patchwork, or as mostly one thing; null on every other plot. */
export function fillers(plots: readonly Plot[], r: Rng, grows: Grows = PATCHWORK): (Filler | null)[] {
  const mix = (Object.entries(grows) as [Filler, number][]).filter(([, w]) => w > 0);
  const out: (Filler | null)[] = plots.map(() => null);
  const pad = EDGE_GAP + EPS;
  plots.forEach((p, i) => {
    if (p.lot !== -1) return;
    const near = plots.map((q, k) => p.x0 < q.x1 + pad && p.x1 > q.x0 - pad && p.z0 < q.z1 + pad && p.z1 > q.z0 - pad ? out[k] : null);
    const same = mix.map(([f, w]) => Math.max(0, near.filter((n) => n === f).length - (w - 1)));
    const open = mix.flatMap(([f, w], k) => same[k] === Math.min(...same) ? Array.from({ length: w }, () => f) : []);
    out[i] = open[Math.floor(r() * open.length)];
  });
  return out;
}

/** A road as the placement sees it: the axis it runs along, its middle, its ends and its half width. */
interface Road { axis: 'x' | 'z'; c: number; a: number; b: number; hw: number; cls: LaneClass }
interface Run { lo: number; hi: number; loHeld: boolean; hiHeld: boolean }

const EPS = 1e-6;

/** M1: road A across the screen through the start, road B up it at each crossing; with a hamlet, road B runs up from
 * road A through the start's column (a T). */
function skeleton(spec: MapSpec): Road[] {
  const h = spec.half;
  const hw = (c: LaneClass) => ROAD_WIDTH[c] / 2;
  const out: Road[] = [{ axis: 'x', c: 0, a: -h, b: h, hw: hw('main'), cls: 'main' }];
  for (const x of spec.roads ?? []) out.push({ axis: 'z', c: x, a: -h, b: h, hw: hw('branch'), cls: 'branch' });
  if (spec.lots.some((l) => l.role === 'hamlet')) out.push({ axis: 'z', c: 0, a: -h, b: 0, hw: hw('branch'), cls: 'branch' });
  return out;
}

/** The splits of a run of `len` metres into strips of STRIP.wide, EDGE_GAP apart; null when no number of them fits. */
function strips(len: number): number | null {
  const [lo, hi] = STRIP.wide;
  for (let k = Math.max(1, Math.ceil((len + EDGE_GAP) / (hi + EDGE_GAP) - EPS)); ; k++) {
    const w = (len - EDGE_GAP * (k - 1)) / k;
    if (w < lo - EPS) return null;
    if (w <= hi + EPS) return k;
  }
}

export function farmMap(spec: MapSpec, r: Rng): FarmMap {
  const edge = spec.half - 1;
  const roads = skeleton(spec);
  const plots: Plot[] = [];
  const windbreak: Rect[] = [];
  const lanes = roads.map((o): Lane => o.axis === 'x' ? { x0: o.a, z0: o.c, x1: o.b, z1: o.c, cls: o.cls }
    : { x0: o.c, z0: o.b, x1: o.c, z1: o.a, cls: o.cls });
  const roadRects = lanes.map(roadRect);

  /** The footprint from p0 to p1 along an axis, from `near` back `d` metres on side s of it. */
  const rectAt = (axis: 'x' | 'z', s: number, p0: number, p1: number, near: number, d: number): Rect => {
    const far = near + s * d;
    const lo = Math.min(near, far);
    const hi = Math.max(near, far);
    return axis === 'x' ? { x0: p0, x1: p1, z0: lo, z1: hi } : { x0: lo, x1: hi, z0: p0, z1: p1 };
  };
  const near = (o: Road, s: number, type: PatchType) => o.c + s * (o.hw + (type === 'housePlot' ? HOUSE_SETBACK : SETBACK));
  const hits = (q: Rect, o: Rect, pad: number) =>
    q.x0 < o.x1 + pad - EPS && q.x1 > o.x0 - pad + EPS && q.z0 < o.z1 + pad - EPS && q.z1 > o.z0 - pad + EPS;
  const free = (q: Rect) => q.x0 >= -edge - EPS && q.x1 <= edge + EPS && q.z0 >= -edge - EPS && q.z1 <= edge + EPS
    && ![...plots, ...roadRects, ...windbreak].some((o) => hits(q, o, EDGE_GAP));
  const put = (q: Rect, type: PatchType, o: { axis: 'x' | 'z' }, s: number, lot: number, holding = -1): Plot => {
    const p = { type, ...q, fx: o.axis === 'x' ? 0 : -s, fz: o.axis === 'x' ? -s : 0, lot, holding };
    plots.push(p);
    return p;
  };
  const must = (q: Rect, type: PatchType, o: Road, s: number, lot: number, holding = -1): Plot => {
    if (!free(q)) throw new Error(`no room for a ${type}`);
    return put(q, type, o, s, lot, holding);
  };
  const A = roads[0];
  const lots = spec.lots.map((l, i) => ({ ...l, i }));
  const by = (role: LotRole) => lots.filter((l) => l.role === role);

  for (const l of by('start')) {
    must(rectAt('x', 1, -l.w / 2, l.w / 2, near(A, 1, l.type), STRIP.deep[1]), l.type, A, 1, l.i);
  }
  for (const l of by('farmstead')) {
    // M5: across road A, centred on the start, the trail's patches beside it as one holding, the windbreak behind and
    // on the left.
    const q = must(rectAt('x', -1, -l.w / 2, l.w / 2, near(A, -1, l.type), l.d), l.type, A, -1, l.i, -2);
    let left = q.x0;
    let right = q.x1;
    by('trail').forEach((t, k) => {
      const p0 = k % 2 ? right + EDGE_GAP : left - EDGE_GAP - t.w;
      must(rectAt('x', -1, p0, p0 + t.w, near(A, -1, t.type), t.d), t.type, A, -1, t.i, -2);
      if (k % 2) right = p0 + t.w; else left = p0;
    });
    const trees: Rect[] = [{ x0: left - EDGE_GAP - WINDBREAK, x1: right, z0: q.z0 - EDGE_GAP - WINDBREAK, z1: q.z0 - EDGE_GAP },
      { x0: left - EDGE_GAP - WINDBREAK, x1: left - EDGE_GAP, z0: q.z0 - EDGE_GAP, z1: q.z1 }];
    if (!trees.every(free)) throw new Error('no room for the windbreak');
    windbreak.push(...trees);
  }
  for (const l of by('up')) must(rectAt('x', -1, -l.w / 2, l.w / 2, near(A, -1, l.type), l.d), l.type, A, -1, l.i);
  const hamlet = by('hamlet');
  if (hamlet.length) {
    const B = roads[roads.length - 1];
    const next = [-A.hw - SETBACK, -A.hw - SETBACK];
    for (const l of hamlet) {
      // The side whose houses reach least far takes the next one (ties: the left).
      const k = next[0] >= next[1] ? 0 : 1;
      const s = k ? 1 : -1;
      must(rectAt('z', s, next[k] - l.w, next[k], near(B, s, l.type), l.d), l.type, B, s, l.i, -3);
      next[k] -= l.w + GARDEN;
    }
  }

  /** The free runs along one side of a road for a plot `d` deep, each end marked when a holding stands there. */
  const runs = (axis: 'x' | 'z', s: number, from: number, d: number, p0 = -edge, p1 = edge): Run[] => {
    const band = rectAt(axis, s, p0, p1, from, d);
    const [b0, b1] = axis === 'x' ? [band.z0, band.z1] : [band.x0, band.x1];
    if (b0 < -edge - EPS || b1 > edge + EPS) return [];
    const taken = [...plots.map((q) => ({ q, held: q.holding !== -1 })), ...[...roadRects, ...windbreak].map((q) => ({ q, held: false }))]
      .filter(({ q }) => hits(band, q, EDGE_GAP))
      .map(({ q, held }) => ({ lo: (axis === 'x' ? q.x0 : q.z0) - EDGE_GAP, hi: (axis === 'x' ? q.x1 : q.z1) + EDGE_GAP, held }))
      .sort((a, b) => a.lo - b.lo);
    const out: Run[] = [];
    let at = p0;
    let held = false;
    for (const t of taken) {
      if (t.lo > at + EPS) out.push({ lo: at, hi: t.lo, loHeld: held, hiHeld: t.held });
      if (t.hi > at) { at = t.hi; held = t.held; }
    }
    if (at < p1 - EPS) out.push({ lo: at, hi: p1, loHeld: held, hiHeld: false });
    return out;
  };

  const spread = spec.spread ?? 1;
  for (const id of [...new Set(by('holding').map((l) => l.holding ?? -1))]) {
    const hold = by('holding').filter((l) => (l.holding ?? -1) === id);
    const width = hold.reduce((a, l) => a + l.w, 0) + EDGE_GAP * (hold.length - 1);
    const deep = Math.max(...hold.map((l) => l.d + HOUSE_SETBACK - SETBACK));
    let best: { dist: number; road: Road; s: number; rects: Rect[] } | null = null;
    for (const road of roads) for (const s of [-1, 1]) for (const run of runs(road.axis, s, near(road, s, 'yard'), deep, Math.max(-edge, road.a), Math.min(edge, road.b))) {
      for (const dir of [1, -1]) {
        // From the run's end, or from the start's own column where the run passes it, away from it.
        const anchors = [dir > 0 ? { p: run.lo, held: run.loHeld } : { p: run.hi, held: run.hiHeld }];
        if (run.lo < 0 && run.hi > 0) anchors.push({ p: 0, held: false });
        for (const a of anchors) for (let off = 0; ; off += 0.5) {
          const e = a.p + dir * off;
          if (dir > 0 ? e + width > run.hi + EPS : e - width < run.lo - EPS) break;
          // Beside its neighbour (never another holding), or far enough for whole strips between (M2, M3).
          if (off === 0 ? a.held : strips(off - EDGE_GAP) === null) continue;
          let p = e;
          const rects = hold.map((l) => {
            const q = rectAt(road.axis, s, Math.min(p, p + dir * l.w), Math.max(p, p + dir * l.w), near(road, s, l.type), l.d);
            p += dir * (l.w + EDGE_GAP);
            return q;
          });
          // Off its rings, and each lot no nearer the start than the one before it (M2, small to big away from the start).
          const mids = rects.map((q) => Math.hypot((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2));
          if (!rects.every((q, k) => mids[k] >= RING_IN[hold[k].type] * spread && (k === 0 || mids[k] >= mids[k - 1] - EPS) && free(q))) continue;
          const dist = Math.max(...mids);
          if (!best || dist < best.dist - EPS) best = { dist, road, s, rects };
          break;
        }
      }
    }
    if (!best) throw new Error(`no room for the holding ${hold.map((l) => l.type).join(', ')}`);
    best.rects.forEach((q, k) => put(q, hold[k].type, best.road, best.s, hold[k].i, id));
  }

  /** Strips over one free run, each as deep as the land lets it. */
  const fill = (axis: 'x' | 'z', s: number, from: number, run: { lo: number; hi: number }) => {
    const [lo, hi] = STRIP.wide;
    let len = run.hi - run.lo;
    if (len < lo - EPS) return;
    // A run no whole number of strips fills keeps its rest at the end away from the start.
    let k = strips(len);
    while (k === null) { len -= 0.5; k = strips(len); }
    let p = Math.abs(run.lo) <= Math.abs(run.hi) ? run.lo : run.hi - len;
    const w = (len - EDGE_GAP * (k - 1)) / k;
    const play = Math.min(w - lo, hi - w);
    let carry = 0;
    for (let i = 0; i < k; i++) {
      // Widths vary in pairs, one wider by what the next is narrower.
      const shift = i % 2 ? -carry : i + 1 < k ? (r() * 2 - 1) * play : 0;
      carry = i % 2 ? 0 : shift;
      const wide = w + shift;
      for (let d: number = STRIP.deep[1]; d >= STRIP.deep[0]; d -= 0.5) {
        const q = rectAt(axis, s, p, p + wide, from, d);
        if (!free(q)) continue;
        put(q, 'field', { axis }, s, -1);
        break;
      }
      p += wide + EDGE_GAP;
    }
  };
  if (!spec.woods) for (const road of roads) for (const s of [-1, 1]) {
    const from = near(road, s, 'field');
    for (const run of runs(road.axis, s, from, STRIP.deep[0], Math.max(-edge, road.a), Math.min(edge, road.b))) fill(road.axis, s, from, run);
  }
  for (const p of [...plots]) {
    const axis = p.fz ? 'x' : 'z';
    const s = -(p.fz || p.fx);
    const from = (axis === 'x' ? (s > 0 ? p.z1 : p.z0) : (s > 0 ? p.x1 : p.x0)) + s * EDGE_GAP;
    const [p0, p1] = axis === 'x' ? [p.x0, p.x1] : [p.z0, p.z1];
    for (const run of runs(axis, s, from, STRIP.deep[0], p0, p1)) fill(axis, s, from, run);
  }

  // The row's own fields: the strips whose front stands nearest the start.
  const front = (p: Plot) => Math.hypot(p.fx ? (p.fx > 0 ? p.x1 : p.x0) : (p.x0 + p.x1) / 2, p.fz ? (p.fz > 0 ? p.z1 : p.z0) : (p.z0 + p.z1) / 2);
  for (const l of by('field')) {
    const wide = (p: Plot) => p.fz ? p.x1 - p.x0 : p.z1 - p.z0;
    const deep = (p: Plot) => p.fz ? p.z1 - p.z0 : p.x1 - p.x0;
    const open = plots.filter((p) => p.lot === -1 && wide(p) >= l.w - EPS && deep(p) >= l.d - EPS);
    if (!open.length) throw new Error(`no strip for a ${l.type}`);
    const p = open.reduce((m, q) => front(q) < front(m) - EPS ? q : m);
    p.type = l.type;
    p.lot = l.i;
  }
  return { lanes, plots, windbreak };
}
