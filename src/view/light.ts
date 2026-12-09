// The world's light and palette (TOR-T12's sheet 2, TOR-T12-Q20 to Q22): one row a lighting set-up from TOR-T13
// (docs/research/lighting.md, section 4), and the palettes the models' atlas is drawn in. View only. The page picks
// one of each with `?look=L1|L2|L2r|L3|L4` and `&palette=A|B|C`; the pair the user picks on sheet 2 becomes the
// default. Light colours and strengths are uniforms (free to change), but whether a material reads the baked AO or
// the toon ramp is compiled into its shader, so a look is chosen when the page loads, not switched in play.
import * as THREE from 'three';

export type LookId = 'L1' | 'L2' | 'L2r' | 'L3' | 'L4';
export type PaletteId = 'A' | 'B' | 'C';

/** One lighting set-up. Fog distances are times the camera's distance from the saucer, so the haze sits at the same
 * place on screen at every size step (the screen's top edge is about 1.41 of it away, its foot 0.77). */
export interface Look {
  id: LookId;
  /** The sky fill: a hemisphere light, sky colour over ground colour. */
  hemi: { sky: number; ground: number; intensity: number };
  /** The sun: colour, strength and where it shines from (any length; the light points at the origin). */
  sun: { color: number; intensity: number; from: [number, number, number] };
  /** Reads the ambient occlusion baked into the models' vertex colour (tools/synty_build.py, bake_ao). */
  ao: boolean;
  /** TF2's soft warped ramp on the sun's share (MeshToonMaterial with a linear-filtered grey ramp, section 1b). */
  ramp: boolean;
  /** A soft round shadow under every thing and the saucer; `stretch` lengthens it away from the sun. */
  blobs: { opacity: number; stretch: number } | null;
  /** A real shadow of the saucer, from a shadow map with the saucer its only caster (L3). */
  shadow: boolean;
  /** Linear fog in the sky's colour, near and far as times the camera's distance. */
  fog: { color: number; near: number; far: number } | null;
  /** The unlit ground's colours are multiplied by this (the time of day's tint; white leaves them as picked). */
  groundTint: number;
  /** The sky behind everything (rarely on screen: the camera looks down). */
  sky: number;
  /** The beam's lit disc on the ground at exactly the lifting reach (L4, TOR-T13-Q5). */
  beamDisc: boolean;
}

const L1: Look = {
  id: 'L1', hemi: { sky: 0xffffff, ground: 0x6f8a4e, intensity: 1.7 }, sun: { color: 0xffffff, intensity: 1.6, from: [30, 60, 20] },
  ao: false, ramp: false, blobs: null, shadow: false, fog: null, groundTint: 0xffffff, sky: 0x9cc3df, beamDisc: false,
};
const L2: Look = {
  id: 'L2', hemi: { sky: 0xcfe3ff, ground: 0x7a8a5c, intensity: 1.15 }, sun: { color: 0xfff0d8, intensity: 2.5, from: [30, 60, 20] },
  ao: true, ramp: false, blobs: { opacity: 0.38, stretch: 1 }, shadow: false,
  fog: { color: 0xc4d8e8, near: 1.25, far: 4.5 }, groundTint: 0xffffff, sky: 0xc4d8e8, beamDisc: false,
};

/** The set-ups by id (TOR-T13-Q3 to Q5; starting values from lighting.md section 4, tuned on sheet 2 by eye). */
export const LOOKS: Record<LookId, Look> = {
  L1,
  L2,
  L2r: { ...L2, id: 'L2r', ramp: true },
  L3: { ...L2, id: 'L3', shadow: true },
  L4: {
    id: 'L4', hemi: { sky: 0x8a7fc0, ground: 0x5a4a6a, intensity: 1.5 }, sun: { color: 0xffb070, intensity: 2.6, from: [60, 22, 18] },
    ao: true, ramp: false, blobs: { opacity: 0.42, stretch: 2.2 }, shadow: false,
    fog: { color: 0xb08aa8, near: 1.15, far: 3.6 }, groundTint: 0xd8b8b0, sky: 0xb08aa8, beamDisc: true,
  },
};

