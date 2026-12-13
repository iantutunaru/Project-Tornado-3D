// The kinds' Synty models (TOR-T12): loads the bundle tools/synty_build.py writes (art/synty-converted/, git-ignored;
// `npm run kinds` makes it) and hands the view each kind's models as geometry and material pairs, ready to instance.
// Each model is baked at its kind's footprint (TOR-T12-Q4, TOR-T20-Q9), its footprint's centre at the origin and its
// lowest point on the ground, so the view only places, turns and scales it by the lift's share.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KINDS } from '../sim/kinds.ts';
import { CORN, cornParts, flatCover, WHEAT } from './fillers.ts';
import { CROWN, CROWN_PAST, crownParts } from './crowns.ts';
import { PAST_LIGHT } from './ground.ts';
import { HEDGE, hedgeParts } from './hedges.ts';
import { isTree, SEE_UNDER, seeThrough } from './seeThrough.ts';
import { WALL, wallParts } from './wall.ts';
import { POND, pondParts } from './woods.ts';
import { CAST_PIECES } from './cast.ts';
import { LITE, liteGeometry } from './lite.ts';

/** One drawn part of a model: one material's triangles. `prop` marks a building's props (TOR-T12-Q34), a child of
 * its node in the bundle: drawn and lifted with the building, left out of its walls (wear.ts). `pieces` names the kind
 * whose shadow is drawn in pieces (cast.ts, CAST_PIECES). */
export interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  prop?: boolean;
  pieces?: string;
  /** The Synty model the part comes from (its node's extras): a farmer's character in farm_clips.bin (clips.ts). */
  model?: string;
  /** Its lighter copy, drawn at the biggest size (lite.ts, TOR-T32-Q19): the heavy kinds' opaque parts only. */
  lite?: THREE.BufferGeometry;
}

/** Whether a mesh belongs to a building's props: it, or a parent below the model's node, says role "prop". */
function isProp(o: THREE.Object3D, node: THREE.Object3D): boolean {
  for (let p: THREE.Object3D | null = o; p && p !== node; p = p.parent) if (p.userData.role === 'prop') return true;
  return false;
}

/** A model: its parts. A kind may have several (the farmer's three characters, TOR-T12-Q5). */
export type Model = Part[];

/** Models by kind index (KINDS order). */
export type KindModels = Model[][];

/** A model's walls from above and its height: the box round its parts but its props (TOR-T12-Q34), so a building's
 * soil skirt (wear.ts) follows its walls, not the hay bales in front of them. */
export function wallsBox(model: Model): THREE.Box3 {
  const box = new THREE.Box3();
  for (const p of model) {
    if (p.prop) continue;
    p.geometry.computeBoundingBox();
    box.union(p.geometry.boundingBox!);
  }
  return box;
}

/** Makes the material a part is drawn with from the loaded one (light.ts, lookMaterial: Lambert or toon on the atlas,
 * docs/research/mobile-3d.md). Called once per source material; its parts share the result. */
export type MaterialFor = (src: THREE.Material) => THREE.Material;

function cached(make: MaterialFor): MaterialFor {
  const cache = new Map<THREE.Material, THREE.Material>();
  return (src) => {
    let m = cache.get(src);
    if (!m) cache.set(src, (m = make(src)));
    return m;
  };
}

/** A copy of a geometry with every attribute as plain 32-bit floats: the bundle stores its positions, normals, texture
 * coordinates and colours as normalized integers (tools/glb_pack.py, KHR_mesh_quantization), some in interleaved views,
 * and three's applyMatrix4 writes back into an attribute's own type, so metres would be clamped to the integers' -1 to 1.
 * The index is kept as it is. A geometry already in floats comes back as a plain clone. */
export function floatGeometry(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = src.clone();
  for (const [name, a] of Object.entries(src.attributes)) {
    const plain = a as THREE.BufferAttribute;
    if (!(a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute && plain.array instanceof Float32Array && !plain.normalized) continue;
    const size = a.itemSize;
    const f = new Float32Array(a.count * size);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < size; c++) f[i * size + c] = a.getComponent(i, c);
    out.setAttribute(name, new THREE.BufferAttribute(f, size));
  }
  return out;
}

