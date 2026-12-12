// The world's light (TOR-T12's sheet 2, TOR-T12-Q20 to Q22): one row a lighting set-up from TOR-T13
// (docs/research/lighting.md, section 4). View only. The game draws L1s, L1 with a blob under the saucer alone (TOR-T15-Q1, in place of
// TOR-T12-Q24's L2r), its picture the crisp-edged disc (TOR-T15-Q4), and since TOR-T21-Q10 a shadow of its own shape under everything else; `?look=L1|L1s|L1f|L2|L2r|L3|L4|G1|G2|G3` shows another (G1 to G3 the golden hour's sheet, TOR-T23-Q9; L1f a fainter, soft
// saucer blob, TOR-T12-Q92), `&ao=1|0` turns the baked shade on or off under any look, `&blob=` puts another picture under the saucer.
// The palette picked, B (TOR-T12-Q25), is baked into the models' bundle (tools/synty_build.py, "gameTex"),
// so the page has no palette switch. Light colours and strengths are uniforms (free to change), but whether a material reads the baked AO or
// the toon ramp is compiled into its shader, so those parts of a look are chosen when the page loads; its colours, sun and haze change at a
// level's load (LEVEL_LIGHT, daylight.ts, TOR-T23-Q19).
import * as THREE from 'three';

export type LookId = 'L1' | 'L1s' | 'L1f' | 'L2' | 'L2r' | 'L3' | 'L4' | 'G1' | 'G2' | 'G3';

/** The blob shadow's picture (TOR-T15-Q2): `soft`, the round falloff every blob had before; `crisp`, a disc with a
 * short soft edge; `core`, a dark core in a fainter halo; `ring`, a dark rim round a lighter middle; `cast`, the
 * crisp disc lengthened away from the sun, as a round saucer's own shadow falls. */
