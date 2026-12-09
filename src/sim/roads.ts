// The lanes' routes (TOR-T12-Q37, Q38, Q46, Q47; placement rule 5): roads at right angles round the plots, on a 1 m
// grid whose points sit on whole metres, so every run is straight along x or z and every corner and junction is square.
// Seed lanes (level 8's hamlet street) are laid first, then the road to the `first` plot (the farmstead, or the
// farthest plot), then each other plot's, the one nearest the roads first, each to the nearest point of the roads
// already laid. A route may cross a plot only where going round costs more (each metre inside a plot counts CROSS
// metres; a 2 m gap between footprints is room enough, Q47); the view draws such a part as the plot's own track (Q37).
// Then each stretch gets its class: main where three or more plots are reached through it from the start (the trunk,
// Q46), else a branch. Pure: the same plots give the same roads.
// Coordinates as in place.ts: x across the screen, z down it.

export type LaneClass = 'main' | 'branch';

/** A lane: a straight run along x or z between two points, and its road class (Q37). */
export interface Lane {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  cls: LaneClass;
}

/** A plot's footprint as the router sees it (place.ts's PatchRect has these fields). */
export interface Rect { x0: number; z0: number; x1: number; z1: number }

/** Where a plot meets its road: the middle of its front, just inside the footprint, and the front's outward axis. */
export interface Door { x: number; z: number; fx: number; fz: number; rect: Rect }

/** Each metre inside a plot costs this many metres of open ground: a road goes round unless round is far longer. */
export const CROSS = 6;
/** Each corner costs this many metres, so a road keeps straight runs. */
export const TURN = 4;

const DX = [1, -1, 0, 0];
const DZ = [0, 0, 1, -1];

/** A binary min-heap of (cost, order, value); ties go to the one pushed first, so the routes are deterministic. */
class Heap {
  private k: number[] = [];
  private o: number[] = [];
  private v: number[] = [];
  private n = 0;
  get size(): number { return this.v.length; }
  push(key: number, val: number): void {
    this.k.push(key); this.o.push(this.n++); this.v.push(val);
    let i = this.v.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(i, p)) break;
      this.swap(i, p); i = p;
    }
  }
  pop(): number {
    const top = this.v[0];
    const last = this.v.length - 1;
    this.swap(0, last);
    this.k.pop(); this.o.pop(); this.v.pop();
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let m = i;
      if (l < this.v.length && this.less(l, m)) m = l;
      if (r < this.v.length && this.less(r, m)) m = r;
      if (m === i) break;
      this.swap(i, m); i = m;
    }
    return top;
  }
  private less(a: number, b: number): boolean { return this.k[a] < this.k[b] || (this.k[a] === this.k[b] && this.o[a] < this.o[b]); }
  private swap(a: number, b: number): void {
    [this.k[a], this.k[b]] = [this.k[b], this.k[a]];
    [this.o[a], this.o[b]] = [this.o[b], this.o[a]];
    [this.v[a], this.v[b]] = [this.v[b], this.v[a]];
  }
}

/** The grid: whole-metre points from -e to e on both axes. */
class Grid {
  readonly n: number;
  readonly inPlot: Uint8Array;
  /** 1 where a road already runs and a new one may join (never inside a plot). */
  readonly road: Uint8Array;
  readonly e: number;
  constructor(e: number, rects: readonly Rect[]) {
    this.e = e;
    this.n = 2 * e + 1;
    this.inPlot = new Uint8Array(this.n * this.n);
    this.road = new Uint8Array(this.n * this.n);
    for (const r of rects) {
      for (let x = Math.ceil(r.x0); x <= Math.floor(r.x1); x++) {
        for (let z = Math.ceil(r.z0); z <= Math.floor(r.z1); z++) if (this.has(x, z)) this.inPlot[this.at(x, z)] = 1;
      }
    }
  }
  has(x: number, z: number): boolean { return Math.abs(x) <= this.e && Math.abs(z) <= this.e; }
  at(x: number, z: number): number { return (z + this.e) * this.n + (x + this.e); }
  xOf(c: number): number { return (c % this.n) - this.e; }
  zOf(c: number): number { return Math.floor(c / this.n) - this.e; }
  /** Marks a straight run's grid points as road. */
  mark(l: Lane): void {
    const sx = Math.sign(l.x1 - l.x0);
    const sz = Math.sign(l.z1 - l.z0);
    const steps = Math.round(Math.abs(l.x1 - l.x0) + Math.abs(l.z1 - l.z0));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(l.x0 + sx * s);
      const z = Math.round(l.z0 + sz * s);
      if (this.has(x, z) && !this.inPlot[this.at(x, z)]) this.road[this.at(x, z)] = 1;
    }
  }
  /** Grid steps from each point to the nearest road point, ignoring plots: a lower bound for the route search. */
  distToRoad(): Int32Array {
    const d = new Int32Array(this.n * this.n).fill(-1);
    const q: number[] = [];
    for (let c = 0; c < d.length; c++) if (this.road[c]) { d[c] = 0; q.push(c); }
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      const x = this.xOf(c);
      const z = this.zOf(c);
      for (let k = 0; k < 4; k++) {
        const nx = x + DX[k];
        const nz = z + DZ[k];
        if (!this.has(nx, nz)) continue;
        const nc = this.at(nx, nz);
        if (d[nc] < 0) { d[nc] = d[c] + 1; q.push(nc); }
      }
    }
    return d;
  }
}