/** A mesh's geometry in floats with its node's whole transform baked in: the model's own frame, in metres (the
 * quantized mesh's child node carries the box the integers were scaled into, tools/glb_pack.py). */
function bakedGeometry(mesh: THREE.Mesh): THREE.BufferGeometry {
  return floatGeometry(mesh.geometry).applyMatrix4(mesh.matrixWorld);
}

/** The lighter copies' triangles in a loaded bundle (tools/lite_bake.ts): each node of role "lite" draws a mesh that shares a
 * heavy primitive's attributes, its index the copy's corners, so the list is found by the primitive's position attribute
 * (three's loader makes one attribute an accessor). Throws when a mesh of LITE has no copy, so a bundle baked before
 * TOR-T32 shows at load (`npm run kinds`). */
export function liteIndices(root: THREE.Object3D): Map<THREE.BufferAttribute | THREE.InterleavedBufferAttribute, ArrayLike<number>> {
  const out = new Map<THREE.BufferAttribute | THREE.InterleavedBufferAttribute, ArrayLike<number>>();
  const named = new Set<string>();
  for (const node of root.children) {
    if (node.userData.role !== 'lite') continue;
    named.add(String(node.userData.mesh));
    node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && mesh.geometry.index) out.set(mesh.geometry.attributes.position, mesh.geometry.index.array);
    });
  }
  const missing = LITE.meshes.filter((m) => !named.has(m));
  if (missing.length) throw new Error(`the Synty bundle has no lighter copy of ${missing.join(', ')} (npm run kinds)`);
  return out;
}

/** Reads a loaded bundle's scene: every node whose extras say role "kind" is one model of its kind. Throws when a kind
 * has none, so a stale or partial bundle shows at load, not as a missing thing in play. A kind of SEE_UNDER is seen through
 * (seeThrough.ts) unless `see` is false. A part whose primitive has a lighter copy (liteIndices) carries it, made flat
 * (lite.ts); a copy that no part takes throws too. */
export function kindModels(root: THREE.Object3D, materialFor: MaterialFor, see = true): KindModels {
  const out: KindModels = KINDS.map(() => []);
  const lite = liteIndices(root);
  const used = new Set<ArrayLike<number>>();
  const index = new Map(KINDS.map((k, i) => [k.id, i]));
  const plain = cached(materialFor);
  const open = new Map(Object.entries(see ? SEE_UNDER : {}).map(([id, under]) => [id, cached((src) => seeThrough(materialFor(src), under))]));
  for (const node of [...root.children].sort((a, b) => a.name.localeCompare(b.name))) {
    if (node.userData.role !== 'kind') continue;
    const i = index.get(String(node.userData.kind));
    if (i === undefined) continue;
    const mat = open.get(KINDS[i].id) ?? plain;
    const parts: Model = [];
    node.updateMatrixWorld(true);
    node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const geometry = bakedGeometry(mesh);
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const part: Part = { geometry, material: mat(mats[0]) };
      if (isProp(mesh, node)) part.prop = true;
      if (node.userData.model !== undefined) part.model = String(node.userData.model);
      const index = lite.get(mesh.geometry.attributes.position);
      if (index) {
        part.lite = liteGeometry(geometry, index);
        used.add(index);
      }
      parts.push(part);
    });
    if (KINDS[i].id in CAST_PIECES) for (const p of parts) p.pieces = KINDS[i].id;
    out[i].push(parts);
  }
  const missing = KINDS.filter((_, i) => out[i].length === 0).map((k) => k.id);
  if (missing.length) throw new Error(`the Synty bundle has no model for ${missing.join(', ')} (npm run kinds)`);
  if (used.size !== lite.size) throw new Error(`${lite.size - used.size} of the bundle's lighter copies match no kind's part (npm run kinds)`);
  return out;
}

/** The scenery's roles: ground cover and the dressing inside the world (plants "green", the
 * yards' fixed props "fixed", TOR-T12-Q40, Q42). */
const SCENERY_ROLES = new Set(['cover', 'green', 'fixed']);