export type BlobTexId = 'soft' | 'crisp' | 'core' | 'ring' | 'cast';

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
  /** A shadow under the saucer, and under every thing when `things`, drawn with the picture `tex` (BLOB_TEX); `stretch`
   * lengthens it away from the sun. TOR-T15: a fence and a tractor got the same shadow, which made the map harder to
   * read (TOR-T12-Q92). */
  blobs: { opacity: number; stretch: number; things: boolean; tex: BlobTexId } | null;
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
  /** Shadows with each thing's own shape, falling away from the sun, under everything that stands (cast.ts, TOR-T21-Q10,
   * Q14); `&cast=1|0` turns them on or off. */
  cast: boolean;
  /** The trees and the windmill thin out over the saucer (seeThrough.ts); `&see=0` leaves them whole, to measure what it costs (TOR-T21's
   * phone round 2). */
  see: boolean;
}

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Each blob picture: its alpha at a distance r from the middle (1 at the quad's edge, 0 past it), and the strength
 * and stretch it is drawn with under the saucer (`&blob=`). */
export const BLOB_TEX: Record<BlobTexId, { alpha: (r: number) => number; opacity: number; stretch: number }> = {
  soft: { alpha: (r) => (r >= 1 ? 0 : (1 - r * r) ** 1.5), opacity: 0.38, stretch: 1 },
  crisp: { alpha: (r) => 1 - smooth(0.8, 1, r), opacity: 0.38, stretch: 1 },
  core: { alpha: (r) => (0.45 + 0.55 * (1 - smooth(0.25, 0.55, r))) * (1 - smooth(0.7, 1, r)), opacity: 0.55, stretch: 1 },
  ring: { alpha: (r) => Math.max(0.35 * (1 - smooth(0.85, 1, r)), smooth(0.5, 0.72, r) * (1 - smooth(0.86, 1, r))), opacity: 0.5, stretch: 1 },
  cast: { alpha: (r) => 1 - smooth(0.8, 1, r), opacity: 0.38, stretch: 1.35 },
};

const L1: Look = {
  id: 'L1', hemi: { sky: 0xffffff, ground: 0x6f8a4e, intensity: 1.7 }, sun: { color: 0xffffff, intensity: 1.6, from: [30, 60, 20] },
  ao: false, ramp: false, blobs: null, shadow: false, fog: null, groundTint: 0xffffff, sky: 0x9cc3df, beamDisc: false,
  cast: true, see: true,
};
const L2: Look = {
  id: 'L2', hemi: { sky: 0xcfe3ff, ground: 0x7a8a5c, intensity: 1.15 }, sun: { color: 0xfff0d8, intensity: 2.5, from: [30, 60, 20] },
  ao: true, ramp: false, blobs: { opacity: 0.38, stretch: 1, things: true, tex: 'soft' }, shadow: false,
  fog: { color: 0xc4d8e8, near: 1.25, far: 4.5 }, groundTint: 0xffffff, sky: 0xc4d8e8, beamDisc: false,
  cast: false, see: true,
};

const L1S_BLOB: Look['blobs'] = { opacity: BLOB_TEX.crisp.opacity, stretch: BLOB_TEX.crisp.stretch, things: false, tex: 'crisp' };

/** The set-ups by id (TOR-T13-Q3 to Q5; starting values from lighting.md section 4, tuned on sheet 2 by eye). */
export const LOOKS: Record<LookId, Look> = {
  L1,
  // TOR-T15's options: L1 with L2's blob under the saucer alone, and with a fainter one. L1s's picture is the crisp
  // disc, B on art/sheets/TOR-T15-shadow.png (TOR-T15-Q4; the soft falloff before, which the beam washed out).
  L1s: { ...L1, id: 'L1s', blobs: L1S_BLOB },
  L1f: { ...L1, id: 'L1f', blobs: { opacity: 0.2, stretch: 1, things: false, tex: 'soft' } },
  L2,
  L2r: { ...L2, id: 'L2r', ramp: true },
  L3: { ...L2, id: 'L3', shadow: true },
  L4: {
    id: 'L4', hemi: { sky: 0x8a7fc0, ground: 0x5a4a6a, intensity: 1.5 }, sun: { color: 0xffb070, intensity: 2.6, from: [60, 22, 18] },
    ao: true, ramp: false, blobs: { opacity: 0.42, stretch: 2.2, things: true, tex: 'soft' }, shadow: false,
    fog: { color: 0xb08aa8, near: 1.15, far: 3.6 }, groundTint: 0xd8b8b0, sky: 0xb08aa8, beamDisc: true,
    cast: false, see: true,
  },
  // TOR-T23-Q9's golden hour, the sheet's three options on today's L1s: the sun lower and warmer step by step, its things' shadows longer, the
  // unlit ground warmer and the sky fill cooler, so the shade goes cool, never black (lighting.md section 3); G3 nearest L4 (lighting.md section 4) with a warm haze at the top of the screen. Tuned by eye on
  // level 15 (TOR-T23-Q18) so the too-big yellow, the goal's white marks and the lift cue still read.
  G1: {
    ...L1, id: 'G1', blobs: L1S_BLOB, hemi: { sky: 0xeef0f8, ground: 0x7a8a50, intensity: 1.6 },
    sun: { color: 0xffe4b8, intensity: 2.05, from: [36, 44, 20] }, groundTint: 0xffe6c4, sky: 0xf2d6b0,
  },
  G2: {
    ...L1, id: 'G2', blobs: L1S_BLOB, hemi: { sky: 0xd8dcf2, ground: 0x7a7a58, intensity: 1.4 },
    sun: { color: 0xffcc8c, intensity: 2.6, from: [46, 32, 20] }, groundTint: 0xffd49c, sky: 0xf0c090,
    fog: { color: 0xffd8a0, near: 1.45, far: 5.5 },
  },
  G3: {
    ...L1, id: 'G3', blobs: L1S_BLOB, hemi: { sky: 0xc8c0e8, ground: 0x6a6070, intensity: 1.3 },
    sun: { color: 0xffb478, intensity: 3.0, from: [54, 25, 18] }, groundTint: 0xffbf98, sky: 0xe8a888,
    fog: { color: 0xf4b090, near: 1.25, far: 4.2 },
  },
};

/** The light the game draws: TOR-T15's pick, B on `art/sheets/TOR-T15-light.png` (TOR-T15-Q1; L2r before, TOR-T12-Q24). */
export const DEFAULT_LOOK: LookId = 'L1s';

/** The day goes on across the second ten levels (TOR-T23-Q19, on `art/sheets/TOR-T23-golden.png`): a warm afternoon on 11 to 15, the
 * golden hour on 16 to 19, the sunset on 20; every other level draws the default. The four share what is compiled into the
 * shaders (only colours, strengths, the sun and the haze differ), so the view changes light at a level's load (daylight.ts). */
export const LEVEL_LIGHT: readonly { from: number; to: number; look: LookId }[] = [
  { from: 11, to: 15, look: 'G1' },
  { from: 16, to: 19, look: 'G2' },
  { from: 20, to: 20, look: 'G3' },
];

/** The light level `level` draws. */
export function levelLookId(level: number): LookId {
  return LEVEL_LIGHT.find((r) => level >= r.from && level <= r.to)?.look ?? DEFAULT_LOOK;
}

/** Reads `?look=`; anything unknown falls back to the default. `&ao=1` or `&ao=0` sets the baked shade on or off
 * (TOR-T15's sheet: whether the shade stays with L1); anything else leaves the look's own. `&blob=<id>` puts another
 * picture under the saucer, with its strength and stretch (TOR-T15-Q2's sheet), in a look whose blob is the saucer's
 * alone; the looks with a blob under every thing keep theirs. `&cast=1` or `&cast=0` sets the things' shadows on or off,
 * `&see=0` leaves the trees and the windmill whole over the saucer. With `level`, the light is that level's (LEVEL_LIGHT) unless
 * `?look=` names one, which then holds on every level (for checks). */
export function readLook(params: URLSearchParams, level?: number): Look {
  const id = params.get('look') as LookId | null;
  let look = LOOKS[id && Object.hasOwn(LOOKS, id) ? id : level === undefined ? DEFAULT_LOOK : levelLookId(level)];
  const ao = params.get('ao');
  if (ao === '1' || ao === '0') look = { ...look, ao: ao === '1' };
  const blob = params.get('blob') as BlobTexId | null;
  if (blob && Object.hasOwn(BLOB_TEX, blob) && look.blobs && !look.blobs.things) {
    const { opacity, stretch } = BLOB_TEX[blob];
    look = { ...look, blobs: { ...look.blobs, tex: blob, opacity, stretch } };
  }
  const cast = params.get('cast');
  if (cast === '1' || cast === '0') look = { ...look, cast: cast === '1' };
  if (params.get('see') === '0') look = { ...look, see: false };
  return look;
}

/** The blob picture as a texture: black, its alpha from BLOB_TEX, one a picture. */
const blobTextures = new Map<BlobTexId, THREE.DataTexture>();
export function blobTexture(id: BlobTexId): THREE.DataTexture {
  let tex = blobTextures.get(id);
  if (tex) return tex;
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const r = Math.hypot((i + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1);
      data.set([0, 0, 0, Math.round((r >= 1 ? 0 : BLOB_TEX[id].alpha(r)) * 255)], (j * n + i) * 4);
    }
  }
  tex = new THREE.DataTexture(data, n, n);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  blobTextures.set(id, tex);
  return tex;
}