/** The look and palette the page draws until sheet 2's pick: today's light on Synty's own colours. */
export const DEFAULT_LOOK: LookId = 'L1';
export const DEFAULT_PALETTE: PaletteId = 'A';

/** Reads `?look=` and `&palette=`; anything unknown falls back to the default. */
export function readLook(params: URLSearchParams): { look: Look; palette: PaletteId } {
  const id = params.get('look') as LookId | null;
  const p = params.get('palette');
  return {
    look: LOOKS[id && id in LOOKS ? id : DEFAULT_LOOK],
    palette: p === 'A' || p === 'B' || p === 'C' ? p : DEFAULT_PALETTE,
  };
}

/** TF2's soft warped ramp (lighting.md section 1b): the sun's half-Lambert term mapped through a smooth curve that
 * keeps the turned-away side at a quarter of the sun's light and brings full light in early, with no hard band.
 * Read by three's toon shader at (N.L / 2 + 1/2), so x 0.5 is the terminator. */
export function rampValue(x: number): number {
  const t = Math.min(1, Math.max(0, (x - 0.3) / 0.55));
  return 0.25 + 0.75 * t * t * (3 - 2 * t);
}

let rampTexture: THREE.DataTexture | null = null;
function ramp(): THREE.DataTexture {
  if (rampTexture) return rampTexture;
  const n = 64;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = Math.round(rampValue(i / (n - 1)) * 255);
    data.set([v, v, v, 255], i * 4);
  }
  const tex = new THREE.DataTexture(data, n, 1);
  // Linear, not three's advised Nearest: a soft ramp, not hard toon bands (TOR-T13-Q4).
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  rampTexture = tex;
  return tex;
}

/** The material a model's part is drawn with under a look: Lambert on the atlas (docs/research/mobile-3d.md), or the
 * toon shader for the ramp; the baked AO read on opaque parts only (glass and water keep their own colour); a
 * palette's atlas in place of the loaded one where `maps` names the material. A building's painted faces come in
 * their own materials, "<atlas>#wall" and "<atlas>#roof" (tools/synty_build.py, retexture): they take the atlas named
 * without the suffix, and under look C its repeating texture on top (`detail`). */
export function lookMaterial(look: Look, src: THREE.Material, maps: ReadonlyMap<string, THREE.Texture>,
  detail: Detail = {}): THREE.Material {
  const s = src as THREE.MeshStandardMaterial;
  const [base, role] = s.name.split('#');
  const params = {
    map: maps.get(base) ?? s.map ?? null, color: s.color?.clone() ?? new THREE.Color(0xffffff), alphaTest: s.alphaTest,
    transparent: s.transparent, opacity: s.opacity, side: s.side, depthWrite: s.depthWrite,
    vertexColors: look.ao && !s.transparent,
  };
  const m = look.ramp ? new THREE.MeshToonMaterial({ ...params, gradientMap: ramp() }) : new THREE.MeshLambertMaterial(params);
  m.name = s.name;
  const tex = role === 'wall' || role === 'roof' ? detail[role] : undefined;
  if (tex) withDetail(m, tex);
  return m;
}

/** The surfaces look C gives a repeating texture: the grass plane, and the buildings' walls and roofs. */
export type DetailRole = 'grass' | 'wall' | 'roof';
export type Detail = Partial<Record<DetailRole, THREE.Texture>>;

/** Metres of ground per repeat of look C's grass (the walls' and roofs' repeat is baked into their UVs,
 * tools/synty_models.json, "retexture"). */
export const GRASS_REPEAT = 4;