/** Reads a loaded bundle's scenery: every node whose extras give one of SCENERY_ROLES, by model name (the scenery
 * keeps its real size, tools/synty_build.py), and the corn, the hedge's bush, the ponds, our own trees
 * and the wall, which are made in code (fillers.ts, hedges.ts, woods.ts, crowns.ts, wall.ts). The trees past the wall are
 * as dark as the land there (PAST_LIGHT). `see` false leaves the trees whole over the saucer (light.ts, Look.see). */
export function sceneryModels(root: THREE.Object3D, materialFor: MaterialFor, see = true): Map<string, Part[]> {
  const out = new Map<string, Part[]>();
  const mat = cached(materialFor);
  const treeFor = (src: THREE.Material) => (see ? seeThrough(materialFor(src)) : materialFor(src));
  const treeMat = cached(treeFor);
  for (const node of root.children) {
    const role = node.userData.role;
    if (!SCENERY_ROLES.has(String(role))) continue;
    const parts: Part[] = [];
    const matFor = isTree(String(node.userData.model)) ? treeMat : mat;
    node.updateMatrixWorld(true);
    node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      parts.push({ geometry: bakedGeometry(mesh),
        material: node.userData.model === WHEAT ? materialFor(flatCover(mats[0])) : matFor(mats[0]) });
    });
    out.set(String(node.userData.model), parts);
  }
  out.set(CORN, cornParts(materialFor));
  out.set(HEDGE, hedgeParts(materialFor));
  out.set(POND, pondParts(materialFor));
  out.set(WALL, wallParts(materialFor));
  out.set(CROWN, crownParts(treeFor));
  out.set(CROWN_PAST, crownParts(materialFor, PAST_LIGHT, CROWN_PAST));
  return out;
}

/** The game bundle: the kinds' models and the scenery's. */
export interface Bundle {
  kinds: KindModels;
  scenery: Map<string, Part[]>;
}

export async function loadBundle(url: string, materialFor: MaterialFor, texMax = 0, see = true): Promise<Bundle> {
  return bundleFrom(await new GLTFLoader().loadAsync(url), materialFor, texMax, see);
}

/** The bundle from bytes already downloaded (the game's page fetches them itself, with retries: platform/download.ts). */
export async function parseBundle(bytes: ArrayBuffer, materialFor: MaterialFor, texMax = 0, see = true): Promise<Bundle> {
  return bundleFrom(await new GLTFLoader().parseAsync(bytes, ''), materialFor, texMax, see);
}

async function bundleFrom(gltf: { scene: THREE.Group }, materialFor: MaterialFor, texMax: number, see: boolean): Promise<Bundle> {
  if (texMax > 0) await shrinkTextures(gltf.scene, texMax);
  return { kinds: kindModels(gltf.scene, materialFor, see), scenery: sceneryModels(gltf.scene, materialFor, see) };
}

/** `&tex=2048|1024`: the bundle's textures scaled down to that side as they load, for the texture sheet (TOR-T12 chat 21,
 * the WebGL context lost on the iPhone with about 260 MB of textures); anything else keeps them. A preview only: the
 * size picked is cut when the bundle is built. */
export function readTexMax(v: string | null): number {
  const n = Number(v);
  return n === 2048 || n === 1024 ? n : 0;
}

/** Scales every texture of the bundle whose larger side is over `max` down to it, in the browser's best resampling. */
export async function shrinkTextures(root: THREE.Object3D, max: number): Promise<void> {
  const seen = new Set<THREE.Texture>();
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    for (const mat of Array.isArray(m) ? m : m ? [m] : []) {
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) seen.add(v);
    }
  });
  for (const t of seen) {
    const img = t.image as ImageBitmap | HTMLImageElement | undefined;
    const side = img ? Math.max(img.width, img.height) : 0;
    if (!img || side <= max) continue;
    const k = max / side;
    t.image = await createImageBitmap(img, { resizeWidth: Math.round(img.width * k), resizeHeight: Math.round(img.height * k),
      resizeQuality: 'high' });
    t.needsUpdate = true;
  }
}
