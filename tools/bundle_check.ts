// TOR-T12: checks a built Synty bundle (tools/synty_build.py) before the game loads it. It reads the GLB's JSON chunk, and
// its binary chunk where a check needs the data (the props' reach, the pictures' sizes): every kind of src/sim/kinds.ts has a model; each kind model's footprint, measured from its meshes' position
// bounds (not from the build's own extras), is its kind's radius (tuning.ts `kindRadius`) within the tolerance; every material's
// alphaMode is the one tools/synty_models.json asks for (a clipped slot MASK, a see-through colour BLEND, the rest
// OPAQUE; a slot with no rule there falls back to the build's own side file, <bundle>.json); no part carries a third UV
// layer (a stale FBX layer); and in the game set, every slot with a "gameTex" draws that picture (palette B's graded
// atlas, TOR-T12-Q25), read from the image's name, so a bundle built before the grade fails; and every ground piece
// (role "ground", Synty's terrain) draws the config's recolourOnto material, the Farm atlas (TOR-T12-Q59). A building's
// props (TOR-T12-Q34) are a child node of its model, role "prop": the footprint above is the building's own mesh, and
// every vertex of the props, read from the binary chunk, must lie inside the kind's footprint circle round the model's
// centre (the sim's footprint), the child untransformed. A building's own mesh (TOR-T20-Q7) has the half sides on X and
// Z that tuning.ts `kindBox` gives its walls, centred on the model, within the tolerance; one that stands on legs (`kindLegs`, TOR-T22-Q13)
// has them, what it holds below the smallest saucer, within 0.1 m of the box there. In the game set, a kind whose
// pick asks for a height ("lower", the silo, TOR-T20-Q14; "shorten", the windmill, TOR-T22-Q2) has it within the tolerance.
// In the game set the bundle is packed (tools/glb_pack.py, TOR-T35): both its extensions required, every picture a WebP
// and every position quantized; positions are read through the quantized mesh's child node (meshNode below), and
// picture sizes from a PNG's or a WebP's header.
//
// Run: node tools/bundle_check.ts art/synty-converted/farm_kinds.glb [--tolerance 0.02] [--set game|sheet]
// Exit 0 and "PASS ..." when every check holds; exit 1 and one line per miss otherwise.
import { readFileSync, existsSync } from 'node:fs';
import { KINDS } from '../src/sim/kinds.ts';
import { TUNING } from '../src/sim/tuning.ts';

export interface GltfJson {
  nodes?: { name?: string; mesh?: number; scale?: number[]; translation?: number[]; rotation?: number[];
    matrix?: number[]; children?: number[]; extras?: Record<string, unknown> }[];
  meshes?: { name?: string; primitives: { attributes: Record<string, number>; material?: number }[] }[];
  accessors?: { min?: number[]; max?: number[]; bufferView?: number; byteOffset?: number; count?: number;
    componentType?: number; type?: string; normalized?: boolean }[];
  bufferViews?: { byteOffset?: number; byteLength?: number; byteStride?: number }[];
  materials?: { name?: string; alphaMode?: string; pbrMetallicRoughness?: { baseColorTexture?: { index: number } } }[];
  textures?: { source?: number; extensions?: { EXT_texture_webp?: { source: number } } }[];
  images?: { name?: string; uri?: string; bufferView?: number; mimeType?: string }[];
  extensionsUsed?: string[];
  extensionsRequired?: string[];
}

type GltfNode = NonNullable<GltfJson['nodes']>[number];

/** The mesh a node draws and the transform its stored positions take to the node's own frame: the node's own mesh as it
 * is, or the mesh of its child that tools/glb_pack.py made (extras "quantized"), whose translation and uniform scale
 * turn the normalized integers back into metres. Null when the node draws none. */
