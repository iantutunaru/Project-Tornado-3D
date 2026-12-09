// The ground painted in the shader (TOR-T12-Q27, the ground sheet): the grass, the lanes and the patches of a level's
// layout drawn on one plane, their borders blending into the grass instead of the flat polygons' hard lines
// (ground.ts). View only: the sim never sees it.
//
// How: each area type gets a mask (one channel of two RGBA pictures over the world's square), blurred so that its 0.5
// level runs along the area's border, straight on a side and round at a corner. The shader reads the masks with linear
// filtering and turns each into a sharp but soft edge with a smoothstep around 0.5, so the border is drawn at the
// screen's resolution, not the picture's (as distance-field text is). Noise added before the smoothstep makes the
// border uneven. The masks are pure data and run in the tests; the shader is in groundMaterial().
//
// The styles, chosen with `&ground=` until the user picks one (`flat` keeps ground.ts's polygons):
//   soft     (a) a soft fade at every border, corners rounded, a slow colour variation over large areas;
//   painted  (b) the borders uneven (noise in metres), a shorter fade, and more variation inside each area;
//   textured (c) (b) with ground patterns multiplied in (src/view/textures/ground_c_*.png, made by the image tool from
//                text prompts only, TOR-Q13): soil on the fields, gravel on the yards, flagstones on the court, a
//                worn path on the lanes, look C's grass on the grass; each area's pattern fades with its colour;
//   covered  (d) (c) with ground cover gathered along the patches' and lanes' borders (scenery.ts).
import * as THREE from 'three';
import type { PatchType } from '../sim/levels.ts';
import type { Layout } from '../sim/place.ts';
import type { GroundTints } from './look.ts';
import { LANE_WIDTH } from './ground.ts';

export type GroundStyle = 'flat' | 'soft' | 'painted' | 'textured' | 'covered';
export const GROUND_STYLES: readonly GroundStyle[] = ['flat', 'soft', 'painted', 'textured', 'covered'];

export interface PaintStyle {
  /** Width of the fade across a border, metres. */
  fade: number;
  /** How far a border wanders, in mask units (0 keeps it straight), and the wandering's size, metres per wave. */
  warp: number;
  warpScale: number;
  /** Brightness variation, as a share (0.06 is plus or minus 6%), and its size, metres per wave. */
  vary: number;
  varyScale: number;
  /** Ground patterns multiplied in (option c). */
  detail?: boolean;
  /** Ground cover tries a metre of border (option d; scenery.ts, planScenery). */
  border?: number;
}

export const PAINT: Record<Exclude<GroundStyle, 'flat'>, PaintStyle> = {
  soft: { fade: 0.5, warp: 0, warpScale: 1, vary: 0.06, varyScale: 16 },
  painted: { fade: 0.35, warp: 0.2, warpScale: 2.6, vary: 0.1, varyScale: 6 },
  textured: { fade: 0.35, warp: 0.2, warpScale: 2.6, vary: 0.06, varyScale: 6, detail: true },
  covered: { fade: 0.35, warp: 0.2, warpScale: 2.6, vary: 0.06, varyScale: 6, detail: true, border: 1.5 },
};

/** The ground patterns (option c): which one each area wears, and each pattern's repeat, metres. The grass and the
 * path are their own pictures; soil, gravel and flagstones one channel each of the pack. */
export type Pattern = 'grass' | 'soil' | 'gravel' | 'flag' | 'path';
export const PATTERN_OF: Record<(typeof CHANNELS)[number], Pattern> = {
  lane: 'path', field: 'soil', fencedField: 'soil', yard: 'gravel', machineYard: 'gravel', housePlot: 'grass',
  greenhouseRow: 'gravel', farmstead: 'flag',
};
export const REPEAT: Record<Pattern, number> = { grass: 5, soil: 4, gravel: 3, flag: 6, path: 6 };

/** The patterns' pictures, loaded by the scene (three's TextureLoader on Vite's URLs), kept out of this file so the
 * tests can run it in Node. */
export interface GroundDetail {
  grass: THREE.Texture;
  pack: THREE.Texture;
  path: THREE.Texture;
}

/** Pixels a metre, the largest side the masks may have (a phone's texture budget), and the blur that rounds the
 * corners, metres (about its sigma). */
export const PX_PER_M = 7;
export const MAX_SIZE = 1024;
export const CORNER = 0.9;

