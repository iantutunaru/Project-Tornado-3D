// The kinds' Synty models (TOR-T12): loads the bundle tools/synty_build.py writes (art/synty-converted/, git-ignored;
// `npm run kinds` makes it) and hands the view each kind's models as geometry and material pairs, ready to instance.
// Each model is baked at its size class's footprint (TOR-T12-Q4), its footprint's centre at the origin and its
// lowest point on the ground, so the view only places, turns and scales it by the lift's share.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KINDS } from '../sim/kinds.ts';

/** One drawn part of a model: one material's triangles. */
export interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

/** A model: its parts. A kind may have several (the farmer's three characters, TOR-T12-Q5). */
export type Model = Part[];

/** Models by kind index (KINDS order). */
export type KindModels = Model[][];

/** Lambert on the atlas (docs/research/mobile-3d.md, "Methods for the art ticket"): the loader's standard material
 * is swapped for a cheaper one with the same map and alpha. One material per source material, shared by its parts. */
function lambert(src: THREE.Material, cache: Map<THREE.Material, THREE.Material>): THREE.Material {
  const hit = cache.get(src);
  if (hit) return hit;
  const s = src as THREE.MeshStandardMaterial;
  const m = new THREE.MeshLambertMaterial({
    map: s.map ?? null, color: s.color?.clone() ?? new THREE.Color(0xffffff), alphaTest: s.alphaTest,
    transparent: s.transparent, opacity: s.opacity, side: s.side, depthWrite: s.depthWrite,
  });
  m.name = s.name;
  cache.set(src, m);
  return m;
}

/** Reads a loaded bundle's scene: every node whose extras say role "kind" is one model of its kind. Throws when a kind
 * has none, so a stale or partial bundle shows at load, not as a missing thing in play. */
export function kindModels(root: THREE.Object3D): KindModels {
  const out: KindModels = KINDS.map(() => []);
  const index = new Map(KINDS.map((k, i) => [k.id, i]));
  const cache = new Map<THREE.Material, THREE.Material>();
  for (const node of [...root.children].sort((a, b) => a.name.localeCompare(b.name))) {
    if (node.userData.role !== 'kind') continue;
    const i = index.get(String(node.userData.kind));
    if (i === undefined) continue;
    const parts: Model = [];
    node.updateMatrixWorld(true);
    node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      parts.push({ geometry, material: lambert(mats[0], cache) });
    });
    out[i].push(parts);
  }
  const missing = KINDS.filter((_, i) => out[i].length === 0).map((k) => k.id);
  if (missing.length) throw new Error(`the Synty bundle has no model for ${missing.join(', ')} (npm run kinds)`);
  return out;
}

/** Reads a loaded bundle's scenery: every node whose extras say role "cover" or "backdrop", by model name (the
 * scenery keeps its real size, tools/synty_build.py). */
export function sceneryModels(root: THREE.Object3D): Map<string, Part[]> {
  const out = new Map<string, Part[]>();
  const cache = new Map<THREE.Material, THREE.Material>();
  for (const node of root.children) {
    const role = node.userData.role;
    if (role !== 'cover' && role !== 'backdrop') continue;
    const parts: Part[] = [];
    node.updateMatrixWorld(true);
    node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      parts.push({ geometry: mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), material: lambert(mats[0], cache) });
    });
    out.set(String(node.userData.model), parts);
  }
  return out;
}

/** The game bundle: the kinds' models and the scenery's. */
export interface Bundle {
  kinds: KindModels;
  scenery: Map<string, Part[]>;
}

export async function loadBundle(url: string): Promise<Bundle> {
  const gltf = await new GLTFLoader().loadAsync(url);
  return { kinds: kindModels(gltf.scene), scenery: sceneryModels(gltf.scene) };
}
