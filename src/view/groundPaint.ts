// The ground painted in the shader (TOR-T12-Q27, the ground sheet): the grass, the lanes and the patches of a level's
// layout drawn on one plane, their borders blending into the grass instead of the flat polygons' hard lines
// the grey box drew (ground.ts now holds only the widths). View only: the sim never sees it.
//
// The roads (TOR-T12-Q37, Q46, the road sheet's painted option): the main road gravel at MAIN_WIDTH in a mask of its own
// (picture C), the branches dirt at their own width (ground.ts).
//
// How: each area type gets a mask (one channel of two RGBA pictures over the world's square), blurred so that its 0.5
// level runs along the area's border, straight on a side and round at a corner. The shader reads the masks with linear
// filtering and turns each into a sharp but soft edge with a smoothstep around 0.5, so the border is drawn at the
// screen's resolution, not the picture's (as distance-field text is). Noise added before the smoothstep makes the
// border uneven. The masks are pure data and run in the tests; the shader is in groundMaterial().
//
// The ground is the ground sheet's option (d) (TOR-T12-Q28): uneven painted borders, a pattern a ground type multiplied
// over its tint, and ground cover gathered along the borders (scenery.ts). The patterns are Synty's Meadow terrain
// textures (TOR-T12-Q30), packed by `npm run ground` into art/synty-converted/ (out of git), each at its own contrast
// with a mean of 128, so the tints stay as the references set them (TOR-T12-Q31), and each drawn at its real size
// against the farmer (TOR-T12-Q29).
import * as THREE from 'three';
import type { PatchType } from '../sim/levels.ts';
import type { Layout, PatchRect } from '../sim/place.ts';
import type { GroundTints } from './look.ts';
import type { LaneClass } from '../sim/roads.ts';
import { CAST_DARK, CAST_GLSL, CAST_RIM } from './cast.ts';
import { laneWidth, PAST_LIGHT, ROAD_PAST } from './ground.ts';
import { WALL_OFF } from './scenery.ts';
import { FURROW_SPAN, furrowMask } from './fields.ts';
import { SPOT, SPOT_KINDS } from './spots.ts';

export interface PaintStyle {
  /** Width of the fade across a border, metres. */
  fade: number;
  /** How far a border wanders, in mask units (0 keeps it straight), and the wandering's size, metres per wave. */
  warp: number;
  warpScale: number;
  /** Brightness variation, as a share (0.06 is plus or minus 6%), and its size, metres per wave. */
  vary: number;
  varyScale: number;
  /** Ground cover tries a metre of border (scenery.ts, planScenery). */
  border: number;
}

/** The ground's paint (option d as picked, TOR-T12-Q28). */
export const GROUND_PAINT: PaintStyle = { fade: 0.35, warp: 0.2, warpScale: 2.6, vary: 0.06, varyScale: 6, border: 1.5 };

/** The patterns: Synty's Meadow terrain textures (tools/ground_meadow.json), the picture and channel each sits in. */
export type Pattern = 'grass' | 'dirt' | 'gravel' | 'clover' | 'cracked' | 'cobble' | 'mudGravel' | 'mud';
export const SAMPLE: Record<Pattern, ['a' | 'b' | 'c', 'r' | 'g' | 'b']> = {
  grass: ['a', 'r'], dirt: ['a', 'g'], gravel: ['a', 'b'], clover: ['b', 'r'], cracked: ['b', 'g'],
  cobble: ['c', 'r'], mudGravel: ['c', 'g'], mud: ['c', 'b'],
};
/** Which pattern each area wears (TOR-T12-Q30's mapping; fields Dirt, Mud the other candidate). */
export const PATTERN_OF: Record<(typeof CHANNELS)[number], Pattern> = {
  lane: 'dirt', field: 'dirt', fencedField: 'dirt', yard: 'gravel', machineYard: 'mudGravel', housePlot: 'clover',
  greenhouseRow: 'cracked', farmstead: 'cobble',
};
/** The main road's pattern (TOR-T12-Q37: a gravel main road, dirt branches); it has a mask of its own, picture C. */
export const MAIN_PATTERN: Pattern = 'gravel';
/** How far the branches' tint goes from the lane's toward the field's soil. */
export const BRANCH_SOIL = 0.35;
/** Synty's own repeat for each texture, metres (the Meadow Unity package's .terrainlayer files, m_TileSize). */
export const SYNTY_TILE: Record<Pattern, number> = {
  grass: 4, dirt: 4, gravel: 4, clover: 2, cracked: 2, cobble: 3, mudGravel: 12, mud: 4,
};
/** The game draws the world at 0.85 of real size against the farmer: the three farmers stand 1.52 to 1.55 m against
 * their real 1.80 to 1.81 m (art/synty-converted/sheet1.json, arms-down; TOR-T12-Q29). */