/** The masks' channels: picture A holds the lane and three patch types, picture B the other four. */
export const CHANNELS: readonly ('lane' | PatchType)[] = ['lane', 'field', 'fencedField', 'yard', 'machineYard', 'housePlot',
  'greenhouseRow', 'farmstead'];

export interface GroundMasks {
  /** Side in pixels; the masks cover x and z from -half to half, row 0 at z = -half, column 0 at x = -half. */
  size: number;
  /** Two RGBA pictures, 8 bits a channel, one area type a channel in CHANNELS' order. */
  a: Uint8Array;
  b: Uint8Array;
}

/** The side in pixels for a world of this half width. */
export function maskSize(half: number): number {
  return Math.min(MAX_SIZE, Math.ceil((2 * half * PX_PER_M) / 4) * 4);
}

/** Each pixel's area, sampled at its centre: -1 grass, else its index in CHANNELS. Lanes first, patches over them. */
export function areaMap(L: Pick<Layout, 'patches' | 'lanes'>, half: number, size: number): Int8Array {
  const ids = new Int8Array(size * size).fill(-1);
  const m = size / (2 * half);
  const toPx = (v: number) => (v + half) * m - 0.5;
  const toW = (i: number) => (i + 0.5) / m - half;
  const h = LANE_WIDTH / 2;
  for (const l of L.lanes) {
    const i0 = Math.max(0, Math.floor(toPx(Math.min(l.x0, l.x1) - h)));
    const i1 = Math.min(size - 1, Math.ceil(toPx(Math.max(l.x0, l.x1) + h)));
    const j0 = Math.max(0, Math.floor(toPx(Math.min(l.z0, l.z1) - h)));
    const j1 = Math.min(size - 1, Math.ceil(toPx(Math.max(l.z0, l.z1) + h)));
    const dx = l.x1 - l.x0;
    const dz = l.z1 - l.z0;
    const len2 = dx * dx + dz * dz;
    for (let j = j0; j <= j1; j++) {
      const z = toW(j);
      for (let i = i0; i <= i1; i++) {
        const x = toW(i);
        const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - l.x0) * dx + (z - l.z0) * dz) / len2)) : 0;
        const ex = x - l.x0 - t * dx;
        const ez = z - l.z0 - t * dz;
        if (ex * ex + ez * ez <= h * h) ids[j * size + i] = 0;
      }
    }
  }
  for (const p of L.patches) {
    const id = CHANNELS.indexOf(p.type);
    const i0 = Math.max(0, Math.ceil(toPx(p.x0)));
    const i1 = Math.min(size - 1, Math.floor(toPx(p.x1)));
    const j0 = Math.max(0, Math.ceil(toPx(p.z0)));
    const j1 = Math.min(size - 1, Math.floor(toPx(p.z1)));
    for (let j = j0; j <= j1; j++) ids.fill(id, j * size + i0, j * size + i1 + 1);
  }
  return ids;
}

/** The layout's masks: one channel an area type, 255 inside, 0 outside, blurred by CORNER so 128 runs along the
 * border. The lane's channel is drawn from the lanes alone: under a patch the lane goes on (the shader paints the
 * patch over it), or its blurred end would stop short of the patch and leave grass between. */
export function groundMasks(L: Pick<Layout, 'patches' | 'lanes'>, half: number): GroundMasks {
  const size = maskSize(half);
  const ids = areaMap(L, half, size);
  const lanes = areaMap({ patches: [], lanes: L.lanes }, half, size);
  const r = Math.max(1, Math.round(CORNER * (size / (2 * half)) - 0.5));
  const out = { size, a: new Uint8Array(size * size * 4), b: new Uint8Array(size * size * 4) };
  const ch = new Float32Array(size * size);
  CHANNELS.forEach((_, c) => {
    const src = c === 0 ? lanes : ids;
    if (!src.includes(c)) return;
    for (let k = 0; k < ch.length; k++) ch[k] = src[k] === c ? 255 : 0;
    blur(ch, size, r);
    const dst = c < 4 ? out.a : out.b;
    const o = c % 4;
    for (let k = 0; k < ch.length; k++) dst[k * 4 + o] = Math.round(ch[k]);
  });
  return out;
}

/** Three box blurs of radius r along each axis (close to a Gaussian of sigma about r + 0.5), in place, edges
 * clamped. */
