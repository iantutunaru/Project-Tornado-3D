// TOR-T32-Q19: bakes the lighter copies of the heavy kinds into the game bundle, as `npm run kinds`'s step after
// tools/glb_pack.py. For each primitive of the meshes in LITE (src/view/lite.ts) whose material does not blend, it runs
// meshoptimizer's simplifyWithAttributes exactly as the sheet's copies were made (docs/research/t32/lighter_page.js): the
// vertices read as the game reads them (metres, uv and colour as 32-bit floats), welded on position, uv and colour, half the
// triangles with a 2% error cap and Permissive. It stores only the copy's corners, as indices into the primitive's own vertices
// (about 105 KB for the six), in a new mesh whose primitive shares the source's attributes and material, on a new top-level
// node of role "lite" (extras: the source mesh's name, the share, the cap) with the source node's translation and scale. The
// game makes the flat copies from them as it loads (src/view/models.ts, liteIndices; lite.ts, liteGeometry).
//
// Run: node tools/lite_bake.ts <bundle.glb> [--check]
// Without --check the bundle is baked in place (written to <bundle>.tmp, checked, renamed); --check bakes nothing and checks
// the copies already there. Exit 1 with no file written when the bundle is baked already, lacks a mesh of LITE, or holds one
// this script cannot read the same way as the game (a mesh used by two nodes, a parent that moves, no index, not triangles).
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier } from 'meshoptimizer';
import { LITE } from '../src/view/lite.ts';
import { readAccessor, readGlbBin, readGlbJson, type GltfJson } from './bundle_check.ts';

type Lite = typeof LITE;
type Node = NonNullable<GltfJson['nodes']>[number];
type Prim = NonNullable<GltfJson['meshes']>[number]['primitives'][number] & { indices?: number; mode?: number };
type Simplifier = typeof MeshoptSimplifier;

/** The welding key's grid: 1e-5 of a metre, of a texture side, of a colour step (lighter_page.js). */
const WELD = 1e5;
/** The attributes' weights against the positions: uv and colour (lighter_page.js). */
const WEIGHTS = [1, 1, 0.5, 0.5, 0.5];

/**
 * The corners of a primitive's lighter copy, as indices into its own vertices: `pos` (3 a vertex), `uv` (2), `col` (`colSize`
 * a vertex, the first 3 used) as the game draws them; `index` its triangles. Vertices equal in position, uv and colour are
 * welded first, so the simplifier sees the mesh whole; each corner of the result names the first vertex of its weld.
 */
export function liteIndex(S: Simplifier, pos: Float32Array, uv: Float32Array, col: Float32Array, colSize: number,
  index: Uint32Array, share: number, error: number): Uint32Array {
  const n = pos.length / 3;
  const weld = new Map<string, number>();
  const rep: number[] = [];
  const wp: number[] = [];
  const wa: number[] = [];
  const remap = new Uint32Array(n);
  for (let v = 0; v < n; v++) {
    const parts = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], uv[v * 2], uv[v * 2 + 1],
      col[v * colSize], col[v * colSize + 1], col[v * colSize + 2]];
    const key = parts.map((x) => Math.round(x * WELD)).join(',');
    let w = weld.get(key);
    if (w === undefined) {
      w = rep.length;
      weld.set(key, w);
      rep.push(v);
      wp.push(parts[0], parts[1], parts[2]);
      wa.push(parts[3], parts[4], parts[5], parts[6], parts[7]);
    }
    remap[v] = w;
  }
  const idx = Uint32Array.from(index, (i) => remap[i]);
  const target = Math.floor((idx.length * share) / 3) * 3;
  const [out] = S.simplifyWithAttributes(idx, Float32Array.from(wp), 3, Float32Array.from(wa), 5, WEIGHTS, null, target, error, ['Permissive']);
  return Uint32Array.from(out, (w) => rep[w]);
}

/** An accessor's values as the game holds them: read as glTF reads them (bundle_check.ts), each rounded to a 32-bit float,
 * then, for positions, through the node's scale and offset and rounded again (three's applyMatrix4 on a Float32Array). */
function floats(g: GltfJson, bin: Buffer, accessor: number, scale = 1, offset: readonly number[] | null = null): { data: Float32Array; size: number } {
  const rows = readAccessor(g, bin, accessor);
  const size = rows[0]?.length ?? 0;
  const data = new Float32Array(rows.length * size);
  rows.forEach((r, i) => r.forEach((x, k) => {
    const f = Math.fround(x);
    data[i * size + k] = offset ? Math.fround(f * scale + offset[k]) : f;
  }));
  return { data, size };
}

/** The node that holds mesh `mi`; throws unless exactly one node holds it, it only moves and scales, and none of the nodes
 * above it moves, so its own translation and scale place the mesh in the scene. */