/** The grid point a door's road leaves from: on the front's middle line, the first whole metre outside the plot. */
export function doorOut(d: Door): [number, number] {
  if (d.fx === 0) {
    const x = Math.round(d.x);
    const z = d.fz < 0 ? Math.ceil(d.rect.z0) - 1 : Math.floor(d.rect.z1) + 1;
    return [x, z];
  }
  const z = Math.round(d.z);
  const x = d.fx < 0 ? Math.ceil(d.rect.x0) - 1 : Math.floor(d.rect.x1) + 1;
  return [x, z];
}

/** Turns a path of grid points into straight runs, one lane a run. */
function runs(pts: [number, number][], cls: LaneClass): Lane[] {
  const out: Lane[] = [];
  let a = 0;
  for (let i = 1; i < pts.length; i++) {
    const last = i === pts.length - 1;
    const turn = !last && (Math.sign(pts[i + 1][0] - pts[i][0]) !== Math.sign(pts[i][0] - pts[a][0])
      || Math.sign(pts[i + 1][1] - pts[i][1]) !== Math.sign(pts[i][1] - pts[a][1]));
    if (turn || last) {
      out.push({ x0: pts[a][0], z0: pts[a][1], x1: pts[i][0], z1: pts[i][1], cls });
      a = i;
    }
  }
  return out;
}

/** The cheapest route from a grid point, leaving along (dx, dz), to any road point; null when none is reachable. */
function route(g: Grid, sx: number, sz: number, dir0: number): [number, number][] | null {
  const h = g.distToRoad();
  const start = g.at(sx, sz);
  if (h[start] < 0) return null;
  const S = g.n * g.n * 4;
  const cost = new Float64Array(S).fill(Infinity);
  const from = new Int32Array(S).fill(-1);
  const heap = new Heap();
  const s0 = start * 4 + dir0;
  cost[s0] = 0;
  heap.push(h[start], s0);
  while (heap.size) {
    const s = heap.pop();
    const c = s >> 2;
    const dir = s & 3;
    if (g.road[c]) {
      const path: [number, number][] = [];
      for (let t = s; t >= 0; t = from[t]) path.push([g.xOf(t >> 2), g.zOf(t >> 2)]);
      return path.reverse();
    }
    const x = g.xOf(c);
    const z = g.zOf(c);
    for (let k = 0; k < 4; k++) {
      if ((k ^ 1) === dir) continue;
      const nx = x + DX[k];
      const nz = z + DZ[k];
      if (!g.has(nx, nz)) continue;
      const nc = g.at(nx, nz);
      const ns = nc * 4 + k;
      const step = (g.inPlot[nc] ? CROSS : 1) + (k === dir ? 0 : TURN);
      const nCost = cost[s] + step;
      if (nCost < cost[ns]) {
        cost[ns] = nCost;
        from[ns] = s;
        heap.push(nCost + h[nc], ns);
      }
    }
  }
  return null;
}

const dirOf = (fx: number, fz: number) => fx > 0 ? 0 : fx < 0 ? 1 : fz > 0 ? 2 : 3;

/** Plots reached through a stretch, from the start, for it to be main road (TOR-T12-Q46). */
export const TRUNK = 3;

/**
 * The lanes for a level: `seed` lanes laid first, then the road from `doors[first]` (when given), then one from every
 * other door; each lane a straight run, oriented from the start outward and split where its class changes or a road
 * joins it. `e` is the grid's half size in whole metres; the start (0, 0) is always a road point. A door whose plot lies
 * against the world's edge, with no grid point outside its front, gets no road.
 */