export function blur(v: Float32Array, size: number, r: number): void {
  const tmp = new Float32Array(v.length);
  for (let pass = 0; pass < 3; pass++) {
    boxLines(v, tmp, size, r, 1, size);
    boxLines(tmp, v, size, r, size, 1);
  }
}

/** One box blur along every line: neighbours `step` apart, lines starting `next` apart. */
function boxLines(src: Float32Array, dst: Float32Array, size: number, r: number, step: number, next: number): void {
  const w = 2 * r + 1;
  for (let n = 0; n < size; n++) {
    const base = n * next;
    const at = (k: number) => src[base + (k < 0 ? 0 : k >= size ? size - 1 : k) * step];
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += at(k);
    for (let k = 0; k < size; k++) {
      dst[base + k * step] = acc / w;
      acc += at(k + r + 1) - at(k - r);
    }
  }
}

/** A small tiling noise picture: R and G smooth value noise (two seeds), B four times finer, for the shader's warp
 * and variation. */
export function noisePicture(size: number, seed: number): Uint8Array {
  const data = new Uint8Array(size * size * 4);
  const cells = 8;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const u = (i / size) * cells;
      const v = (j / size) * cells;
      const q = (j * size + i) * 4;
      data[q] = Math.round((tileNoise(u, v, cells, seed) * 0.5 + 0.5) * 255);
      data[q + 1] = Math.round((tileNoise(u, v, cells, seed + 11) * 0.5 + 0.5) * 255);
      data[q + 2] = Math.round((tileNoise(u * 4, v * 4, cells * 4, seed + 23) * 0.5 + 0.5) * 255);
      data[q + 3] = 255;
    }
  }
  return data;
}

/** Smooth value noise in [-1, 1] that repeats every `period` cells. */
export function tileNoise(x: number, z: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const w = (a: number) => ((a % period) + period) % period;
  const a = hash(w(xi), w(zi), seed);
  const b = hash(w(xi + 1), w(zi), seed);
  const c = hash(w(xi), w(zi + 1), seed);
  const d = hash(w(xi + 1), w(zi + 1), seed);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}

