// What the beam lifts, left out of the frame where it is off screen (TOR-T32-Q2, Q3: method M1 of docs/research/mobile-3d.md,
// section C). Without it each model part is one InstancedMesh for the whole level, and three tests that against one sphere round
// all its instances, so the whole level's things are sent to the GPU every frame (41 to 62% of them off screen at the biggest
// saucer; the phone's frame loss follows the vertices sent, C2). Two ways, measured against each other in round 2 (`&cull=`):
//
// - `list`: each frame the instances in view are copied to the front of draw meshes that share the parts' geometry and
//   material, and only those are drawn. The draws stay as many as today; the copy is a few hundred sphere tests.
// - `chunk`: the things are grouped by 32 m chunk as well as by model (scene.ts keys them so), and each group is drawn whole
//   or not at all, by a box round its things. More draws (93 to 107 groups at levels 6, 13 and 20, against 12 to 15).
//
// `whole` is the game as it was. View only: the sim never sees any of it.
import * as THREE from 'three';

export const CULLS = ['whole', 'list', 'chunk'] as const;
export type Cull = (typeof CULLS)[number];

/** The link's `&cull=`; anything else is `whole`. */
export function readCull(raw: string | null): Cull {
  return (CULLS as readonly string[]).includes(raw ?? '') ? (raw as Cull) : 'whole';
}

/** The chunk's side, metres, as the scenery's (scenery.ts, CHUNK). */
export const THING_CHUNK = 32;

/** A thing's chunk, for scene.ts's group key. */
export function chunkOf(x: number, z: number, size = THING_CHUNK): string {
  return `${Math.floor(x / size)},${Math.floor(z / size)}`;
}

/** How high a lifted thing goes: the biggest saucer's height (rise.ts, SAUCER_HEIGHT) and a metre to spare. */
export const LIFT_TOP = 14;
/** The farmers' clips move their arms and legs past the rest pose's sphere: it is grown by this share. */
export const CLIP_GROW = 1.5;

/** A geometry that shares `g`'s vertices and index but holds copies of its per-instance attributes, `cap` instances long. */
function sharedGeometry(g: THREE.BufferGeometry, cap: number): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  out.setIndex(g.index);
  for (const [name, a] of Object.entries(g.attributes)) {
    const inst = a as THREE.InstancedBufferAttribute;
    out.setAttribute(name, inst.isInstancedBufferAttribute
      ? new THREE.InstancedBufferAttribute(new Float32Array(cap * inst.itemSize), inst.itemSize)
      : a);
  }
  out.boundingSphere = g.boundingSphere;
  out.boundingBox = g.boundingBox;
  return out;
}

/** The sphere round every part of a model, in the model's own space. */
export function partsSphere(geometries: readonly THREE.BufferGeometry[], grow = 1): THREE.Sphere {
  const box = new THREE.Box3();
  for (const g of geometries) {
    g.computeBoundingBox();
    box.union(g.boundingBox!);
  }
  const s = box.getBoundingSphere(new THREE.Sphere());
  s.radius *= grow;
  return s;
}

const sphere = new THREE.Sphere();
const mat = new THREE.Matrix4();

/** Marks the first `n` items of an attribute for upload, and only those. */
function upload(a: THREE.BufferAttribute, n: number): void {
  a.clearUpdateRanges();
  a.addUpdateRange(0, Math.max(1, n) * a.itemSize);
  a.needsUpdate = true;
}

/**
 * One model's things under `list`: the source meshes (one a part, written by scene.ts as before: matrices, colours, the clips)
 * stay out of the scene, and the draw meshes, in it, hold the instances in view at the front. Every part of a model gets the
 * same matrix and colour from scene.ts, so the draw meshes share one matrix and one colour attribute; the moving shadow and
 * the outline hull read the same matrix (scene.ts gives them `matrix`) and take `count` each frame.
 */
export class Packed {
  readonly draw: THREE.InstancedMesh[];
  readonly matrix: THREE.InstancedBufferAttribute;
  private readonly color: THREE.InstancedBufferAttribute | null;
  private readonly src: readonly THREE.InstancedMesh[];
  /** Per part: its source's own per-instance attributes and the draw geometry's copies (the clips). */
  private readonly extra: { from: THREE.InstancedBufferAttribute; to: THREE.InstancedBufferAttribute }[][];
  /** Meshes that draw the same instances by `matrix`: the moving shadow, the outline hull. */
  private readonly followers: THREE.InstancedMesh[] = [];
  private readonly local: THREE.Sphere;
  /** How many instances are drawn this frame. */
  count = 0;

