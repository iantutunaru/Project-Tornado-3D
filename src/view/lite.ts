// The lighter models (TOR-T32-Q18 to Q20): at the biggest size, on every level, the five heaviest kinds (the farmhouse with
// its props, the tractor, the shed's loose things, the cart, the scarecrow) are drawn as copies with about half their
// triangles, option B of art/sheets/TOR-T32-lighter/. Every thing stays in place; only its mesh is lighter. View only.
//
// How: tools/lite_bake.ts runs meshoptimizer on each heavy primitive as `npm run kinds` builds the bundle and stores only the
// simplified triangles' corners, as indices into the primitive's own vertices (a node of role "lite" whose mesh shares the
// primitive's attributes). As the bundle loads, models.ts turns each list into a flat copy here (liteGeometry): three
// corners a triangle, normals from the face, as the sheet's copies were made (docs/research/t32/lighter_page.js). At the
// biggest size scene.ts swaps the copies into the drawn meshes (LiteSwap); below it, and with `&lite=0`, the shipped ones.
import * as THREE from 'three';

/** The bundle's meshes that get a lighter copy, by their glTF names (tools/synty_build.py), and the copy's share of the
 * triangles and its error cap (relative to the mesh's size), as picked (TOR-T32-Q19). A primitive whose material blends
 * (the farmhouse's glass) is left as it is. */
export const LITE = {
  meshes: ['SM_Bld_Farmhouse_01', 'SM_Bld_Farmhouse_01:props', 'SM_Veh_TractorOld_01', 'SM_Bld_Shelter_01:props',
    'SM_Veh_Attach_Trailer_Tank_01', 'SM_Prop_Scarecrow_01'] as readonly string[],
  share: 0.5,
  error: 0.02,
};

/** The link's `&lite=`: `0` draws the shipped models at every size, to measure against; anything else, or none, the copies. */
export function readLite(raw: string | null): boolean {
  return raw !== '0';
}

/**
 * A flat copy of `src` made of the triangles `index` names (corners as indices into src's vertices): every attribute of the
 * corner's vertex copied but the normal, which is the face's (computeVertexNormals on a geometry with no index). The
 * bounds are src's, since the copy's corners are some of src's vertices.
 */
export function liteGeometry(src: THREE.BufferGeometry, index: ArrayLike<number>): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  const n = index.length;
  for (const [name, a] of Object.entries(src.attributes)) {
    if (name === 'normal') continue;
    const size = a.itemSize;
    const f = new Float32Array(n * size);
    for (let i = 0; i < n; i++) for (let c = 0; c < size; c++) f[i * size + c] = a.getComponent(index[i], c);
    out.setAttribute(name, new THREE.BufferAttribute(f, size));
  }
  out.computeVertexNormals();
  if (!src.boundingBox) src.computeBoundingBox();
  if (!src.boundingSphere) src.computeBoundingSphere();
  out.boundingBox = src.boundingBox!.clone();
  out.boundingSphere = src.boundingSphere!.clone();
  return out;
}

/** The drawn meshes that have a lighter copy, each with its shipped geometry: `set(on)` puts the copies in or takes them out. */
export class LiteSwap {
  private readonly pairs: readonly { mesh: THREE.Mesh; full: THREE.BufferGeometry; lite: THREE.BufferGeometry }[];
  private on = false;

  /** `pairs`: each mesh with its copy; the mesh's geometry now is its shipped one. */
  constructor(pairs: readonly { mesh: THREE.Mesh; lite: THREE.BufferGeometry }[]) {
    this.pairs = pairs.map(({ mesh, lite }) => ({ mesh, full: mesh.geometry, lite }));
  }

  /** How many meshes it swaps. */
  get size(): number { return this.pairs.length; }

  /** Whether the copies are in. */
  get lighter(): boolean { return this.on; }

  set(on: boolean): void {
    if (on === this.on) return;
    this.on = on;
    for (const p of this.pairs) p.mesh.geometry = on ? p.lite : p.full;
  }
}
