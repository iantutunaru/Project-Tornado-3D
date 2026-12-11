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
    componentType?: number; type?: string }[];
  bufferViews?: { byteOffset?: number; byteLength?: number; byteStride?: number }[];
  materials?: { name?: string; alphaMode?: string; pbrMetallicRoughness?: { baseColorTexture?: { index: number } } }[];
  textures?: { source?: number }[];
  images?: { name?: string; uri?: string; bufferView?: number }[];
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

/** A mesh's vertices: each POSITION read from the binary chunk (float VEC3 only). */
function positions(g: GltfJson, bin: Buffer, meshIndex: number): number[][] {
  const out: number[][] = [];
  for (const p of g.meshes?.[meshIndex]?.primitives ?? []) {
    const a = g.accessors?.[p.attributes.POSITION];
    if (!a || a.componentType !== 5126 || a.type !== 'VEC3' || a.bufferView === undefined) throw new Error(`mesh ${meshIndex}: positions are not float VEC3 in a buffer view`);
    const v = g.bufferViews?.[a.bufferView] ?? {};
    const stride = v.byteStride ?? 12;
    const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    for (let i = 0; i < (a.count ?? 0); i++) {
      const o = base + i * stride;
      out.push([bin.readFloatLE(o), bin.readFloatLE(o + 4), bin.readFloatLE(o + 8)]);
    }
  }
  return out;
}

/** How far a mesh's vertices reach from the vertical axis through the origin, from above (X and Z; glTF is Y-up). */
export function reach(g: GltfJson, bin: Buffer, meshIndex: number): number {
  return positions(g, bin, meshIndex).reduce((r, p) => Math.max(r, Math.hypot(p[0], p[2])), 0);
}

/** A mesh's footprint from above: the circle round its bounds on X and Z (glTF is Y-up), times the node's scale; and
 * the bounds' half sides and centre on X and Z, for a building's walls. */
export function footprint(g: GltfJson, node: NonNullable<GltfJson['nodes']>[number]):
  { radius: number; height: number; half: [number, number]; centre: [number, number] } {
  const mesh = g.meshes?.[node.mesh ?? -1];
  if (!mesh) throw new Error(`node ${node.name} has no mesh`);
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const p of mesh.primitives) {
    const a = g.accessors?.[p.attributes.POSITION];
    if (!a?.min || !a.max) throw new Error(`node ${node.name}: a primitive's positions carry no bounds`);
    for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], a.min[i]); hi[i] = Math.max(hi[i], a.max[i]); }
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
      const low = positions(g, bin, n.mesh ?? -1).map((p) => p.map((v, a) => v * s[a])).filter((p) => p[1] < LOWEST);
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
   * context with two 4096 atlases); read from each PNG's header in the binary chunk. */
  maxTexture?: number;
  /** Kind -> the height its pick asks for, metres (the config's "lower" or "shorten", TOR-T20-Q14, TOR-T22-Q2). */
  heights?: Record<string, number>;
}

/** A PNG's width and height from its header, or null when the bytes are not a PNG. */
export function pngSize(b: Buffer): { w: number; h: number } | null {
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47 || b.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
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
        const r = reach(g, opt.bin, c.mesh ?? -1) * s;
        if (r > want * (1 + opt.tolerance)) miss.push(`kind ${k.id}: ${c.name} reaches ${r.toFixed(3)} m from the centre, outside its kind's footprint of ${want} m`);
      }
    }
  }
  for (const n of nodes) {
    for (const p of g.meshes?.[n.mesh ?? -1]?.primitives ?? []) {
      if ('TEXCOORD_2' in p.attributes) miss.push(`${n.name}: a part carries a third UV layer`);
    }
  }
  if (opt.ground) {
    for (const n of (g.nodes ?? []).filter((x) => x.extras?.role === 'ground')) {
      for (const p of g.meshes?.[n.mesh ?? -1]?.primitives ?? []) {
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
    const img = g.images?.[g.textures?.[ti ?? -1]?.source ?? -1];
    const got = img ? stem(img.name ?? img.uri ?? '') : '(no texture)';
    if (got !== stem(file)) miss.push(`material ${name}: draws ${got}, asked ${stem(file)}`);
  }
  if (opt.maxTexture !== undefined) {
    for (const im of g.images ?? []) {
      const bv = g.bufferViews?.[im.bufferView ?? -1];
      const at = bv?.byteOffset ?? 0;
      const size = bv && opt.bin ? pngSize(opt.bin.subarray(at, at + (bv.byteLength ?? 0))) : null;
      if (!size) miss.push(`image ${im.name ?? '?'}: no PNG in the binary chunk to measure`);
      else if (Math.max(size.w, size.h) > opt.maxTexture) miss.push(`image ${im.name ?? '?'}: ${size.w}x${size.h}, over ${opt.maxTexture}`);
    }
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
    ground: onto, bin: readGlbBin(buf), maxTexture: set === 'game' ? GAME_MAX_TEXTURE : undefined,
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