export function routeLanes(e: number, rects: readonly Rect[], doors: readonly Door[], first: number | null,
  seed: readonly Lane[] = []): Lane[] {
  const g = new Grid(e, rects);
  const laid: Lane[] = [];
  const doorEnds: [number, number][] = [];
  const lay = (ls: Lane[]) => { for (const l of ls) { laid.push(l); g.mark(l); } };
  g.road[g.at(0, 0)] = 1;
  lay(seed.map((l) => ({ ...l })));
  const branch = (i: number) => {
    const d = doors[i];
    const [ox, oz] = doorOut(d);
    if (!g.has(ox, oz)) return;
    const path = route(g, ox, oz, dirOf(d.fx, d.fz));
    if (!path) return;
    // The stub from the door to the first grid point outside the plot, straight out of its front.
    const stub: Lane = { x0: d.fx === 0 ? ox : d.x, z0: d.fx === 0 ? d.z : oz, x1: ox, z1: oz, cls: 'branch' };
    doorEnds.push([stub.x0, stub.z0]);
    lay([stub, ...runs(path, 'branch')].filter((l) => l.x0 !== l.x1 || l.z0 !== l.z1));
  };
  const done = doors.map(() => false);
  if (first !== null) { branch(first); done[first] = true; }
  for (let left = done.filter((x) => !x).length; left > 0; left--) {
    // The door nearest the roads laid so far (grid steps, plots ignored), ties by index.
    const h = g.distToRoad();
    let best = -1;
    let bd = Infinity;
    doors.forEach((d, i) => {
      if (done[i]) return;
      const [ox, oz] = doorOut(d);
      const dist = g.has(ox, oz) ? h[g.at(ox, oz)] : Infinity;
      if (dist < bd || best < 0) { bd = dist; best = i; }
    });
    done[best] = true;
    branch(best);
  }
  return classify(laid, doorEnds);
}

const key = (x: number, z: number) => `${x.toFixed(3)},${z.toFixed(3)}`;

/** The laid roads as a tree from the start, cut into runs, each with its class by the doors beyond it (TRUNK). */
function classify(laid: readonly Lane[], doorEnds: readonly [number, number][]): Lane[] {
  // A node a grid point (or a door), an edge a metre of road (or a door's stub).
  const pos = new Map<string, [number, number]>();
  const adj = new Map<string, string[]>();
  const node = (x: number, z: number) => {
    const k = key(x, z);
    if (!pos.has(k)) { pos.set(k, [x, z]); adj.set(k, []); }
    return k;
  };
  const link = (a: string, b: string) => {
    if (a === b || adj.get(a)!.includes(b)) return;
    adj.get(a)!.push(b); adj.get(b)!.push(a);
  };
  for (const l of laid) {
    const whole = Number.isInteger(l.x0) && Number.isInteger(l.z0) && Number.isInteger(l.x1) && Number.isInteger(l.z1);
    if (!whole) { link(node(l.x0, l.z0), node(l.x1, l.z1)); continue; }
    const steps = Math.abs(l.x1 - l.x0) + Math.abs(l.z1 - l.z0);
    const sx = Math.sign(l.x1 - l.x0);
    const sz = Math.sign(l.z1 - l.z0);
    let prev = node(l.x0, l.z0);
    for (let s = 1; s <= steps; s++) { const k = node(l.x0 + sx * s, l.z0 + sz * s); link(prev, k); prev = k; }
  }
  const root = key(0, 0);
  if (!adj.has(root)) return [];
  // The tree from the start, breadth first; each node's doors beyond it.
  const kids = new Map<string, string[]>();
  const order = [root];
  const seen = new Set([root]);
  for (let i = 0; i < order.length; i++) {
    const c: string[] = [];
    for (const n of adj.get(order[i])!) if (!seen.has(n)) { seen.add(n); order.push(n); c.push(n); }
    kids.set(order[i], c);
  }
  const doors = new Set(doorEnds.map(([x, z]) => key(x, z)));
  const beyond = new Map<string, number>();
  for (let i = order.length - 1; i >= 0; i--) {
    const k = order[i];
    beyond.set(k, (doors.has(k) ? 1 : 0) + kids.get(k)!.reduce((a, c) => a + beyond.get(c)!, 0));
  }
  const clsOf = (child: string): LaneClass => beyond.get(child)! >= TRUNK ? 'main' : 'branch';
  const dirOfEdge = (a: string, b: string) => {
    const [ax, az] = pos.get(a)!;
    const [bx, bz] = pos.get(b)!;
    return `${Math.sign(bx - ax)},${Math.sign(bz - az)}`;
  };
  // Runs: from each node to each child, on while the road neither turns, forks nor changes class.
  const out: Lane[] = [];
  const stack: [string, string][] = kids.get(root)!.map((c) => [root, c] as [string, string]).reverse();
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const cls = clsOf(b);
    const dir = dirOfEdge(a, b);
    let cur = b;
    for (;;) {
      const next = kids.get(cur)!;
      if (next.length !== 1 || clsOf(next[0]) !== cls || dirOfEdge(cur, next[0]) !== dir) break;
      cur = next[0];
    }
    const [x0, z0] = pos.get(a)!;
    const [x1, z1] = pos.get(cur)!;
    out.push({ x0, z0, x1, z1, cls });
    for (const c of [...kids.get(cur)!].reverse()) stack.push([cur, c]);
  }
  return out;
}