export function meshNode(g: GltfJson, node: GltfNode): { mesh: number; scale: number; offset: [number, number, number] } | null {
  if (node.mesh !== undefined) return { mesh: node.mesh, scale: 1, offset: [0, 0, 0] };
  for (const ci of node.children ?? []) {
    const c = g.nodes?.[ci];
    if (c?.extras?.quantized !== true || c.mesh === undefined) continue;
    const t = c.translation ?? [0, 0, 0];
    return { mesh: c.mesh, scale: c.scale?.[0] ?? 1, offset: [t[0], t[1], t[2]] };
  }
  return null;
}

/** The texture's picture: its WebP (EXT_texture_webp, tools/glb_pack.py) or its plain source. */
export function textureImage(g: GltfJson, texture: number | undefined): number | undefined {
  const t = g.textures?.[texture ?? -1];
  return t?.extensions?.EXT_texture_webp?.source ?? t?.source;
}

const COMPONENT: Record<number, { bytes: number; read: (b: Buffer, o: number) => number; norm: number }> = {
  5126: { bytes: 4, read: (b, o) => b.readFloatLE(o), norm: 0 },
  5120: { bytes: 1, read: (b, o) => b.readInt8(o), norm: 127 },
  5121: { bytes: 1, read: (b, o) => b.readUInt8(o), norm: 255 },
  5122: { bytes: 2, read: (b, o) => b.readInt16LE(o), norm: 32767 },
  5123: { bytes: 2, read: (b, o) => b.readUInt16LE(o), norm: 65535 },
  5125: { bytes: 4, read: (b, o) => b.readUInt32LE(o), norm: 0 },
};
const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** One stored value as glTF reads it: a normalized integer turned to -1..1 (signed) or 0..1, as three's denormalize. */
function value(raw: number, ctype: number, normalized: boolean): number {
  const c = COMPONENT[ctype];
  return normalized && c.norm ? Math.max(raw / c.norm, -1) : raw;
}

/** An accessor's elements from the binary chunk, any component type, the buffer view's stride heeded and a normalized
 * integer turned to its -1..1 or 0..1 value. */
export function readAccessor(g: GltfJson, bin: Buffer, index: number): number[][] {
  const a = g.accessors?.[index];
  const c = COMPONENT[a?.componentType ?? -1];
  if (!a || !c || a.bufferView === undefined) throw new Error(`accessor ${index}: not a buffer-view accessor of a known type`);
  const n = WIDTH[a.type ?? ''] ?? 1;
  const v = g.bufferViews?.[a.bufferView] ?? {};
  const stride = v.byteStride ?? c.bytes * n;
  const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out: number[][] = [];
  for (let i = 0; i < (a.count ?? 0); i++) {
    const o = base + i * stride;
    out.push(Array.from({ length: n }, (_, k) => value(c.read(bin, o + k * c.bytes), a.componentType!, !!a.normalized)));
  }
  return out;
}

/** The JSON chunk of a GLB file (glTF 2.0 binary: a 12-byte header, then chunks of length, type, data). */
export function readGlbJson(buf: Buffer): GltfJson {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB file');
  const len = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== 0x4e4f534a) throw new Error('the first chunk is not JSON');
  return JSON.parse(buf.subarray(20, 20 + len).toString('utf8')) as GltfJson;
}

/** The binary chunk of a GLB file (the second chunk, type BIN), or null when it has none. */
export function readGlbBin(buf: Buffer): Buffer | null {
  const at = 20 + buf.readUInt32LE(12);
  if (at + 8 > buf.length || buf.readUInt32LE(at + 4) !== 0x004e4942) return null;
  return buf.subarray(at + 8, at + 8 + buf.readUInt32LE(at));
}

/** A node's vertices in its own frame, metres: each POSITION read from the binary chunk (VEC3, float or quantized),
 * through meshNode's transform. */
export function positions(g: GltfJson, bin: Buffer, node: GltfNode): number[][] {
  const m = meshNode(g, node);
  if (!m) throw new Error(`node ${node.name}: no mesh`);
  const out: number[][] = [];
  for (const p of g.meshes?.[m.mesh]?.primitives ?? []) {
    if (g.accessors?.[p.attributes.POSITION]?.type !== 'VEC3') throw new Error(`node ${node.name}: positions are not VEC3`);
    for (const v of readAccessor(g, bin, p.attributes.POSITION)) out.push(v.map((x, k) => x * m.scale + m.offset[k]));
  }
  return out;
}

