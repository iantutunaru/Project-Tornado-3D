// The farmers' clips (TOR-T14-Q3): Mixamo clips carried onto the Synty farmers by tools/clip_carry.py
// (art/synty-converted/farm_clips.bin, git-ignored), played on the graphics chip while the farmers stay batched.
// Each clip's frames are a run of rows in one float16 texture, three texels a bone (the skin matrix's three rows); a
// farmer's instance attributes say which clip it plays from when, and which it is blending away from. A level's farmers
// stay one draw call a character.
import * as THREE from 'three';

/** The clips' frame rate: every Mixamo clip is baked at 30 fps (the loader refuses another). */
export const CLIP_FPS = 30;
/** Seconds a farmer takes to blend from one clip into the next. */
export const BLEND_SECONDS = 0.25;
/** The flail's own blend, seconds: a farmer is in the air only for its rise and the take, 0.38 s at step 1 and 0.22 at
 * step 2 (sim.ts riseTime, scene.ts TAKE_SECONDS), so the common blend would hide most of it (TOR-T14 chat 3; kept in round 1, TOR-T14-Q14). */
export const FLAIL_BLEND = 0.08;

export interface ClipInfo { name: string; row: number; frames: number }
export interface Character {
  model: string;
  geometry: THREE.BufferGeometry;
  clips: ClipInfo[];
}
export interface Clips {
  /** The bake's set (clip_carry.py `--set`): `game` for the game, `sheet` for the motion page. */
  set: string;
  characters: Character[];
  texture: THREE.DataTexture;
}

interface Header {
  set: string;
  texture: { width: number; height: number; offset: number; bytes: number };
  characters: { model: string; bones: number; vertices: number; indices: number; clips: (ClipInfo & { fps: number })[];
    offsets: Record<string, [number, number]> }[];
}

