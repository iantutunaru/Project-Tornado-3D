// The re-laid lanes (TOR-T12-Q37 to Q39, Q46 to Q48): hand-placed plots for the router, then the Farm's ten levels.
// Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS } from './kinds.ts';
import { LEVELS } from './levels.ts';
import { levelLayout } from './place.ts';
import { routeLanes, TRUNK, type Door, type Lane, type Rect } from './roads.ts';

const square = (l: Lane) => l.x0 === l.x1 || l.z0 === l.z1;
const len = (l: Lane) => Math.abs(l.x1 - l.x0) + Math.abs(l.z1 - l.z0);
const inside = (r: Rect, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
/** Metres of the lanes inside a rectangle, sampled every 0.1 m. */
function under(lanes: readonly Lane[], r: Rect): number {
  let m = 0;
  for (const l of lanes) {
    const n = len(l);
    for (let s = 0.05; s < n; s += 0.1) if (inside(r, l.x0 + ((l.x1 - l.x0) * s) / n, l.z0 + ((l.z1 - l.z0) * s) / n)) m += 0.1;
  }
  return m;
}
/** A plot above the start whose front faces down the screen, its door just inside the front's middle. */
function plotUp(cx: number, z1: number, w = 6, d = 6): { rect: Rect; door: Door } {
  const rect = { x0: cx - w / 2, z0: z1 - d, x1: cx + w / 2, z1 };
  return { rect, door: { x: cx, z: z1 - 0.5, fx: 0, fz: 1, rect } };
}
/** Whether every door's end is joined to the start through the lanes' shared end points. */
function joined(lanes: readonly Lane[], doors: readonly Door[]): boolean {
  const k = (x: number, z: number) => `${x.toFixed(3)},${z.toFixed(3)}`;
  const adj = new Map<string, string[]>();
  const add = (a: string, b: string) => { adj.set(a, [...(adj.get(a) ?? []), b]); adj.set(b, [...(adj.get(b) ?? []), a]); };
  // A lane joins its two ends and every whole-metre point along it (a road may meet another mid-run).
  for (const l of lanes) {
    const pts = [k(l.x0, l.z0)];
    const n = Math.round(len(l));
    for (let s = 1; s < n; s++) pts.push(k(l.x0 + (Math.sign(l.x1 - l.x0) * s), l.z0 + (Math.sign(l.z1 - l.z0) * s)));
    pts.push(k(l.x1, l.z1));
    for (let i = 1; i < pts.length; i++) add(pts[i - 1], pts[i]);
  }
  const seen = new Set([k(0, 0)]);
  const q = [k(0, 0)];
  for (let i = 0; i < q.length; i++) for (const n of adj.get(q[i]) ?? []) if (!seen.has(n)) { seen.add(n); q.push(n); }
  return doors.every((d) => [...seen].some((s) => {
    const [x, z] = s.split(',').map(Number);
    return inside(d.rect, x, z);
  }));
}

test('a road goes round a plot in its way, square at every turn, and reaches the start', () => {
  // The plot to reach stands up the screen behind a wide plot across its way down.
  const far = plotUp(0, -20);
  const wall: Rect = { x0: -8, z0: -12, x1: 8, z1: -6 };
  const lanes = routeLanes(30, [far.rect, wall], [far.door], 0);
  assert.ok(lanes.length > 0, 'a road');
  assert.ok(lanes.every(square), 'every run along x or z');
  assert.equal(under(lanes, wall), 0, 'none of it across the wide plot');
  assert.ok(under(lanes, far.rect) <= 0.6, 'only its stub inside the plot it serves');
  assert.ok(joined(lanes, [far.door]), 'joined to the start');
});

test('a plot with no way round is crossed, and only then', () => {
  // The world's edge 1 m past the far plot and the wall from edge to edge: the only way down is across the wall.
  const far = plotUp(0, -20);
  const wall: Rect = { x0: -30.5, z0: -12, x1: 30.5, z1: -6 };
  const lanes = routeLanes(30, [far.rect, wall], [far.door], 0);
  assert.ok(under(lanes, wall) >= 5.9, `the road crosses the wall: ${under(lanes, wall).toFixed(1)} m inside it`);
  assert.ok(joined(lanes, [far.door]), 'joined to the start');
});

test('the trunk is main road: three or more plots reached through it; each plot\'s own end a branch', () => {
  const ps = [plotUp(-10, -20), plotUp(0, -20), plotUp(10, -20)];
  const lanes = routeLanes(30, ps.map((p) => p.rect), ps.map((p) => p.door), 1);
  assert.equal(TRUNK, 3);
  const atStart = lanes.filter((l) => (l.x0 === 0 && l.z0 === 0) || (l.x1 === 0 && l.z1 === 0));
  assert.ok(atStart.length > 0 && atStart.every((l) => l.cls === 'main'), 'the road out of the start carries all three');
  for (const p of ps) {
    const own = lanes.filter((l) => inside(p.rect, l.x1, l.z1) || inside(p.rect, l.x0, l.z0));
    assert.ok(own.length === 1 && own[0].cls === 'branch', 'a plot\'s stub is a branch');
  }
  // With two plots no stretch carries three.
  const two = routeLanes(30, ps.slice(0, 2).map((p) => p.rect), ps.slice(0, 2).map((p) => p.door), 1);
  assert.ok(two.every((l) => l.cls === 'branch'), 'no main road for two plots');
});

// The lane things the straight lanes placed before the re-lay, by kind (TOR-T12-Q39; measured on the old place.ts,
// chat 10). Each level keeps them.
const BEFORE: Record<number, Record<string, number>> = {
  1: { bucket: 1, farmer: 1 }, 2: { bucket: 3, farmer: 4 }, 3: { bucket: 3, farmer: 3 }, 4: { bucket: 3, farmer: 4 },
  5: { bucket: 6, farmer: 5 }, 6: { bucket: 15, farmer: 10 }, 7: { bucket: 5, farmer: 7 },
  8: { bucket: 10, farmer: 7, cart: 5 }, 9: { bucket: 12, farmer: 14 }, 10: { bucket: 11, farmer: 16 },
};

test('on the ten Farm levels: roads square, every plot reached, none crossed, the lane things as before', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    assert.ok(L.lanes.every(square), `level ${row.id}: every run along x or z`);
    const plots = L.patches.slice(1);
    const doors: Door[] = plots.map((r) => ({ x: 0, z: 0, fx: 0, fz: 0, rect: r }));
    assert.ok(joined(L.lanes, doors), `level ${row.id}: every plot joined to the start`);
    // TOR-T12-Q47: a road inside a footprint is only the stub at its entrance (at most 1.5 m; the start field none).
    for (const r of L.patches) {
      const m = under(L.lanes, r);
      assert.ok(m <= 1.5, `level ${row.id}: ${m.toFixed(1)} m of road inside a ${r.type}`);
    }
    const counts: Record<string, number> = {};
    for (const o of L.objects.slice(L.laneFrom)) counts[KINDS[o.kind].id] = (counts[KINDS[o.kind].id] ?? 0) + 1;
    assert.deepEqual(counts, BEFORE[row.id], `level ${row.id}: lane things by kind`);
    assert.deepEqual(row.laneThings, BEFORE[row.id], `level ${row.id}: the row's laneThings`);
    // Each lane thing stands on a road, outside every plot.
    for (const o of L.objects.slice(L.laneFrom)) {
      const off = Math.min(...L.lanes.map((l) => {
        const t = Math.max(0, Math.min(1, len(l) ? (((o.x - l.x0) * (l.x1 - l.x0)) + ((o.z - l.z0) * (l.z1 - l.z0))) / (len(l) ** 2) : 0));
        return Math.hypot(o.x - l.x0 - t * (l.x1 - l.x0), o.z - l.z0 - t * (l.z1 - l.z0));
      }));
      assert.ok(off <= 1.01, `level ${row.id}: a lane thing ${off.toFixed(2)} m off the roads`);
      assert.ok(!L.patches.some((r) => inside(r, o.x, o.z)), `level ${row.id}: a lane thing inside a plot`);
    }
  }
});

test('a row whose lanes cannot hold its lane things fails, as a short goal does (TOR-T12 chat 27, the fresh read)', () => {
  for (const r of LEVELS) assert.doesNotThrow(() => levelLayout(r), `level ${r.id}`);
  const crowded = { ...LEVELS[0], laneThings: { ...LEVELS[0].laneThings, bucket: 2000 } };
  assert.throws(() => levelLayout(crowded), /lane things of kind bucket, the lanes hold \d+/);
});