export const WORLD_SCALE = 0.85;
/** Each pattern's repeat in the game, metres. */
export const REPEAT = Object.fromEntries(
  (Object.keys(SYNTY_TILE) as Pattern[]).map((p) => [p, SYNTY_TILE[p] * WORLD_SCALE]),
) as Record<Pattern, number>;

/** The patterns' three pictures, loaded by the scene (three's TextureLoader on Vite's URLs), kept out of this file so
 * the tests can run it in Node. */
export interface GroundDetail {
  a: THREE.Texture;
  b: THREE.Texture;
  c: THREE.Texture;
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
  /** Two RGBA pictures, 8 bits a channel, one area type a channel in CHANNELS' order ('lane' is the branches). */
  a: Uint8Array;
  b: Uint8Array;
  /** One channel, 8 bits: the main road (TOR-T12-Q46). */
  c: Uint8Array;
  /** One channel, 8 bits: the fields' furrows (fields.ts, furrowMask; TOR-T12-Q63). */
  f: Uint8Array;
  /** One channel, 8 bits: the buildings' soil skirts and worn paths (wear.ts, wearMask; TOR-T12-Q33), all 0 until the
   * scene knows the buildings' walls from their models and fills it (setWear). */
  w: Uint8Array;
  /** RGBA, 8 bits: the low dressing's painted spots (spots.ts, spotMask; TOR-T12-Q85), one channel a kind of plant, all
   * 0 until the scene knows the plants and fills it. */
  s: Uint8Array;
}

/** The furrows' shading (TOR-T12-Q63), in the furrow mask's units (0 on a row, 1 midway to the next): the ridge's
 * half width, where the trough starts and is deepest, where it fades out beside the outer rows, and how much lighter the
 * ridge and darker the trough are than the soil. */
export const FURROW = { ridge: 0.35, troughFrom: 0.5, troughFull: 0.8, fadeFrom: 1.15, fadeTo: 1.4, light: 0.1, dark: 0.24 };

/** The wear's paint (TOR-T12-Q33): the mask's level where it starts and is full (a path's line reads about 0.6 after the
 * blur, a skirt 1), how far the noise moves that edge, how far it goes toward the worn soil, the soil's tint against
 * the branches' dirt, and how much weaker it is on the court, whose dark stones would go near black (TOR-T12-Q3 point
 * 3). */
export const WEAR = { from: 0.22, full: 0.6, warp: 0.12, amount: 0.8, soil: 0.8, court: 0.65 };

/** The side in pixels for a world of this half width. */
export function maskSize(half: number): number {
  return Math.min(MAX_SIZE, Math.ceil((2 * half * PX_PER_M) / 4) * 4);
}

/** The area a plot's ground is painted as: its own type's, but an orchard's is a house plot's lawn (TOR-T22-Q1). */
export const groundOf = (p: PatchRect): PatchType => (p.fill?.kind === 'orchard' ? 'housePlot' : p.type);

/** Each pixel's area, sampled at its centre: -1 grass, else its index in CHANNELS. Lanes first (each at its class's
 * width; only one class when `only` names it), patches over them. */