/** Multiplies a repeating texture, read from the second UV layer (three's uv1, the build's "Detail"), into a
 * material's colour after its map: the texture is data with a mean of 128 (tools/look_c_textures.py), so times 2 it
 * leaves the atlas colour as it was on average and adds only the pattern. Throws when three's shader no longer has the
 * chunks it hooks onto, so a three update cannot drop look C without a word. */
export function withDetail(m: THREE.Material, tex: THREE.Texture): void {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.detailMap = { value: tex };
    sh.vertexShader = hook(sh.vertexShader, '#include <uv_pars_vertex>',
      '\n#ifndef USE_UV1\nattribute vec2 uv1;\n#endif\nvarying vec2 vDetailUv;');
    sh.vertexShader = hook(sh.vertexShader, '#include <uv_vertex>', '\nvDetailUv = uv1;');
    sh.fragmentShader = hook(sh.fragmentShader, '#include <uv_pars_fragment>',
      '\nuniform sampler2D detailMap;\nvarying vec2 vDetailUv;');
    sh.fragmentShader = hook(sh.fragmentShader, '#include <map_fragment>',
      '\ndiffuseColor.rgb *= texture2D(detailMap, vDetailUv).rgb * 2.0;');
  };
  m.customProgramCacheKey = () => 'detail';
}

function hook(src: string, chunk: string, add: string): string {
  if (!src.includes(chunk)) throw new Error(`look C: the shader has no ${chunk}`);
  return src.replace(chunk, chunk + add);
}

/** A palette's atlases, by the material names they replace (synty_build.py names a material "<pack>:<slot>"). A is
 * the pack's own (none replaced). B is the script grade of tools/atlas_grade.py, read from the git-ignored
 * art/synty-converted/ through the dev server while the sheet is open; the palette picked goes into the bundle. C is
 * B with look C's repeating textures on top (DETAIL_FILES), its retextured panels filled flat (atlas_grade.py, FLAT) so
 * the new texture is their only pattern; so the B and C panels differ by the textures alone. */
const LOOK_B = {
  'farm:PolygonFarm_01_A': '/art/synty-converted/look_B_farm.png',
  'meadow:BASEMat_02_Saturated': '/art/synty-converted/look_B_meadow.png',
};
export const PALETTE_FILES: Record<PaletteId, Record<string, string>> = {
  A: {}, B: LOOK_B, C: { ...LOOK_B, 'farm:PolygonFarm_01_A': '/art/synty-converted/look_C_farm.png' },
};

/** Look C's textures (TOR-T12-Q10): made by the local image tool from text prompts only (TOR-Q13) and set to a
 * mean of 128 by tools/look_c_textures.py; original art, so in git (src/view/textures/). */
export const DETAIL_FILES: Record<PaletteId, Partial<Record<DetailRole, string>>> = {
  A: {},
  B: {},
  C: {
    grass: new URL('./textures/look_c_plain_grass.png', import.meta.url).href,
    wall: new URL('./textures/look_c_plain_wall.png', import.meta.url).href,
    roof: new URL('./textures/look_c_plain_roof.png', import.meta.url).href,
  },
};

/** Loads a palette's atlases, set up as glTF textures are (not flipped, sRGB), and its repeating textures, as data
 * (no sRGB decode: they are multipliers) that repeat and keep the picture's up as the UVs' up. */
export async function loadPalette(id: PaletteId): Promise<{ maps: Map<string, THREE.Texture>; detail: Detail }> {
  const loader = new THREE.TextureLoader();
  const maps = new Map<string, THREE.Texture>();
  for (const [name, url] of Object.entries(PALETTE_FILES[id])) {
    const tex = await loader.loadAsync(url);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    maps.set(name, tex);
  }
  const detail: Detail = {};
  for (const [role, url] of Object.entries(DETAIL_FILES[id]) as [DetailRole, string][]) {
    const tex = await loader.loadAsync(url);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    detail[role] = tex;
  }
  return { maps, detail };
}