function holder(g: GltfJson, mi: number, name: string): Node {
  const nodes = g.nodes ?? [];
  const at = nodes.flatMap((n, i) => (n.mesh === mi ? [i] : []));
  if (at.length !== 1) throw new Error(`${name}: held by ${at.length} nodes, not one`);
  const node = nodes[at[0]];
  if (node.rotation || node.matrix) throw new Error(`${name}: its node turns or holds a matrix`);
  for (let i = at[0], up = 0; up <= nodes.length; up++) {
    const parent = nodes.findIndex((n) => n.children?.includes(i));
    if (parent < 0) return node;
    const p = nodes[parent];
    if (p.translation || p.rotation || p.scale || p.matrix) throw new Error(`${name}: a node above it moves`);
    i = parent;
  }
  throw new Error(`${name}: its nodes loop`);
}

/** The primitives of mesh `mi` that get a copy: those with an index, as triangles, whose material does not blend. */
function heavyPrims(g: GltfJson, mi: number, name: string): { prim: Prim; k: number }[] {
  const out: { prim: Prim; k: number }[] = [];
  (g.meshes![mi].primitives as Prim[]).forEach((prim, k) => {
    if (g.materials?.[prim.material ?? -1]?.alphaMode === 'BLEND') return;
    if (prim.indices === undefined) throw new Error(`${name}: primitive ${k} has no index`);
    if ((prim.mode ?? 4) !== 4) throw new Error(`${name}: primitive ${k} is not triangles`);
    out.push({ prim, k });
  });
  return out;
}

/** Bakes the copies into a GLB's bytes and returns the new GLB; throws on a bundle it should not touch (see the header). */
export function bakeLite(S: Simplifier, glb: Buffer, lite: Lite = LITE): Buffer {
  const g = readGlbJson(glb);
  const bin = readGlbBin(glb);
  if (!bin || (g as { buffers?: unknown[] }).buffers?.length !== 1) throw new Error('the bundle has no single binary buffer');
  if ((g.nodes ?? []).some((n) => n.extras?.role === 'lite')) throw new Error('the bundle is baked already (npm run kinds builds it anew)');
  const chunks: Buffer[] = [bin];
  let length = bin.length;
  const views = (g.bufferViews ??= []) as { buffer?: number; byteOffset?: number; byteLength?: number; target?: number }[];
  const accessors = (g.accessors ??= []);
  const meshes = g.meshes!;
  const nodes = (g.nodes ??= []);
  const scene = (g as { scenes: { nodes: number[] }[]; scene?: number }).scenes[(g as { scene?: number }).scene ?? 0];
  for (const name of lite.meshes) {
    const mi = meshes.findIndex((m) => m.name === name);
    if (mi < 0) throw new Error(`${name}: no such mesh in the bundle`);
    const node = holder(g, mi, name);
    const scale = node.scale?.[0] ?? 1;
    const offset = node.translation ?? [0, 0, 0];
    if (node.scale && (node.scale[1] !== scale || node.scale[2] !== scale)) throw new Error(`${name}: its node's scale is not uniform`);
    const prims: Prim[] = [];
    for (const { prim } of heavyPrims(g, mi, name)) {
      const pos = floats(g, bin, prim.attributes.POSITION, scale, offset).data;
      const uv = floats(g, bin, prim.attributes.TEXCOORD_0).data;
      const col = floats(g, bin, prim.attributes.COLOR_0);
      const index = Uint32Array.from(readAccessor(g, bin, prim.indices!).map((r) => r[0]));
      const corners = liteIndex(S, pos, uv, col.data, col.size, index, lite.share, lite.error);
      const wide = pos.length / 3 > 65535;
      const bytes = Buffer.from((wide ? Uint32Array.from(corners) : Uint16Array.from(corners)).buffer);
      const pad = (4 - (length % 4)) % 4;
      if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; }
      views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, target: 34963 });
      chunks.push(bytes);
      length += bytes.length;
      accessors.push({ bufferView: views.length - 1, componentType: wide ? 5125 : 5123, count: corners.length, type: 'SCALAR' });
      prims.push({ attributes: { ...prim.attributes }, indices: accessors.length - 1, ...(prim.material === undefined ? {} : { material: prim.material }) });
    }
    meshes.push({ name: `${name}_lite`, primitives: prims });
    nodes.push({ name: `${name}_lite`, mesh: meshes.length - 1,
      ...(node.translation ? { translation: [...node.translation] } : {}), ...(node.scale ? { scale: [...node.scale] } : {}),
      extras: { role: 'lite', mesh: name, share: lite.share, error: lite.error } });
    scene.nodes.push(nodes.length - 1);
  }
  const pad = (4 - (length % 4)) % 4;
  if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; }
  (g as { buffers: { byteLength: number }[] }).buffers[0].byteLength = length;
  return writeGlb(g, Buffer.concat(chunks, length));
}

