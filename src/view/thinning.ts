// The dressing thinned (TOR-T12-Q84): less of it everywhere, and less again as the camera pulls back, both at once.
// View only, like dressing.ts: the sim never sees it.
//
// How: every low plant and tree gets a rank in [0, 1) from where it stands (rankOf), the same on every load. A class
// keeps the props ranked below its base share and drops the rest when the level is built ("less of it everywhere");
// then, each frame, it draws only those ranked below base times its share at the camera's zoom (shareAt), so as the
// camera pulls back the highest ranks go first. A prop near the line shrinks into the ground over SOFT of the rank
// rather than popping. The instances of each mesh are sorted by rank, so a mesh draws the first `count` and the cut costs
// nothing on the GPU: the props past it are not drawn at all.
//
// The low plants (grass tufts, bushes, rocks, the wildflowers) fade to nothing by the last size step; their painted
// spots (spots.ts, TOR-T12-Q85) take their place on the ground. Trees stay models, only thinned. The fixed props, the
// flat flowers, the pebbles and the backdrop are left as they are.
import type * as THREE from 'three';
import type { Prop } from './scenery.ts';
import { LOW, TREES } from './dressing.ts';

/** A class's thinning: the share kept when the level is built, and the share of those drawn at each size step's view
 * radius (TUNING.viewRadius, 9 to 38 m), in between linear in the radius. */
export interface ThinClass {
  base: number;
  byStep: readonly number[];
}

export const THIN: Readonly<Record<'low' | 'tree', ThinClass>> = {
  low: { base: 0.5, byStep: [1, 0.7, 0.4, 0.15, 0] },
  tree: { base: 0.7, byStep: [1, 0.85, 0.7, 0.55, 0.4] },
};

/** The rank band over which a prop shrinks to nothing before it is cut, as a share of its class's base. */
export const SOFT = 0.12;

/** Which class a model thins with, or null for one left as it is. */
const CLASS = new Map<string, 'low' | 'tree'>([
  ...LOW.map((p) => [p.model, 'low'] as const),
  ['SM_Env_Wildflowers_01', 'low'],
  ...TREES.map((p) => [p.model, 'tree'] as const),
]);

export function thinClass(model: string): 'low' | 'tree' | null {
  return CLASS.get(model) ?? null;
}

/** A prop's rank, from where it stands: a hash of its position to the centimetre, so a level's props keep their ranks
 * on every load and on every PC. */
export function rankOf(x: number, z: number): number {
  let h = Math.imul(Math.round(x * 100) | 0, 0x27d4eb2d) ^ Math.imul(Math.round(z * 100) | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** The share of a class's kept props drawn at view radius `view`, linear between the size steps' radii, held past the
 * first and the last. */
export function shareAt(byStep: readonly number[], view: number, radii: readonly number[]): number {
  if (view <= radii[0]) return byStep[0];
  for (let k = 1; k < radii.length; k++) {
    if (view <= radii[k]) {
      const t = (view - radii[k - 1]) / (radii[k] - radii[k - 1]);
      return byStep[k - 1] + (byStep[k] - byStep[k - 1]) * t;
    }
  }
  return byStep[byStep.length - 1];
}

/** A prop with its rank, as the thinning keeps it. */
export interface RankedProp extends Prop {
  rank: number;
}

/** The props a level builds: each of a thinned class ranked and kept only below its base share, the rest as they are
 * (rank 0); all sorted by rank, so every mesh made from them (scenery.ts, sceneryMeshes) holds its instances in rank
 * order. With `on` false, every prop is kept at rank 0 (today's dressing, `&thin=0`). */
export function rankProps(props: readonly Prop[], on: boolean, thin = THIN): RankedProp[] {
  const out: RankedProp[] = [];
  for (const p of props) {
    const c = on ? thinClass(p.model) : null;
    if (!c) { out.push({ ...p, rank: 0 }); continue; }
    const rank = rankOf(p.x, p.z);
    if (rank < thin[c].base) out.push({ ...p, rank });
  }
  return out.sort((a, b) => a.rank - b.rank);
}

/** How many of a mesh's rank-sorted props lie below `line`. */
export function countBelow(props: readonly { rank: number }[], line: number): number {
  let lo = 0;
  let hi = props.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (props[mid].rank < line) lo = mid + 1; else hi = mid;
  }
  return lo;
}

/** A prop's size share at a class's line: 1 well below it, falling to 0 at it over SOFT times the base. */
export function fadeAt(rank: number, line: number, base: number): number {
  const soft = SOFT * base;
  return Math.max(0, Math.min(1, (line - rank) / soft));
}

/** The thinning of one level's scenery meshes: `update` with the camera's view radius sets each thinned mesh's count
 * and the shrinking props' matrices, only when a line moves. */
export class Thinning {
  private readonly meshes: { mesh: THREE.InstancedMesh; props: readonly RankedProp[]; cls: 'low' | 'tree' }[] = [];
  private readonly line = { low: -1, tree: -1 };
  /** The low plants' drawn share, 0 to 1, for the painted spots (1 minus it is the spots' strength). */
  lowShare = 1;

  private readonly radii: readonly number[];
  private readonly thin: Readonly<Record<'low' | 'tree', ThinClass>>;
  private readonly compose: (p: Prop, scale: number, out: THREE.Matrix4) => THREE.Matrix4;

  constructor(meshes: readonly THREE.InstancedMesh[], radii: readonly number[], thin = THIN,
    compose: (p: Prop, scale: number, out: THREE.Matrix4) => THREE.Matrix4) {
    this.radii = radii;
    this.thin = thin;
    this.compose = compose;
    for (const mesh of meshes) {
      const props = mesh.userData.props as readonly RankedProp[];
      const cls = thinClass(props[0].model);
      if (cls && props.every((p) => p.rank !== undefined)) this.meshes.push({ mesh, props, cls });
    }
  }

  /** Whether any mesh thins (false with `&thin=0`, where every rank is 0 and nothing is cut). */
  get active(): boolean {
    return this.meshes.length > 0 && this.meshes.some((m) => m.props.some((p) => p.rank > 0));
  }

  /** A prop's size share now (the sway's matrices use it, scene.ts). */
  scaleOf(p: Prop): number {
    const r = (p as RankedProp).rank;
    const c = thinClass(p.model);
    if (!c || r === undefined || !this.active) return 1;
    return fadeAt(r, this.line[c], this.thin[c].base);
  }

  update(view: number, m: THREE.Matrix4): void {
    this.lowShare = shareAt(this.thin.low.byStep, view, this.radii);
    if (!this.active) return;
    for (const cls of ['low', 'tree'] as const) {
      const c = this.thin[cls];
      const line = c.base * shareAt(c.byStep, view, this.radii);
      const old = this.line[cls];
      if (Math.abs(line - old) < 1e-4) continue;
      this.line[cls] = line;
      const soft = SOFT * c.base;
      // Rewrite every prop whose size share may have changed: from the lower line less SOFT up to the higher line.
      const lo = Math.min(line, old < 0 ? line : old) - soft;
      const hi = Math.max(line, old);
      for (const e of this.meshes) {
        if (e.cls !== cls) continue;
        e.mesh.count = countBelow(e.props, line);
        const k0 = countBelow(e.props, lo);
        const k1 = Math.min(e.props.length, countBelow(e.props, hi) + 1);
        for (let k = k0; k < k1; k++) e.mesh.setMatrixAt(k, this.compose(e.props[k], fadeAt(e.props[k].rank, line, c.base), m));
        if (k1 > k0) e.mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }
}