/** How far a node's vertices reach from the vertical axis through the origin, from above (X and Z; glTF is Y-up). */
export function reach(g: GltfJson, bin: Buffer, node: GltfNode): number {
  return positions(g, bin, node).reduce((r, p) => Math.max(r, Math.hypot(p[0], p[2])), 0);
}

/** A mesh's footprint from above: the circle round its bounds on X and Z (glTF is Y-up), times the node's scale; and
 * the bounds' half sides and centre on X and Z, for a building's walls. */
export function footprint(g: GltfJson, node: GltfNode):
  { radius: number; height: number; half: [number, number]; centre: [number, number] } {
  const m = meshNode(g, node);
  const mesh = g.meshes?.[m?.mesh ?? -1];
  if (!m || !mesh) throw new Error(`node ${node.name} has no mesh`);
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const p of mesh.primitives) {
    const a = g.accessors?.[p.attributes.POSITION];
    if (!a?.min || !a.max) throw new Error(`node ${node.name}: a primitive's positions carry no bounds`);
    const at = (x: number, i: number) => value(x, a.componentType ?? 5126, !!a.normalized) * m.scale + m.offset[i];
    for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], at(a.min[i], i)); hi[i] = Math.max(hi[i], at(a.max[i], i)); }
  }
  const s = node.scale ?? [1, 1, 1];
  return {
    radius: 0.5 * Math.hypot((hi[0] - lo[0]) * s[0], (hi[2] - lo[2]) * s[2]), height: (hi[1] - lo[1]) * s[1],
    half: [0.5 * (hi[0] - lo[0]) * s[0], 0.5 * (hi[2] - lo[2]) * s[2]],
    centre: [0.5 * (hi[0] + lo[0]) * s[0], 0.5 * (hi[2] + lo[2]) * s[2]],
  };
}

/** How high the smallest saucer flies, metres (the view's SAUCER_HEIGHT): what a model holds below it is what it stands on. */
const LOWEST = 3.2;
/** How far a building's legs may lie from their box, metres. */
const LEGS_OFF = 0.1;

/** Every kind on legs (tuning.ts `kindLegs`) whose model, below the smallest saucer, is not the box given there; one line a miss. */
export function checkLegs(g: GltfJson, bin: Buffer | null): string[] {
  const miss: string[] = [];
  for (const [id, [hx, hz, ahead]] of Object.entries(TUNING.kindLegs)) {
    for (const n of (g.nodes ?? []).filter((x) => x.extras?.role === 'kind' && x.extras.kind === id)) {
      if (!bin) { miss.push(`kind ${id}: its legs cannot be measured without the binary chunk`); continue; }
      const s = n.scale ?? [1, 1, 1];
      const low = positions(g, bin, n).map((p) => p.map((v, a) => v * s[a])).filter((p) => p[1] < LOWEST);
      const got = [0, 2].flatMap((a) => [Math.min(...low.map((p) => p[a])), Math.max(...low.map((p) => p[a]))]);
      const want = [-hx, hx, ahead - hz, ahead + hz];
      if (got.every((v, k) => Math.abs(v - want[k]) <= LEGS_OFF)) continue;
      const say = (v: number[]) => `x ${v[0].toFixed(2)} to ${v[1].toFixed(2)}, z ${v[2].toFixed(2)} to ${v[3].toFixed(2)}`;
      miss.push(`kind ${id}: ${n.name} reaches ${say(got)} m below ${LOWEST} m, kindLegs asks ${say(want)} (within ${LEGS_OFF.toFixed(2)} m)`);
    }
  }
  return miss;
}

/** The game set's largest texture side (TOR-T12-Q73). */
export const GAME_MAX_TEXTURE = 2048;