  /**
   * `src`: a model's part meshes, every instance placed; `local`: the sphere round the model in its own space (partsSphere).
   */
  constructor(src: readonly THREE.InstancedMesh[], local: THREE.Sphere) {
    this.src = src;
    this.local = local;
    const cap = src[0].instanceMatrix.count;
    this.matrix = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16);
    this.matrix.setUsage(THREE.DynamicDrawUsage);
    this.color = src[0].instanceColor ? new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3) : null;
    this.color?.setUsage(THREE.DynamicDrawUsage);
    this.extra = [];
    this.draw = src.map((m) => {
      const own = Object.entries(m.geometry.attributes).filter(([, a]) => (a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute === true);
      const g = own.length ? sharedGeometry(m.geometry, cap) : m.geometry;
      const d = new THREE.InstancedMesh(g, m.material, cap);
      d.instanceMatrix = this.matrix;
      d.instanceColor = this.color;
      d.frustumCulled = false;
      d.renderOrder = m.renderOrder;
      d.count = 0;
      d.userData = { ...m.userData, packedFrom: m };
      this.extra.push(own.map(([name, from]) => ({ from: from as THREE.InstancedBufferAttribute, to: g.getAttribute(name) as THREE.InstancedBufferAttribute })));
      return d;
    });
  }

  /** A mesh that draws the same instances by this group's matrix (scene.ts's moving shadow and outline hull). */
  follow(mesh: THREE.InstancedMesh): void {
    mesh.instanceMatrix = this.matrix;
    mesh.frustumCulled = false;
    mesh.count = this.count;
    this.followers.push(mesh);
  }

  /**
   * Copies the instances in `frustum` to the front of the draw meshes and sets their count. An instance counts as in view
   * when its sphere, grown by its shadow's reach along `slope` (cast.ts), meets the frustum; one scaled to nothing (taken)
   * is left out, since it draws nothing.
   */
  pack(frustum: THREE.Frustum, slope: number): number {
    const src = this.src[0];
    const n = src.count;
    const from = src.instanceMatrix.array as Float32Array;
    const to = this.matrix.array as Float32Array;
    const cFrom = src.instanceColor?.array as Float32Array | undefined;
    const cTo = this.color?.array as Float32Array | undefined;
    let j = 0;
    for (let k = 0; k < n; k++) {
      mat.fromArray(from, k * 16);
      sphere.copy(this.local).applyMatrix4(mat);
      if (sphere.radius === 0) continue;
      sphere.radius += slope * Math.max(0, sphere.center.y + sphere.radius);
      if (!frustum.intersectsSphere(sphere)) continue;
      to.set(from.subarray(k * 16, k * 16 + 16), j * 16);
      if (cFrom && cTo) cTo.set(cFrom.subarray(k * 3, k * 3 + 3), j * 3);
      for (const part of this.extra) {
        for (const { from: a, to: b } of part) {
          const s = a.itemSize;
          (b.array as Float32Array).set((a.array as Float32Array).subarray(k * s, k * s + s), j * s);
        }
      }
      j++;
    }
    this.count = j;
    upload(this.matrix, j);
    if (this.color) upload(this.color, j);
    for (const part of this.extra) for (const { to: b } of part) upload(b, j);
    for (const d of this.draw) d.count = j;
    for (const f of this.followers) f.count = j;
    return j;
  }

  /** Frees the draw meshes' own buffers and geometries (the parts' geometry and material stay the source's). */
  dispose(): void {
    for (const d of this.draw) {
      if (d.geometry !== (d.userData.packedFrom as THREE.InstancedMesh).geometry) d.geometry.dispose();
      d.dispose();
    }
  }
}

const box = new THREE.Box3();
const point = new THREE.Vector3();

/**
 * The box a chunk's group is drawn by under `chunk`: round every instance's sphere where it stands now (scene.ts calls it at
 * the build, every thing on the ground), up to LIFT_TOP, and out by the shadow's reach at that height along `slope`. A thing
 * the beam lifts slides toward the saucer, in view, from a spot inside this box, so the box meets the view while it is drawn.
 */
export function chunkBox(mesh: THREE.InstancedMesh, local: THREE.Sphere, slope: number, out = new THREE.Box3()): THREE.Box3 {
  out.makeEmpty();
  for (let k = 0; k < mesh.count; k++) {
    mesh.getMatrixAt(k, mat);
    sphere.copy(local).applyMatrix4(mat);
    out.expandByPoint(point.copy(sphere.center).subScalar(sphere.radius));
    out.expandByPoint(point.copy(sphere.center).addScalar(sphere.radius));
  }
  if (out.isEmpty()) return out;
  const reach = slope * LIFT_TOP;
  out.min.set(out.min.x - reach, Math.min(0, out.min.y), out.min.z - reach);
  out.max.set(out.max.x + reach, Math.max(LIFT_TOP, out.max.y), out.max.z + reach);
  return out;
}

/** Whether a chunk's box meets the view. */
export function boxInView(frustum: THREE.Frustum, b: THREE.Box3): boolean {
  return !b.isEmpty() && frustum.intersectsBox(box.copy(b));
}