/** How many blob slots a level of n things needs: one a thing and the saucer's last, or the saucer's alone. */
export function blobSlots(look: Look, n: number): number {
  return !look.blobs ? 0 : look.blobs.things ? n + 1 : 1;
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
 * toon shader for the ramp; the baked AO read on opaque parts only (glass and water keep their own colour). */
export function lookMaterial(look: Look, src: THREE.Material): THREE.Material {
  const s = src as THREE.MeshStandardMaterial;
  const params = {
    map: s.map ?? null, color: s.color?.clone() ?? new THREE.Color(0xffffff), alphaTest: s.alphaTest,
    transparent: s.transparent, opacity: s.opacity, side: s.side, depthWrite: s.depthWrite,
    vertexColors: look.ao && !s.transparent,
  };
  const m = look.ramp ? new THREE.MeshToonMaterial({ ...params, gradientMap: ramp() }) : new THREE.MeshLambertMaterial(params);
  m.name = s.name;
  m.onBeforeCompile = instanceGlow;
  return m;
}

/** The link's `&faces=`: `both` draws both sides of every material, as before TOR-T32; anything else, or none, leaves the
 * opaque materials' back faces undrawn (`faced`; on by default since round 2, TOR-T32-Q8, Q12). */
export function readFaces(raw: string | null): boolean {
  return raw !== 'both';
}

/** Back faces left undrawn on an opaque material (the game's default, `&faces=both` turns it off; TOR-T32-Q2, Q12: method M2 of docs/research/mobile-3d.md, C4):
 * every Synty material is double sided, half the triangles face away and are sent all the same, and turning that off changed
 * 0.013 to 0.017% of the pixels at three stands (C1). Glass, water and the alpha-tested leaves keep both sides. */
export function faced(m: THREE.Material, front: boolean): THREE.Material {
  if (front && !m.transparent && m.alphaTest === 0) m.side = THREE.FrontSide;
  return m;
}

/** The cues' instance colour (cues.ts): under 1 it multiplies the thing's colour as three's own does (the fixed prop's
 * grey flicker, the yellow's blue), over 1 the excess is added as light of its own (the lift cue's warmth, the too-big
 * yellow), since a multiplier barely lifts a small dark thing (sheet 3's first shots, TOR-T12 chat 18).
 * The glow's varying is declared, written and read with no #ifdef: three defines USE_INSTANCING_COLOR in the vertex
 * shader only (WebGLProgram.js, its fragment prefix gives USE_COLOR), so a read behind that switch in the fragment
 * shader compiled to nothing and no cue showed (TOR-T12 chat 19). It is zero where a mesh has no instance colour. */
export const GLOW_VERTEX = `vInstGlow = vec3( 0.0 );
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
  vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
  vColor *= color;
#elif defined( USE_COLOR )
  vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
  vColor.rgb *= min( instanceColor.rgb, vec3( 1.0 ) );
  vInstGlow = max( instanceColor.rgb - 1.0, vec3( 0.0 ) );
#endif`;

function instanceGlow(shader: { vertexShader: string; fragmentShader: string }): void {
  const decl = 'varying vec3 vInstGlow;\n';
  shader.vertexShader = decl + shader.vertexShader.replace('#include <color_vertex>', GLOW_VERTEX);
  shader.fragmentShader = decl + shader.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vInstGlow;');
}