/** A GLB of a glTF's JSON and binary chunk, each padded to 4 bytes (the JSON with spaces). */
export function writeGlb(g: GltfJson, bin: Buffer): Buffer {
  let json = Buffer.from(JSON.stringify(g), 'utf8');
  const jp = (4 - (json.length % 4)) % 4;
  if (jp) json = Buffer.concat([json, Buffer.alloc(jp, 0x20)]);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
  const jh = Buffer.alloc(8);
  jh.writeUInt32LE(json.length, 0);
  jh.writeUInt32LE(0x4e4f534a, 4);
  const bh = Buffer.alloc(8);
  bh.writeUInt32LE(bin.length, 0);
  bh.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, jh, json, bh, bin]);
}

/** What is wrong with a bundle's copies, one line each (none when all hold): every mesh of LITE has one node of role "lite"
 * with its node's translation and scale, a primitive for each of its primitives that gets a copy, sharing that one's
 * attributes and material, whose index names its vertices only, as triangles, at most `share` of its triangles and more
 * than none. */
export function checkLite(g: GltfJson, bin: Buffer, lite: Lite = LITE): string[] {
  const miss: string[] = [];
  const meshes = g.meshes ?? [];
  for (const name of lite.meshes) {
    const mi = meshes.findIndex((m) => m.name === name);
    if (mi < 0) { miss.push(`${name}: no such mesh`); continue; }
    const at = (g.nodes ?? []).filter((n) => n.extras?.role === 'lite' && n.extras.mesh === name);
    if (at.length !== 1) { miss.push(`${name}: ${at.length} lighter copies, not one`); continue; }
    const copy = at[0];
    let src: Node;
    let prims: { prim: Prim; k: number }[];
    try { src = holder(g, mi, name); prims = heavyPrims(g, mi, name); } catch (e) { miss.push((e as Error).message); continue; }
    if (JSON.stringify(copy.translation ?? null) !== JSON.stringify(src.translation ?? null)
      || JSON.stringify(copy.scale ?? null) !== JSON.stringify(src.scale ?? null)) miss.push(`${name}: the copy is not placed as its source`);
    const cp = (meshes[copy.mesh ?? -1]?.primitives ?? []) as Prim[];
    if (cp.length !== prims.length) { miss.push(`${name}: ${cp.length} primitives in the copy for ${prims.length}`); continue; }
    prims.forEach(({ prim, k }, j) => {
      const c = cp[j];
      if (JSON.stringify(c.attributes) !== JSON.stringify(prim.attributes) || c.material !== prim.material) {
        miss.push(`${name} ${k}: the copy does not share its attributes and material`);
        return;
      }
      const verts = g.accessors?.[prim.attributes.POSITION]?.count ?? 0;
      const tris = (g.accessors?.[prim.indices!]?.count ?? 0) / 3;
      const corners = c.indices === undefined ? [] : readAccessor(g, bin, c.indices).map((r) => r[0]);
      if (corners.length === 0 || corners.length % 3 !== 0) miss.push(`${name} ${k}: ${corners.length} corners, not triangles`);
      if (corners.some((v) => v >= verts)) miss.push(`${name} ${k}: a corner past the ${verts} vertices`);
      if (corners.length / 3 > tris * lite.share) miss.push(`${name} ${k}: ${corners.length / 3} triangles, over ${lite.share} of ${tris}`);
    });
  }
  return miss;
}

async function main(argv: string[]): Promise<number> {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) { console.log('usage: node tools/lite_bake.ts <bundle.glb> [--check]'); return 1; }
  const buf = readFileSync(file);
  if (argv.includes('--check')) {
    const miss = checkLite(readGlbJson(buf), readGlbBin(buf)!);
    for (const m of miss) console.log(`MISS ${m}`);
    console.log(miss.length ? `FAIL ${file}: ${miss.length} miss(es)` : `PASS ${file}: ${LITE.meshes.length} lighter copies`);
    return miss.length ? 1 : 0;
  }
  await MeshoptSimplifier.ready;
  let out: Buffer;
  try { out = bakeLite(MeshoptSimplifier, buf); } catch (e) { console.log(`lite_bake: ${(e as Error).message}`); return 1; }
  const miss = checkLite(readGlbJson(out), readGlbBin(out)!);
  if (miss.length) { for (const m of miss) console.log(`MISS ${m}`); console.log('lite_bake: the baked copies fail their check; nothing written'); return 1; }
  writeFileSync(`${file}.tmp`, out);
  renameSync(`${file}.tmp`, file);
  const g = readGlbJson(out);
  const rows = (g.nodes ?? []).filter((n) => n.extras?.role === 'lite').map((n) => {
    const prims = (g.meshes![n.mesh!].primitives as Prim[]);
    return `${String(n.extras!.mesh)} ${prims.map((p) => g.accessors![p.indices!].count! / 3).join('+')}`;
  });
  console.log(`lite_bake: ${file} ${buf.length} -> ${out.length} bytes; triangles: ${rows.join(', ')}`);
  return 0;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('tools/lite_bake.ts')) {
  process.exitCode = await main(process.argv.slice(2));
}