function hash(x: number, z: number, seed: number): number {
  let h = (x * 374761393 + z * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Metres a noise picture covers before it repeats (8 cells of 6 m). */
const NOISE_SPAN = 48;
/** The blurred mask's slope at its border, mask units a metre (a Gaussian's peak, 1 / (sigma * sqrt(2 pi))). */
const MASK_SLOPE = 1 / (CORNER * 2.5);

/** The ground's material for a painted style: three's unlit material, its colour replaced by the masks' composite
 * (grass, then the lane, then the patches; patches never overlap), so fog and the output's colour space stay three's.
 * `tint` multiplies everything (the look's time of day). */
export function groundMaterial(masks: GroundMasks, half: number, tints: GroundTints, style: PaintStyle, tint: number,
  seed: number, detail?: GroundDetail): THREE.MeshBasicMaterial {
  const pic = (data: Uint8Array, size: number, wrap: THREE.Wrapping) => {
    const t = new THREE.DataTexture(data, size, size);
    t.colorSpace = THREE.NoColorSpace;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.wrapS = t.wrapT = wrap;
    t.needsUpdate = true;
    return t;
  };
  const maskA = pic(masks.a, masks.size, THREE.ClampToEdgeWrapping);
  const maskB = pic(masks.b, masks.size, THREE.ClampToEdgeWrapping);
  const noise = pic(noisePicture(128, seed), 128, THREE.RepeatWrapping);
  const cols = CHANNELS.map((c) => new THREE.Color(c === 'lane' ? tints.lane : tints.patch[c]));
  const m = new THREE.MeshBasicMaterial({ color: tint });
  // The pictures, so the scene can free them with the material when the level changes.
  m.userData.textures = [maskA, maskB, noise];
  const useDetail = Boolean(style.detail && detail);
  m.onBeforeCompile = (sh) => {
    if (useDetail) {
      Object.assign(sh.uniforms, {
        gDGrass: { value: detail!.grass }, gDPack: { value: detail!.pack }, gDPath: { value: detail!.path },
      });
    }
    Object.assign(sh.uniforms, {
      gMaskA: { value: maskA }, gMaskB: { value: maskB }, gNoise: { value: noise },
      gGrass: { value: new THREE.Color(tints.grass) }, gCols: { value: cols },
      gHalf: { value: half }, gFade: { value: (style.fade * MASK_SLOPE) / 2 }, gWarp: { value: style.warp },
      gWarpScale: { value: NOISE_SPAN / 8 / style.warpScale }, gVary: { value: style.vary },
      gVaryScale: { value: NOISE_SPAN / 8 / style.varyScale },
    });
    sh.vertexShader = hook(sh.vertexShader, '#include <common>', '\nvarying vec2 vGround;');
    sh.vertexShader = hook(sh.vertexShader, '#include <begin_vertex>', '\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = hook(sh.fragmentShader, '#include <common>', `
varying vec2 vGround;
uniform sampler2D gMaskA, gMaskB, gNoise;
uniform vec3 gGrass, gCols[8];
uniform float gHalf, gFade, gWarp, gWarpScale, gVary, gVaryScale;${useDetail ? '\nuniform sampler2D gDGrass, gDPack, gDPath;' : ''}`);
    sh.fragmentShader = hook(sh.fragmentShader, '#include <map_fragment>', `
{
  vec2 uv = (vGround + gHalf) / (2.0 * gHalf);
  vec2 nuv = vGround / ${NOISE_SPAN.toFixed(1)};
  float wn = (texture2D(gNoise, nuv * gWarpScale).r - 0.5) * 2.0 + (texture2D(gNoise, nuv * gWarpScale * 3.1).b - 0.5);
  vec4 a = texture2D(gMaskA, uv);
  vec4 b = texture2D(gMaskB, uv);
  // The warp moves the level only near a border (where the mask is between 0 and 1), so inside stays solid.
  vec4 ea = smoothstep(0.5 - gFade, 0.5 + gFade, a + wn * gWarp * (1.0 - abs(a * 2.0 - 1.0)));
  vec4 eb = smoothstep(0.5 - gFade, 0.5 + gFade, b + wn * gWarp * (1.0 - abs(b * 2.0 - 1.0)));
  vec3 c = mix(gGrass, gCols[0], ea.x);
  c = mix(c, gCols[1], ea.y); c = mix(c, gCols[2], ea.z); c = mix(c, gCols[3], ea.w);
  c = mix(c, gCols[4], eb.x); c = mix(c, gCols[5], eb.y); c = mix(c, gCols[6], eb.z); c = mix(c, gCols[7], eb.w);
  float vn = (texture2D(gNoise, nuv * gVaryScale).g - 0.5) * 2.0;${useDetail ? detailGlsl() : ''}
  diffuseColor.rgb *= c * (1.0 + gVary * vn);
}`);
  };
  m.customProgramCacheKey = () => (useDetail ? 'ground-paint-detail' : 'ground-paint');
  return m;
}

/** The patterns' shader lines: each pattern read at its repeat on world xz, then mixed by the same edge weights as the
 * colours, in the same order, so a pattern fades with its area; the result (a mean of 0.5) times 2 multiplies the
 * colour. */
export function detailGlsl(): string {
  const read: Record<Pattern, string> = {
    grass: `texture2D(gDGrass, vGround / ${REPEAT.grass.toFixed(2)}).rgb`,
    soil: `vec3(texture2D(gDPack, vGround / ${REPEAT.soil.toFixed(2)}).r)`,
    gravel: `vec3(texture2D(gDPack, vGround / ${REPEAT.gravel.toFixed(2)}).g)`,
    flag: `vec3(texture2D(gDPack, vGround / ${REPEAT.flag.toFixed(2)}).b)`,
    path: `vec3(texture2D(gDPath, vGround / ${REPEAT.path.toFixed(2)}).r)`,
  };
  const used = new Set<Pattern>(['grass', ...CHANNELS.map((c) => PATTERN_OF[c])]);
  const lines = [...used].map((p) => `  vec3 d_${p} = ${read[p]};`);
  lines.push('  vec3 d = d_grass;');
  CHANNELS.forEach((c, k) => lines.push(`  d = mix(d, d_${PATTERN_OF[c]}, ${k < 4 ? 'ea' : 'eb'}.${'xyzw'[k % 4]});`));
  lines.push('  c *= d * 2.0;');
  return '\n' + lines.join('\n');
}

/** Adds code after a chunk of three's shader; throws when three no longer has the chunk, so an update cannot drop the
 * painted ground without a word. */
function hook(src: string, chunk: string, add: string): string {
  if (!src.includes(chunk)) throw new Error(`ground: the shader has no ${chunk}`);
  return src.replace(chunk, chunk + add);
}