export function areaMap(L: Pick<Layout, 'patches' | 'lanes'>, half: number, size: number, only?: LaneClass): Int8Array {
  const ids = new Int8Array(size * size).fill(-1);
  const m = size / (2 * half);
  const toPx = (v: number) => (v + half) * m - 0.5;
  const toW = (i: number) => (i + 0.5) / m - half;
  for (const l of L.lanes) {
    if (only && l.cls !== only) continue;
    const h = laneWidth(l) / 2;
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
    const id = CHANNELS.indexOf(groundOf(p));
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
export function groundMasks(L: Pick<Layout, 'patches' | 'lanes'>, half: number,
  crops: readonly { x: number; z: number }[] = []): GroundMasks {
  const size = maskSize(half);
  const ids = areaMap(L, half, size);
  const lanes = areaMap({ patches: [], lanes: L.lanes }, half, size, 'branch');
  const main = areaMap({ patches: [], lanes: L.lanes }, half, size, 'main');
  const r = Math.max(1, Math.round(CORNER * (size / (2 * half)) - 0.5));
  const out = { size, a: new Uint8Array(size * size * 4), b: new Uint8Array(size * size * 4), c: new Uint8Array(size * size),
    f: furrowMask(L.patches, crops, half, size), w: new Uint8Array(size * size), s: new Uint8Array(size * size * 4) };
  // Each channel is blurred only inside its area's box grown by BLUR_REACH: past it the blur leaves 0, and inside it the
  // running sums take the same steps as over the whole picture, so the bytes are the same (groundPaint.test.ts). On a
  // phone running scripts without the JIT, the whole-picture blurs took about 10 s a level load (TOR-T12 chat 21).
  const reach = BLUR_REACH(r);
  const ch = new Float32Array(size * size);
  const one = (src: Int8Array, id: number, box: Box, dst: Uint8Array, stride: number, o: number) => {
    const x0 = Math.max(0, box[0] - reach), x1 = Math.min(size - 1, box[1] + reach);
    const y0 = Math.max(0, box[2] - reach), y1 = Math.min(size - 1, box[3] + reach);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    for (let y = 0; y < h; y++) {
      const row = (y0 + y) * size + x0;
      for (let x = 0; x < w; x++) ch[y * w + x] = src[row + x] === id ? 255 : 0;
    }
    blurRect(ch, w, h, r);
    for (let y = 0; y < h; y++) {
      const row = (y0 + y) * size + x0;
      for (let x = 0; x < w; x++) dst[(row + x) * stride + o] = Math.round(ch[y * w + x]);
    }
  };
  const mainBox = idBoxes(main, size, 1)[0];
  if (mainBox) one(main, 0, mainBox, out.c, 1, 0);
  const laneBox = idBoxes(lanes, size, 1)[0];
  const boxes = idBoxes(ids, size, CHANNELS.length);
  CHANNELS.forEach((_, c) => {
    const box = c === 0 ? laneBox : boxes[c];
    if (box) one(c === 0 ? lanes : ids, c, box, c < 4 ? out.a : out.b, 4, c % 4);
  });
  return out;
}

/** How far three box blurs of radius r can carry a value, pixels, and one more. */
export const BLUR_REACH = (r: number) => 3 * r + 1;

/** A box of pixels: first and last column, first and last row. */
type Box = [number, number, number, number];

/** The box around each id from 0 to n - 1 in an area map, undefined for an id it does not hold; one pass. */
export function idBoxes(ids: Int8Array, size: number, n: number): (Box | undefined)[] {
  const boxes: (Box | undefined)[] = new Array(n).fill(undefined);
  for (let y = 0; y < size; y++) {
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const id = ids[row + x];
      if (id < 0 || id >= n) continue;
      const b = boxes[id];
      if (!b) boxes[id] = [x, x, y, y];
      else {
        if (x < b[0]) b[0] = x;
        if (x > b[1]) b[1] = x;
        b[3] = y;
      }
    }
  }
  return boxes;
}

/** Three box blurs of radius r along each axis (close to a Gaussian of sigma about r + 0.5), in place, edges
 * clamped. */
export function blur(v: Float32Array, size: number, r: number): void {
  blurRect(v, size, size, r);
}

/** blur() on a picture w wide and h high, its first w values the first row. */
export function blurRect(v: Float32Array, w: number, h: number, r: number): void {
  const tmp = new Float32Array(w * h);
  for (let pass = 0; pass < 3; pass++) {
    boxLines(v, tmp, w, h, r, 1, w);
    boxLines(tmp, v, h, w, r, w, 1);
  }
}

/** One box blur along every line: `count` values a line, neighbours `step` apart, `lines` lines starting `next` apart. */
function boxLines(src: Float32Array, dst: Float32Array, count: number, lines: number, r: number, step: number,
  next: number): void {
  const w = 2 * r + 1;
  const last = count - 1;
  for (let n = 0; n < lines; n++) {
    const base = n * next;
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += src[base + (k < 0 ? 0 : k > last ? last : k) * step];
    for (let k = 0; k < count; k++) {
      dst[base + k * step] = acc / w;
      const ka = k + r + 1;
      const kb = k - r;
      acc += src[base + (ka > last ? last : ka) * step] - src[base + (kb < 0 ? 0 : kb) * step];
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
 * `tint` multiplies everything (the look's time of day). The plane is drawn ROAD_PAST wider than the world on every side:
 * past the edge only the roads that reach it go on, on the ground past the edge (PAST), all of it past the wall
 * PAST_LIGHT as bright as inside. */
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
  const maskC = new THREE.DataTexture(masks.c, masks.size, masks.size, THREE.RedFormat);
  Object.assign(maskC, { colorSpace: THREE.NoColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter,
    generateMipmaps: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, needsUpdate: true });
  // The furrows are thin lines: no mipmaps, so a far field shows its rows averaged by the screen, not blurred to nothing.
  const maskF = new THREE.DataTexture(masks.f, masks.size, masks.size, THREE.RedFormat);
  Object.assign(maskF, { colorSpace: THREE.NoColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter,
    generateMipmaps: false, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, needsUpdate: true });
  const maskW = new THREE.DataTexture(masks.w, masks.size, masks.size, THREE.RedFormat);
  Object.assign(maskW, { colorSpace: THREE.NoColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter,
    generateMipmaps: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, needsUpdate: true });
  const maskS = pic(masks.s, masks.size, THREE.ClampToEdgeWrapping);
  const noise = pic(noisePicture(128, seed), 128, THREE.RepeatWrapping);
  // The branches' dirt: the lane's tint a share of the way to the field's soil, so they read apart from the gravel main
  // road at the same tint (TOR-T12-Q37), both from the referenced tints (TOR-T12-Q31).
  const branch = new THREE.Color(tints.lane).lerp(new THREE.Color(tints.patch.field), BRANCH_SOIL);
  const cols = CHANNELS.map((c) => (c === 'lane' ? branch : new THREE.Color(tints.patch[c])));
  const m = new THREE.MeshBasicMaterial({ color: tint });
  // The pictures, so the scene can free them with the material when the level changes.
  m.userData.textures = [maskA, maskB, maskC, maskF, maskW, maskS, noise];
  m.userData.wear = maskW;
  m.userData.spots = maskS;
  // The spots' strength, 0 to 1, set by the scene each frame as the low dressing fades (thinning.ts).
  const spot = { value: 0 };
  m.userData.spot = spot;
  // How much darker a spot's middle is than its rim (SPOT.dark; `&spotdark=` for a sheet, TOR-T12 chat 26).
  const spotDark = { value: SPOT.dark };
  m.userData.spotDark = spotDark;
  // The still things' shadows (cast.ts, TOR-T21-Q10), put in by the scene once the scenery stands; black until then.
  const cast = { value: null as THREE.Texture | null };
  m.userData.cast = cast;
  const useDetail = Boolean(detail);
  m.onBeforeCompile = (sh) => {
    if (useDetail) {
      Object.assign(sh.uniforms, { gDA: { value: detail!.a }, gDB: { value: detail!.b }, gDC: { value: detail!.c } });
    }
    Object.assign(sh.uniforms, {
      gMaskA: { value: maskA }, gMaskB: { value: maskB }, gMaskC: { value: maskC }, gMaskF: { value: maskF }, gMaskW: { value: maskW },
      gMaskS: { value: maskS }, gSpot: spot, gSpotDark: spotDark, gSpotCols: { value: SPOT_KINDS.map((k) => new THREE.Color(k.color)) },
      gNoise: { value: noise }, gWear: { value: branch.clone().multiplyScalar(WEAR.soil) },
      gGrass: { value: new THREE.Color(tints.grass) }, gCols: { value: cols }, gMain: { value: new THREE.Color(tints.lane) },
      gPast: { value: PAST_LIGHT }, gCast: cast, gCastExt: { value: new THREE.Vector2(half + CAST_RIM, half + ROAD_PAST) }, gOutside: { value: new THREE.Color(tints.outside) },
      gHalf: { value: half }, gGrow: { value: (half + ROAD_PAST) / half }, gFade: { value: (style.fade * MASK_SLOPE) / 2 }, gWarp: { value: style.warp },
      gWarpScale: { value: NOISE_SPAN / 8 / style.warpScale }, gVary: { value: style.vary },
      gVaryScale: { value: NOISE_SPAN / 8 / style.varyScale },
    });
    sh.vertexShader = hook(sh.vertexShader, '#include <common>', '\nvarying vec2 vGround;\nuniform float gGrow;');
    sh.vertexShader = hook(sh.vertexShader, '#include <begin_vertex>', `
// The plane is the world's size: grown past its edge here, so its mesh and the scene need not know (TOR-T21).
transformed.xy *= gGrow;
vGround = (modelMatrix * vec4(transformed, 1.0)).xz;`);
    sh.fragmentShader = hook(sh.fragmentShader, '#include <common>', `
varying vec2 vGround;
uniform sampler2D gMaskA, gMaskB, gMaskC, gMaskF, gMaskW, gMaskS, gNoise, gCast;
uniform vec2 gCastExt;${CAST_GLSL}
uniform vec3 gGrass, gCols[8], gMain, gOutside, gWear, gSpotCols[${SPOT_KINDS.length}];
uniform float gPast, gSpot, gSpotDark, gHalf, gFade, gWarp, gWarpScale, gVary, gVaryScale;${useDetail ? '\nuniform sampler2D gDA, gDB, gDC;' : ''}`);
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
  float mc = texture2D(gMaskC, uv).r;
  float em = smoothstep(0.5 - gFade, 0.5 + gFade, mc + wn * gWarp * (1.0 - abs(mc * 2.0 - 1.0)));
  vec3 c = mix(gGrass, gCols[0], ea.x);
  c = mix(c, gMain, em);
  c = mix(c, gCols[1], ea.y); c = mix(c, gCols[2], ea.z); c = mix(c, gCols[3], ea.w);
  c = mix(c, gCols[4], eb.x); c = mix(c, gCols[5], eb.y); c = mix(c, gCols[6], eb.z); c = mix(c, gCols[7], eb.w);
  float vn = (texture2D(gNoise, nuv * gVaryScale).g - 0.5) * 2.0;${useDetail ? detailGlsl() : ''}${wearGlsl(useDetail)}${furrowGlsl()}${spotGlsl()}
  c *= 1.0 + gVary * vn;${pastGlsl(useDetail)}
  c *= 1.0 - ${CAST_DARK.toFixed(3)} * texture2D(gCast, castAt(vGround, gCastExt)).r;
  diffuseColor.rgb *= c;
}`);
  };
  m.customProgramCacheKey = () => (useDetail ? 'ground-paint-detail' : 'ground-paint');
  return m;
}

/** Past the world's edge (TOR-T21): the roads' masks there are the edge's own pixels, clamped, so a road that reaches
 * the edge goes on straight at its width, in its colour and pattern, with a grass verge from this mask level up (about
 * 1.3 m off its side) to this one. */
export const PAST = { from: 0.04, full: 0.14 };

/** The shader lines for the ground past the world's edge: grass up to the wall, then PAST's verge and the roads over the flat
 * ground past it. */
export function pastGlsl(detail: boolean): string {
  const road = (col: string, pat: Pattern) => (detail ? `${col} * d_${pat} * 2.0` : col);
  return `
  float pm = max(a.x, mc);
  float pv = smoothstep(${PAST.from.toFixed(3)}, ${PAST.full.toFixed(3)}, pm + wn * 0.05 * step(0.004, pm));
  float far = max(abs(vGround.x), abs(vGround.y));
  vec3 past = mix(gOutside, ${road('gGrass', 'grass')} * (1.0 + gVary * vn), max(pv, 1.0 - step(gHalf + ${WALL_OFF.toFixed(2)}, far)));
  past = mix(past, ${road('gCols[0]', PATTERN_OF.lane)}, ea.x);
  past = mix(past, ${road('gMain', MAIN_PATTERN)}, em);
  past *= mix(1.0, gPast, step(gHalf + ${WALL_OFF.toFixed(2)}, far));
  c = mix(c, past, step(gHalf, far));`;
}

/** Metres over which the two reads of a pattern trade places (the noise picture's cell is an eighth of it). */
export const SWAP_SPAN = 60;

/** The patterns' shader lines. The patterns the areas use are grouped by picture and repeat, so one read serves a
 * group. Each group is read twice: at its repeat on world xz, and turned by about 37 degrees and shifted; a slow noise
 * picks between the two, so the repeat never lines up along a lane (TOR-T12-Q29). Each pattern is then mixed by the
 * same edge weights as the colours, in the same order, so it fades with its area; the result (a mean of 0.5) times 2
 * multiplies the colour. */
export function detailGlsl(): string {
  const used = [...new Set<Pattern>(['grass', MAIN_PATTERN, ...CHANNELS.map((c) => PATTERN_OF[c])])];
  const groups = new Map<string, Pattern[]>();
  for (const p of used) {
    const key = `${SAMPLE[p][0]}@${REPEAT[p].toFixed(2)}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const lines = [
    `  float sw = smoothstep(0.35, 0.65, texture2D(gNoise, vGround / ${SWAP_SPAN.toFixed(1)}).r);`,
    '  const mat2 turn = mat2(0.8, -0.6, 0.6, 0.8);',
  ];
  let k = 0;
  for (const [key, ps] of groups) {
    const [pic, rep] = key.split('@');
    const tex = `gD${pic.toUpperCase()}`;
    lines.push(`  vec2 u${k} = vGround / ${rep};`);
    lines.push(`  vec3 t${k} = mix(texture2D(${tex}, u${k}).rgb, texture2D(${tex}, turn * u${k} + vec2(0.37, 0.61)).rgb, sw);`);
    for (const p of ps) lines.push(`  vec3 d_${p} = vec3(t${k}.${SAMPLE[p][1]});`);
    k++;
  }
  lines.push('  vec3 d = d_grass;');
  CHANNELS.forEach((c, i) => {
    lines.push(`  d = mix(d, d_${PATTERN_OF[c]}, ${i < 4 ? 'ea' : 'eb'}.${'xyzw'[i % 4]});`);
    // The main road over the branches, under the patches, as in the colours.
    if (i === 0) lines.push(`  d = mix(d, d_${MAIN_PATTERN}, em);`);
  });
  lines.push('  c *= d * 2.0;');
  return '\n' + lines.join('\n');
}

/** The wear's shader lines (TOR-T12-Q33): the soil skirts and worn paths, their edge moved by the noise, toward the
 * worn soil's tint (with the dirt pattern when the patterns are on), weaker on the court. */
export function wearGlsl(detail: boolean): string {
  const f = (v: number) => v.toFixed(3);
  return `
  float wr = texture2D(gMaskW, uv).r;
  float we = smoothstep(${f(WEAR.from)}, ${f(WEAR.full)}, wr + wn * ${f(WEAR.warp)} * step(0.004, wr));
  c = mix(c, gWear${detail ? ' * d_dirt * 2.0' : ''}, we * ${f(WEAR.amount)} * (1.0 - ${f(WEAR.court)} * eb.w));`;
}

/** The furrows' shader lines (TOR-T12-Q63): on the fields' soil (their two channels' edge weights), a lighter ridge
 * under each crop row and a darker trough between rows and beside the outer ones, fading out past them. fwidth keeps
 * each edge a pixel or so wide at any zoom. */
export function furrowGlsl(): string {
  const f = (v: number) => v.toFixed(3);
  return `
  float fu = texture2D(gMaskF, uv).r * ${f(FURROW_SPAN)};
  float faa = fwidth(fu);
  float ridge = 1.0 - smoothstep(${f(FURROW.ridge)} - faa, ${f(FURROW.ridge)} + faa, fu);
  float trough = smoothstep(${f(FURROW.troughFrom)} - faa, ${f(FURROW.troughFull)} + faa, fu)
    * (1.0 - smoothstep(${f(FURROW.fadeFrom)}, ${f(FURROW.fadeTo)}, fu));
  c *= mix(1.0, 1.0 + ${f(FURROW.light)} * ridge - ${f(FURROW.dark)} * trough, max(ea.y, ea.z));`;
}

/** The spots' shader lines (TOR-T12-Q85): each kind's spot over the ground in its colour, darker toward its middle, as
 * strong as gSpot; the rim soft from the mask's 0.04 to 0.4, the middle darkening by gSpotDark from 0.45 to 0.95. */
export function spotGlsl(): string {
  const lines = ['', '  vec4 sr = texture2D(gMaskS, uv);'];
  SPOT_KINDS.forEach((_, i) => {
    const ch = 'rgba'[i];
    lines.push(`  c = mix(c, gSpotCols[${i}] * (1.0 - gSpotDark * smoothstep(0.45, 0.95, sr.${ch})), smoothstep(0.04, 0.4, sr.${ch}) * gSpot);`);
  });
  return lines.join(String.fromCharCode(10));
}

/** Adds code after a chunk of three's shader; throws when three no longer has the chunk, so an update cannot drop the
 * painted ground without a word. */
function hook(src: string, chunk: string, add: string): string {
  if (!src.includes(chunk)) throw new Error(`ground: the shader has no ${chunk}`);
  return src.replace(chunk, chunk + add);
}
