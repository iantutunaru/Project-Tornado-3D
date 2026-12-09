// TOR-T12: checks a built Synty bundle (tools/synty_build.py) before the game loads it. It reads only the GLB's JSON
// chunk: every kind of src/sim/kinds.ts has a model; each kind model's footprint, measured from its meshes' position
// bounds (not from the build's own extras), is its size class's radius within the tolerance; every material's
// alphaMode is the one tools/synty_models.json asks for (a clipped slot MASK, a see-through colour BLEND, the rest
// OPAQUE; a slot with no rule there falls back to the build's own side file, <bundle>.json); no part carries a third UV
// layer (a stale FBX layer); and in the game set, every slot with a "gameTex" draws that picture (palette B's graded
// atlas, TOR-T12-Q25), read from the image's name, so a bundle built before the grade fails; and every ground piece
// (role "ground", Synty's terrain) draws the config's recolourOnto material, the Farm atlas (TOR-T12-Q59).
//
// Run: node tools/bundle_check.ts art/synty-converted/farm_kinds.glb [--tolerance 0.02] [--set game|sheet]
// Exit 0 and "PASS ..." when every check holds; exit 1 and one line per miss otherwise.
import { readFileSync, existsSync } from 'node:fs';
import { KINDS } from '../src/sim/kinds.ts';
import { TUNING } from '../src/sim/tuning.ts';

export interface GltfJson {
  nodes?: { name?: string; mesh?: number; scale?: number[]; extras?: Record<string, unknown> }[];
  meshes?: { name?: string; primitives: { attributes: Record<string, number>; material?: number }[] }[];
  accessors?: { min?: number[]; max?: number[] }[];
  materials?: { name?: string; alphaMode?: string; pbrMetallicRoughness?: { baseColorTexture?: { index: number } } }[];
  textures?: { source?: number }[];
  images?: { name?: string; uri?: string }[];
}

/** The JSON chunk of a GLB file (glTF 2.0 binary: a 12-byte header, then chunks of length, type, data). */
export function readGlbJson(buf: Buffer): GltfJson {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB file');
  const len = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== 0x4e4f534a) throw new Error('the first chunk is not JSON');
  return JSON.parse(buf.subarray(20, 20 + len).toString('utf8')) as GltfJson;
}

/** A mesh's footprint from above: the circle round its bounds on X and Z (glTF is Y-up), times the node's scale. */
export function footprint(g: GltfJson, node: NonNullable<GltfJson['nodes']>[number]): { radius: number; height: number } {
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
  return { radius: 0.5 * Math.hypot((hi[0] - lo[0]) * s[0], (hi[2] - lo[2]) * s[2]), height: (hi[1] - lo[1]) * s[1] };
}

export interface CheckOptions {
  tolerance: number;
  /** Material name -> the alphaMode asked for. */
  alpha: Record<string, string>;
  /** Material name -> the picture it must draw (a file name; compared without folder and extension). */
  atlas?: Record<string, string>;
  /** The material every ground piece must draw (the config's recolourOnto, TOR-T12-Q59: all ground on the Farm atlas). */
  ground?: string;
}

/** Every miss, one line each; empty when the bundle passes. */
export function checkBundle(g: GltfJson, opt: CheckOptions): string[] {
  const miss: string[] = [];
  const nodes = (g.nodes ?? []).filter((n) => n.extras?.role === 'kind');
  for (const k of KINDS) {
    const mine = nodes.filter((n) => n.extras?.kind === k.id);
    if (mine.length === 0) { miss.push(`kind ${k.id}: no model`); continue; }
    const want = TUNING.objRadius[k.cls - 1];
    for (const n of mine) {
      const { radius } = footprint(g, n);
      if (Math.abs(radius - want) > want * opt.tolerance) {
        miss.push(`kind ${k.id}: ${n.name} has a footprint of radius ${radius.toFixed(3)} m, its class ${k.cls} asks ${want} m (tolerance ${opt.tolerance * 100}%)`);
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
  const g = readGlbJson(readFileSync(file));
  const sidePath = file.replace(/\.glb$/, '.json');
  const side = existsSync(sidePath) ? JSON.parse(readFileSync(sidePath, 'utf8')) : null;
  const config = JSON.parse(readFileSync(new URL('./synty_models.json', import.meta.url), 'utf8'));
  const onto = config.recolourOnto ? `${config.recolourOnto.pack}:${config.recolourOnto.slot}` : undefined;
  const miss = checkBundle(g, { tolerance, alpha: askedAlpha(config, side), atlas: set === 'game' ? askedAtlas(config) : {},
    ground: onto });
  const kinds = (g.nodes ?? []).filter((n) => n.extras?.role === 'kind').length;
  if (miss.length) { for (const m of miss) console.log(`MISS ${m}`); console.log(`FAIL ${file}: ${miss.length} miss(es)`); return 1; }
  console.log(`PASS ${file}: ${KINDS.length} kinds, ${kinds} kind models, ${(g.materials ?? []).length} materials, tolerance ${tolerance * 100}%, set ${set}`);
  return 0;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('bundle_check.ts')) {
  process.exitCode = main(process.argv.slice(2));
}