export interface CheckOptions {
  tolerance: number;
  /** Material name -> the alphaMode asked for. */
  alpha: Record<string, string>;
  /** Material name -> the picture it must draw (a file name; compared without folder and extension). */
  atlas?: Record<string, string>;
  /** The material every ground piece must draw (the config's recolourOnto, TOR-T12-Q59: all ground on the Farm atlas). */
  ground?: string;
  /** The GLB's binary chunk, for the props' vertices (TOR-T12-Q34); props without it are a miss. */
  bin?: Buffer | null;
  /** The largest side any texture may have, pixels (TOR-T12-Q73: 2048 in the game set; the phone lost its WebGL
   * context with two 4096 atlases); read from each PNG's or WebP's header in the binary chunk. */
  maxTexture?: number;
  /** The bundle must be packed (tools/glb_pack.py, TOR-T35): the game set. */
  packed?: boolean;
  /** Kind -> the height its pick asks for, metres (the config's "lower" or "shorten", TOR-T20-Q14, TOR-T22-Q2). */
  heights?: Record<string, number>;
}

/** A PNG's width and height from its header, or null when the bytes are not a PNG. */
export function pngSize(b: Buffer): { w: number; h: number } | null {
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47 || b.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

/** A WebP's width and height from its header (lossless VP8L, lossy VP8 or extended VP8X), or null when the bytes are not
 * a WebP. */
export function webpSize(b: Buffer): { w: number; h: number } | null {
  if (b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8L' && b[20] === 0x2f) {
    const bits = b.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (kind === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8X') return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 };
  return null;
}

/** Every miss, one line each; empty when the bundle passes. */
export function checkBundle(g: GltfJson, opt: CheckOptions): string[] {
  const miss: string[] = [];
  const nodes = (g.nodes ?? []).filter((n) => n.extras?.role === 'kind');
  for (const k of KINDS) {
    const mine = nodes.filter((n) => n.extras?.kind === k.id);
    if (mine.length === 0) { miss.push(`kind ${k.id}: no model`); continue; }
    const want = TUNING.kindRadius[k.id];
    for (const n of mine) {
      const { radius, height, half, centre } = footprint(g, n);
      if (Math.abs(radius - want) > want * opt.tolerance) {
        miss.push(`kind ${k.id}: ${n.name} has a footprint of radius ${radius.toFixed(3)} m, its kind asks ${want} m (tolerance ${opt.tolerance * 100}%)`);
      }
      const tall = opt.heights?.[k.id];
      if (tall !== undefined && Math.abs(height - tall) > tall * opt.tolerance) {
        miss.push(`kind ${k.id}: ${n.name} is ${height.toFixed(2)} m tall, its pick asks ${tall} m (tolerance ${opt.tolerance * 100}%)`);
      }
      if (k.building) {
        // The building's walls (TOR-T20-Q7; the sim's but for a kind on legs, checkLegs): the box tuning.ts `kindBox` gives, centred on the thing, its x and z the
        // model's (the props, a child, left out).
        const box = TUNING.kindBox[k.id];
        if (!box) miss.push(`kind ${k.id}: a building with no walls in tuning.ts kindBox`);
        else if ([0, 1].some((a) => Math.abs(half[a] - box[a]) > box[a] * opt.tolerance || Math.abs(centre[a]) > box[a] * opt.tolerance)) {
          miss.push(`kind ${k.id}: ${n.name} has walls ${half[0].toFixed(2)} x ${half[1].toFixed(2)} m centred at (${centre[0].toFixed(2)}, ${centre[1].toFixed(2)}), kindBox asks ${box[0]} x ${box[1]} m centred (tolerance ${opt.tolerance * 100}%)`);
        }
      }
      for (const ci of n.children ?? []) {
        const c = g.nodes![ci];
        if (c.extras?.role !== 'prop') continue;
        if (c.translation || c.rotation || c.scale || c.matrix) { miss.push(`kind ${k.id}: ${c.name} is transformed; props are baked in the building's frame`); continue; }
        if (!opt.bin) { miss.push(`kind ${k.id}: ${c.name} cannot be measured without the binary chunk`); continue; }
        const s = n.scale?.[0] ?? 1;
        const r = reach(g, opt.bin, c) * s;
        if (r > want * (1 + opt.tolerance)) miss.push(`kind ${k.id}: ${c.name} reaches ${r.toFixed(3)} m from the centre, outside its kind's footprint of ${want} m`);
      }
    }
  }
  for (const n of nodes) {
    for (const p of g.meshes?.[meshNode(g, n)?.mesh ?? -1]?.primitives ?? []) {
      if ('TEXCOORD_2' in p.attributes) miss.push(`${n.name}: a part carries a third UV layer`);
    }
  }
  if (opt.ground) {
    for (const n of (g.nodes ?? []).filter((x) => x.extras?.role === 'ground')) {
      for (const p of g.meshes?.[meshNode(g, n)?.mesh ?? -1]?.primitives ?? []) {
        const got = g.materials?.[p.material ?? -1]?.name ?? '(none)';
        if (got !== opt.ground) miss.push(`ground ${n.name}: draws ${got}, asked ${opt.ground}`);
      }
    }
  }
  const stem = (f: string) => (f.split(/[\\/]/).pop() ?? '').replace(/\.[a-z0-9]+$/i, '').toLowerCase();
  for (const [name, file] of Object.entries(opt.atlas ?? {})) {
    const m = (g.materials ?? []).find((x) => x.name === name);
    if (!m) { miss.push(`material ${name}: not in the bundle, asked to draw ${file}`); continue; }
    const ti = m.pbrMetallicRoughness?.baseColorTexture?.index;
    const img = g.images?.[textureImage(g, ti) ?? -1];
    const got = img ? stem(img.name ?? img.uri ?? '') : '(no texture)';
    if (got !== stem(file)) miss.push(`material ${name}: draws ${got}, asked ${stem(file)}`);
  }
  if (opt.maxTexture !== undefined) {
    for (const im of g.images ?? []) {
      const bv = g.bufferViews?.[im.bufferView ?? -1];
      const at = bv?.byteOffset ?? 0;
      const bytes = bv && opt.bin ? opt.bin.subarray(at, at + (bv.byteLength ?? 0)) : null;
      const size = bytes ? pngSize(bytes) ?? webpSize(bytes) : null;
      if (!size) miss.push(`image ${im.name ?? '?'}: no PNG or WebP in the binary chunk to measure`);
      else if (Math.max(size.w, size.h) > opt.maxTexture) miss.push(`image ${im.name ?? '?'}: ${size.w}x${size.h}, over ${opt.maxTexture}`);
    }
  }
  if (opt.packed) {
    for (const ext of ['KHR_mesh_quantization', 'EXT_texture_webp']) {
      if (!g.extensionsRequired?.includes(ext)) miss.push(`the bundle does not require ${ext}: not packed (python tools/glb_pack.py)`);
    }
    const some = (what: string, names: string[]) => { if (names.length) miss.push(`${names.length} ${what} (${names.slice(0, 3).join(', ')}${names.length > 3 ? ', ...' : ''})`); };
    some('images not WebP', (g.images ?? []).filter((im) => im.mimeType !== 'image/webp').map((im) => im.name ?? '?'));
    some('textures with no EXT_texture_webp source', (g.textures ?? []).flatMap((t, k) => (t.extensions?.EXT_texture_webp ? [] : [String(k)])));
    some('meshes with positions not quantized', (g.meshes ?? []).flatMap((mesh, k) => mesh.primitives.some((p) => {
      const a = g.accessors?.[p.attributes.POSITION];
      return a?.componentType !== 5122 || !a.normalized;
    }) ? [mesh.name ?? String(k)] : []));
  }
  for (const m of g.materials ?? []) {
    const name = m.name ?? '';
    const got = m.alphaMode ?? 'OPAQUE';
    const want = opt.alpha[name];
    if (want === undefined) miss.push(`material ${name}: no alphaMode asked for it`);
    else if (got !== want) miss.push(`material ${name}: alphaMode ${got}, asked ${want}`);
  }
  return miss;
}

interface SlotRule { tex?: string; gameTex?: string; clip?: boolean; color?: number[] }

/** The picture each material of the game set must draw: the slots' "gameTex" (palette B's atlas, TOR-T12-Q25). */
export function askedAtlas(config: { packs: Record<string, { slots?: Record<string, SlotRule> }> }): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [pack, p] of Object.entries(config.packs)) {
    for (const [slot, r] of Object.entries(p.slots ?? {})) if (r.gameTex) out[`${pack}:${slot}`] = r.gameTex;
  }
  return out;
}

/** The height each kind's pick asks for (its "lower", TOR-T20-Q14, or "shorten", TOR-T22-Q2); a kind with none is left out. */
export function askedHeights(config: { kinds: Record<string, { pick: (string | { lower?: { height: number }; shorten?: { height: number } })[] }> }): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [kind, k] of Object.entries(config.kinds)) {
    for (const p of k.pick) if (typeof p !== 'string' && (p.lower ?? p.shorten)) out[kind] = (p.lower ?? p.shorten)!.height;
  }
  return out;
}