/** Reads farm_clips.bin (its layout: tools/clip_carry.py's docstring). Throws on a file that does not hold together. */
export function parseClips(buf: ArrayBuffer): Clips {
  const dv = new DataView(buf);
  const hlen = dv.getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hlen))) as Header;
  const base = 4 + hlen;
  const ends = [header.texture.offset + header.texture.bytes, ...header.characters.flatMap((c) => Object.values(c.offsets).map(([o, n]) => o + n))];
  if (base + Math.max(...ends) > buf.byteLength) throw new Error('farm_clips: the file is shorter than its header says, it does not add up');
  const view =<T>(make: new (b: ArrayBuffer, o: number, n: number) => T, size: number, [o, n]: [number, number]): T =>
    new make(buf, base + o, n / size);
  const t = header.texture;
  const characters = header.characters.map((c) => {
    // The header's numbers inside the texture, so a bad file falls back to still farmers instead of reading wrong texels.
    if (c.bones * 3 > t.width) throw new Error(`farm_clips: ${c.model} has ${c.bones} bones, the texture is ${t.width} wide`);
    for (const k of c.clips) if (k.row + k.frames > t.height) throw new Error(`farm_clips: ${k.name} runs past the texture's ${t.height} rows`);
    const g = new THREE.BufferGeometry();
    const f = (name: string) => view(Float32Array, 4, c.offsets[name]);
    g.setAttribute('position', new THREE.BufferAttribute(f('position'), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(f('normal'), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(f('uv'), 2));
    g.setAttribute('color', new THREE.BufferAttribute(f('color'), 3));
    const skinIndex = view(Uint8Array, 1, c.offsets.skinIndex);
    if (skinIndex.some((b) => b >= c.bones)) throw new Error(`farm_clips: ${c.model} names a bone past its ${c.bones}`);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(f('skinWeight'), 4));
    g.setIndex(new THREE.BufferAttribute(view(Uint16Array, 2, c.offsets.index), 1));
    if (g.attributes.position.count !== c.vertices || g.index!.count !== c.indices) throw new Error(`farm_clips: ${c.model} does not add up`);
    for (const k of c.clips) if (k.fps !== CLIP_FPS) throw new Error(`farm_clips: ${k.name} is at ${k.fps} fps, not ${CLIP_FPS}`);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return { model: c.model, geometry: g, clips: c.clips.map(({ name, row, frames }) => ({ name, row, frames })) };
  });
  const data = new Uint16Array(buf, base + t.offset, t.bytes / 2);
  if (data.length !== t.width * t.height * 4) throw new Error('farm_clips: the texture does not add up');
  const texture = new THREE.DataTexture(data, t.width, t.height, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return { set: header.set, characters, texture };
}

/** The clips when they are the game set (every character its work, the wave and the flail); throws otherwise, so the
 * game falls back to still farmers instead of a level that does not build (TOR-T14's read of the diff: a `--set sheet`
 * bake at the game's path). */
export function gameClips(c: Clips): Clips {
  if (c.set !== 'game') throw new Error(`farm_clips: the bake is the ${c.set} set, the game needs python tools/clip_carry.py --set game`);
  for (const ch of c.characters) momentClips(ch);
  return c;
}

/** The time every clip is read against, seconds, and the poses' rate (0: smooth; n: n held poses a second, the fallback
 * the motion page shows beside the clips). Shared by every farmer material. */
export const CLIP_TIME = { value: 0 };
export const CLIP_POSES = { value: 0 };

export const CLIP_VERTEX_HEAD = `uniform highp sampler2D cTex;
uniform float cTime;
uniform float cPoses;
attribute vec4 skinIndex;
attribute vec4 skinWeight;
attribute vec3 iClipA;
attribute vec3 iClipB;
attribute vec2 iMix;
mat4 cBone( int row, float bone ) {
  int x = int( bone ) * 3;
  vec4 a = texelFetch( cTex, ivec2( x, row ), 0 );
  vec4 b = texelFetch( cTex, ivec2( x + 1, row ), 0 );
  vec4 c = texelFetch( cTex, ivec2( x + 2, row ), 0 );
  return mat4( a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0 );
}
mat4 cPose( int row ) {
  return skinWeight.x * cBone( row, skinIndex.x ) + skinWeight.y * cBone( row, skinIndex.y )
    + skinWeight.z * cBone( row, skinIndex.z ) + skinWeight.w * cBone( row, skinIndex.w );
}
mat4 cAt( vec3 clip ) {
  float f = max( 0.0, cTime - clip.z ) * ${CLIP_FPS.toFixed(1)};
  if ( cPoses > 0.0 ) f = floor( f * cPoses / ${CLIP_FPS.toFixed(1)} ) * ${CLIP_FPS.toFixed(1)} / cPoses;
  f = mod( f, clip.y );
  float f0 = floor( f );
  float f1 = mod( f0 + 1.0, clip.y );
  float t = f - f0;
  return cPose( int( clip.x + f0 ) ) * ( 1.0 - t ) + cPose( int( clip.x + f1 ) ) * t;
}
`;

/** Where the skin matrix is made and laid on the normal and the place. three's own skinning stays off (no USE_SKINNING). */
export const CLIP_NORMAL = `#include <beginnormal_vertex>
  mat4 cSkin = cAt( iClipA );
  float cW = clamp( ( cTime - iMix.x ) / max( iMix.y, 0.001 ), 0.0, 1.0 );
  if ( cW < 1.0 ) cSkin = cSkin * cW + cAt( iClipB ) * ( 1.0 - cW );
  objectNormal = ( cSkin * vec4( objectNormal, 0.0 ) ).xyz;`;
export const CLIP_BEGIN = `#include <begin_vertex>
  transformed = ( cSkin * vec4( transformed, 1.0 ) ).xyz;`;

/** Patches a vertex shader to play the clips; throws when a chunk it needs is missing. */
export function patchClipShader(sh: { vertexShader: string; uniforms: Record<string, THREE.IUniform> }, texture: THREE.Texture): void {
  for (const chunk of ['#include <beginnormal_vertex>', '#include <begin_vertex>']) {
    if (!sh.vertexShader.includes(chunk)) throw new Error(`clips: the vertex shader has no ${chunk}`);
  }
  sh.uniforms.cTex = { value: texture };
  sh.uniforms.cTime = CLIP_TIME;
  sh.uniforms.cPoses = CLIP_POSES;
  sh.vertexShader = CLIP_VERTEX_HEAD + sh.vertexShader
    .replace('#include <beginnormal_vertex>', CLIP_NORMAL)
    .replace('#include <begin_vertex>', CLIP_BEGIN);
}

/** A copy of a farmer's material that plays the clips; whatever the material patches itself (the cues' glow) stays. */
export function clipMaterial(base: THREE.Material, texture: THREE.Texture): THREE.Material {
  const m = base.clone();
  m.onBeforeCompile = (sh, renderer) => {
    base.onBeforeCompile(sh, renderer);
    patchClipShader(sh, texture);
  };
  m.customProgramCacheKey = () => 'farmer-clips';
  return m;
}

/** A character's geometry for one level: its own copy with room for `count` farmers' clip attributes. */
export function clipGeometry(c: Character, count: number): THREE.BufferGeometry {
  const g = c.geometry.clone();
  g.setAttribute('iClipA', new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('iClipB', new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3));
  // Each farmer's blend: when it began, and how many seconds it takes.
  const mix = new Float32Array(count * 2);
  for (let k = 0; k < count; k++) mix.set([-1e3, BLEND_SECONDS], k * 2);
  g.setAttribute('iMix', new THREE.InstancedBufferAttribute(mix, 2));
  return g;
}

/** Sets instance `k` of a clip geometry playing `clip` from `start`, blending in over `blend` seconds from what it played at
 * `now` (no blend when `now` is null, as a level is built). A pure write: the caller marks the attributes for upload. */
export function playClip(g: THREE.BufferGeometry, k: number, clip: ClipInfo, start: number, now: number | null,
  blend = BLEND_SECONDS): void {
  const a = g.attributes.iClipA as THREE.InstancedBufferAttribute;
  const b = g.attributes.iClipB as THREE.InstancedBufferAttribute;
  const mix = g.attributes.iMix as THREE.InstancedBufferAttribute;
  if (now === null) {
    b.setXYZ(k, clip.row, clip.frames, start);
    mix.setX(k, -1e3);
  } else {
    // Two clips only: a switch during a blend blends from whichever of the two shows more, so the pose jumps by at most
    // half the step between them (TOR-T14's read of the diff).
    const w = (now - mix.getX(k)) / Math.max(mix.getY(k), 0.001);
    if (w >= 0.5) b.setXYZ(k, a.getX(k), a.getY(k), a.getZ(k));
    mix.setXY(k, now, blend);
  }
  a.setXYZ(k, clip.row, clip.frames, start);
  a.needsUpdate = b.needsUpdate = mix.needsUpdate = true;
}

/** What a farmer does (TOR-T14-Q1, Q6): flails while the beam lifts them, waves while the saucer is near, works otherwise. */
export type Moment = 'work' | 'wave' | 'flail';
export function momentOf(rising: boolean, near: boolean): Moment {
  return rising ? 'flail' : near ? 'wave' : 'work';
}

/** The game set's clips of a character, by moment: its own work clip, then the wave and the flail (clip_carry.py's
 * "game" order). */
export function momentClips(c: Character): Record<Moment, ClipInfo> {
  if (c.clips.length !== 3) throw new Error(`farm_clips: ${c.model} has ${c.clips.length} clips, the game set has 3 (python tools/clip_carry.py --set game)`);
  return { work: c.clips[0], wave: c.clips[1], flail: c.clips[2] };
}

/** Seconds a farmer keeps waving after the saucer has gone out of sight, so one at the edge of the band does not switch
 * back and forth. */
export const WAVE_HOLD = 0.6;

/** Where a farmer's work loop starts, seconds (before 0: it is already that far in), so the farmers of a level do not
 * move as one: the golden ratio's steps spread them evenly over the loop, the same each time a level is built. */
export function workStart(i: number, clip: ClipInfo): number {
  return -(((i * 0.6180339887) % 1) * clip.frames) / CLIP_FPS;
}

interface Playing { g: THREE.BufferGeometry; k: number; clips: Record<Moment, ClipInfo>; work: number; moment: Moment; seen: number }

/** The level's farmers that play clips: for each thing, its clip geometry and instance slot, and what it plays. */
export class ClipPlayer {
  private readonly by = new Map<number, Playing>();

  /** `flailBlend`: the flail's blend, seconds (the game keeps FLAIL_BLEND, TOR-T14-Q14; a test sets another). */
  private readonly flailBlend: number;
  constructor(flailBlend = FLAIL_BLEND) { this.flailBlend = flailBlend; }

  /** Thing `i`, instance `k` of `g`, works from the level's start. */
  add(i: number, g: THREE.BufferGeometry, k: number, clips: Record<Moment, ClipInfo>): void {
    const work = workStart(i, clips.work);
    playClip(g, k, clips.work, work, null);
    this.by.set(i, { g, k, clips, work, moment: 'work', seen: -Infinity });
  }

  clear(): void { this.by.clear(); }
  get things(): IterableIterator<number> { return this.by.keys(); }
  moment(i: number): Moment | undefined { return this.by.get(i)?.moment; }

  /** Each frame, at clip time `now`: thing i's moment from whether the beam lifts it and whether it sees the saucer. A wave
   * and a flail start at their beginning; work picks up its own loop where it would be. Returns whether the clip changed. */
  update(i: number, now: number, rising: boolean, near: boolean): boolean {
    const p = this.by.get(i);
    if (!p) return false;
    if (near) p.seen = now;
    let want = momentOf(rising, near);
    if (want === 'work' && p.moment === 'wave' && now - p.seen < WAVE_HOLD) want = 'wave';
    if (want === p.moment) return false;
    playClip(p.g, p.k, p.clips[want], want === 'work' ? p.work : now, now, want === 'flail' ? this.flailBlend : BLEND_SECONDS);
    p.moment = want;
    return true;
  }
}

/** The same skinning as the shader, on the processor, for the tests: vertex `v` of a character at `clip`'s frame `f`
 * (whole frames), from the texture's float16 data. */
export function skinOnCpu(clips: Clips, c: Character, v: number, clip: ClipInfo, f: number): THREE.Vector3 {
  const t = clips.texture;
  const data = t.image.data as Uint16Array;
  const w = t.image.width;
  const pos = c.geometry.attributes.position;
  const si = c.geometry.attributes.skinIndex;
  const sw = c.geometry.attributes.skinWeight;
  const p = new THREE.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v));
  const out = new THREE.Vector3();
  const row = clip.row + (f % clip.frames);
  for (let j = 0; j < 4; j++) {
    const weight = sw.getComponent(v, j);
    if (weight === 0) continue;
    const bone = si.getComponent(v, j);
    const e: number[] = [];
    for (let r = 0; r < 3; r++) for (let c4 = 0; c4 < 4; c4++) e.push(THREE.DataUtils.fromHalfFloat(data[((row * w) + bone * 3 + r) * 4 + c4]));
    const m = new THREE.Matrix4().set(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8], e[9], e[10], e[11], 0, 0, 0, 1);
    out.addScaledVector(p.clone().applyMatrix4(m), weight);
  }
  return out;
}