/** The alphaMode asked for each material ("pack:slot"): the config's slot rules, else the build's side file. */
export function askedAlpha(config: { packs: Record<string, { slots?: Record<string, SlotRule> }> },
  side: { alphaMode?: Record<string, string> } | null): Record<string, string> {
  const out: Record<string, string> = { ...(side?.alphaMode ?? {}) };
  for (const [pack, p] of Object.entries(config.packs)) {
    for (const [slot, r] of Object.entries(p.slots ?? {})) {
      out[`${pack}:${slot}`] = r.clip ? 'MASK' : r.color && r.color[3] < 1 ? 'BLEND' : 'OPAQUE';
    }
  }
  return out;
}

function main(argv: string[]): number {
  const ti = argv.indexOf('--tolerance');
  const tolerance = ti >= 0 ? Number(argv[ti + 1]) : 0.02;
  const si = argv.indexOf('--set');
  const set = si >= 0 ? argv[si + 1] : 'game';
  const file = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--tolerance' && argv[i - 1] !== '--set');
  if (!file || (set !== 'game' && set !== 'sheet')) { console.log('usage: node tools/bundle_check.ts <bundle.glb> [--tolerance 0.02] [--set game|sheet]'); return 1; }
  const buf = readFileSync(file);
  const g = readGlbJson(buf);
  const sidePath = file.replace(/\.glb$/, '.json');
  const side = existsSync(sidePath) ? JSON.parse(readFileSync(sidePath, 'utf8')) : null;
  const config = JSON.parse(readFileSync(new URL('./synty_models.json', import.meta.url), 'utf8'));
  const onto = config.recolourOnto ? `${config.recolourOnto.pack}:${config.recolourOnto.slot}` : undefined;
  const miss = checkBundle(g, { tolerance, alpha: askedAlpha(config, side), atlas: set === 'game' ? askedAtlas(config) : {},
    ground: onto, bin: readGlbBin(buf), maxTexture: set === 'game' ? GAME_MAX_TEXTURE : undefined, packed: set === 'game',
    heights: set === 'game' ? askedHeights(config) : {} });
  if (set === 'game') miss.push(...checkLegs(g, readGlbBin(buf)));
  const kinds = (g.nodes ?? []).filter((n) => n.extras?.role === 'kind').length;
  if (miss.length) { for (const m of miss) console.log(`MISS ${m}`); console.log(`FAIL ${file}: ${miss.length} miss(es)`); return 1; }
  const props = (g.nodes ?? []).filter((n) => n.extras?.role === 'prop').length;
  console.log(`PASS ${file}: ${KINDS.length} kinds, ${kinds} kind models, ${props} prop parts, ${(g.materials ?? []).length} materials, tolerance ${tolerance * 100}%, set ${set}`);
  return 0;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('bundle_check.ts')) {
  process.exitCode = main(process.argv.slice(2));
}
