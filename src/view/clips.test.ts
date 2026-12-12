import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { meshNode, readAccessor, readGlbBin, readGlbJson } from '../../tools/bundle_check.ts';
import { BLEND_SECONDS, CLIP_VERTEX_HEAD, ClipPlayer, FLAIL_BLEND, gameClips, momentOf, parseClips, playClip, clipGeometry, skinOnCpu, WAVE_HOLD } from './clips.ts';

/** A farm_clips.bin made here (tools/clip_carry.py's layout): one character of three vertices on two bones, one clip
 * of two frames. Frame 0: bone 0 still, bone 1 moved +1 on x. Frame 1: bone 0 still, bone 1 turned a quarter about y
 * then moved +2 on y. `over` changes the header (a set, a bone count, the clip's row) or names bone 2 on vertex 0. */
function tinyBin(over: { set?: string; bones?: number; row?: number; clips?: number; badSkin?: boolean } = {}): ArrayBuffer {
  const position = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const normal = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]);
  const uv = new Float32Array([0, 0, 1, 0, 0, 1]);
  const color = new Float32Array([1, 1, 1, 1, 1, 1, 1, 1, 1]);
  const skinIndex = new Uint8Array([over.badSkin ? 2 : 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0]);
  const skinWeight = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 0.5, 0.5, 0, 0]);
  const index = new Uint16Array([0, 1, 2, 0]); // padded to 4 bytes; the header counts 3
  const arrays: [string, ArrayBufferView, number][] = [['position', position, 0], ['normal', normal, 0], ['uv', uv, 0],
    ['color', color, 0], ['skinIndex', skinIndex, 0], ['skinWeight', skinWeight, 0], ['index', index, 6]];
  const offsets: Record<string, [number, number]> = {};
  let off = 0;
  for (const [name, a, used] of arrays) {
    offsets[name] = [off, used || a.byteLength];
    off += a.byteLength;
  }
  // Two frames of two bones, three texels a bone (the skin matrix's rows), so a 6 by 2 texture.
  const rows = (m: THREE.Matrix4) => {
    const e = m.elements; // column-major
    return [e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14]];
  };
  const id = new THREE.Matrix4();
  const f0 = [...rows(id), ...rows(new THREE.Matrix4().makeTranslation(1, 0, 0))];
  const f1 = [...rows(id), ...rows(new THREE.Matrix4().makeTranslation(0, 2, 0).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)))];
  const tex = new Uint16Array([...f0, ...f1].map((v) => THREE.DataUtils.toHalfFloat(v)));
  const clipList = Array.from({ length: over.clips ?? 1 }, (_, i) => ({ name: `p/${i}`, row: over.row ?? 0, frames: 2, fps: 30 }));
  const header = { set: over.set ?? 'test', texture: { width: 6, height: 2, offset: off, bytes: tex.byteLength },
    characters: [{ model: 'tiny', bones: over.bones ?? 2, vertices: 3, indices: 3, clips: clipList, offsets }] };
  let json = JSON.stringify(header);
  while ((4 + json.length) % 4) json += ' ';
  const head = new TextEncoder().encode(json);
  const out = new Uint8Array(4 + head.length + off + tex.byteLength);
  new DataView(out.buffer).setUint32(0, head.length, true);
  out.set(head, 4);
  let at = 4 + head.length;
  for (const [, a] of arrays) {
    out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), at);
    at += a.byteLength;
  }
  out.set(new Uint8Array(tex.buffer), at);
  return out.buffer;
}

const near = (v: THREE.Vector3, x: number, y: number, z: number) => v.distanceTo(new THREE.Vector3(x, y, z)) < 1e-3;

test('the player reads a bin and skins a vertex by its bones at a frame (the shader\'s math, on the CPU)', () => {
  const clips = parseClips(tinyBin());
  const [c] = clips.characters;
  const [clip] = c.clips;
  assert.equal(c.geometry.attributes.position.count, 3);
  // Vertex 0 rides bone 0 (still); vertex 1 rides bone 1; vertex 2 is half and half.
  assert.ok(near(skinOnCpu(clips, c, 0, clip, 0), 0, 0, 0));
  assert.ok(near(skinOnCpu(clips, c, 1, clip, 0), 2, 0, 0), `${skinOnCpu(clips, c, 1, clip, 0).toArray()}`);
  assert.ok(near(skinOnCpu(clips, c, 2, clip, 0), 0.5, 1, 0));
  // Frame 1: (1, 0, 0) turned a quarter about y is (0, 0, -1), then up 2.
  assert.ok(near(skinOnCpu(clips, c, 1, clip, 1), 0, 2, -1), `${skinOnCpu(clips, c, 1, clip, 1).toArray()}`);
  // Frames wrap round the clip.
  assert.ok(near(skinOnCpu(clips, c, 1, clip, 2), 2, 0, 0));
});

test('a bin that does not add up is refused', () => {
  const buf = tinyBin();
  const bad = new Uint8Array(buf.slice(0, buf.byteLength - 8));
  assert.throws(() => parseClips(bad.buffer), /does not add up/);
});

test('a bin whose header reads past its texture is refused', () => {
  assert.doesNotThrow(() => parseClips(tinyBin()));
  assert.throws(() => parseClips(tinyBin({ bones: 3 })), /3 bones, the texture is 6 wide/);
  assert.throws(() => parseClips(tinyBin({ row: 1 })), /runs past the texture's 2 rows/);
  assert.throws(() => parseClips(tinyBin({ badSkin: true })), /names a bone past its 2/);
});

test('the game takes only the game set: a sheet bake falls back instead of breaking a level', () => {
  assert.equal(gameClips(parseClips(tinyBin({ set: 'game', clips: 3 }))).set, 'game');
  assert.throws(() => gameClips(parseClips(tinyBin({ set: 'sheet', clips: 3 }))), /the sheet set/);
  assert.throws(() => gameClips(parseClips(tinyBin({ set: 'game', clips: 7 }))), /has 7 clips/);
});

test('the shader reads a bone as skinOnCpu does: three texels in a row at bone * 3, laid in as the matrix\'s rows', () => {
  // A text pin, since no test runs the shader: skinOnCpu reads texel (bone * 3 + r, row) as row r of the matrix.
  assert.match(CLIP_VERTEX_HEAD, /int x = int\( bone \) \* 3;/);
  for (const [v, x] of [['a', 'x'], ['b', 'x + 1'], ['c', 'x + 2']]) {
    assert.ok(CLIP_VERTEX_HEAD.includes(`vec4 ${v} = texelFetch( cTex, ivec2( ${x}, row ), 0 );`), `${v} at column ${x}`);
  }
  assert.ok(CLIP_VERTEX_HEAD.includes('mat4( a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0 )'),
    'columns made of the rows\' x, y, z and w');
});

test('a farmer works, waves while the saucer is near and flails while lifted', () => {
  assert.equal(momentOf(false, false), 'work');
  assert.equal(momentOf(false, true), 'wave');
  assert.equal(momentOf(true, true), 'flail');
  assert.equal(momentOf(true, false), 'flail');
});

test('a new clip blends from the one playing; a level start does not blend', () => {
  const clips = parseClips(tinyBin());
  const g = clipGeometry(clips.characters[0], 2);
  const a = g.attributes.iClipA as THREE.InstancedBufferAttribute;
  const b = g.attributes.iClipB as THREE.InstancedBufferAttribute;
  const mix = g.attributes.iMix as THREE.InstancedBufferAttribute;
  playClip(g, 1, { name: 'x', row: 4, frames: 10 }, 0.5, null);
  assert.deepEqual([a.getX(1), a.getY(1), a.getZ(1)], [4, 10, 0.5]);
  assert.ok(mix.getX(1) < -100);
  playClip(g, 1, { name: 'y', row: 20, frames: 6 }, 3, 3);
  assert.deepEqual([a.getX(1), a.getY(1), a.getZ(1), b.getX(1), b.getY(1), b.getZ(1), mix.getX(1), mix.getY(1)], [20, 6, 3, 4, 10, 0.5, 3, BLEND_SECONDS]);
  playClip(g, 1, { name: 'z', row: 30, frames: 2 }, 4, 4, 0.08);
  assert.deepEqual([mix.getX(1), +mix.getY(1).toFixed(3)], [4, 0.08], 'a blend of its own length');
  assert.deepEqual([a.getX(0), a.getY(0)], [0, 0], 'the other farmer untouched');
  // A switch early in a blend blends from the clip still showing more (B), a late one from the new (A).
  playClip(g, 1, { name: 'u', row: 40, frames: 2 }, 4.02, 4.02, 0.08); // a quarter into z's blend: y still shows more
  assert.deepEqual([a.getX(1), b.getX(1)], [40, 20], 'early: from y');
  playClip(g, 1, { name: 'v', row: 50, frames: 2 }, 4.08, 4.08, 0.08); // three quarters into u's blend
  assert.deepEqual([a.getX(1), b.getX(1)], [50, 40], 'late: from u');
});

test('the player: work at its own point of the loop, a wave from its start, held a moment after the saucer goes, the flail first', () => {
  const clips = parseClips(tinyBin());
  const g = clipGeometry(clips.characters[0], 2);
  const a = g.attributes.iClipA as THREE.InstancedBufferAttribute;
  const set = { work: { name: 'w', row: 0, frames: 30 }, wave: { name: 'v', row: 30, frames: 10 }, flail: { name: 'f', row: 40, frames: 5 } };
  const p = new ClipPlayer();
  const mix = g.attributes.iMix as THREE.InstancedBufferAttribute;
  p.add(0, g, 0, set);
  p.add(1, g, 1, set);
  assert.equal(a.getX(0), 0);
  assert.notEqual(a.getZ(0), a.getZ(1), 'two farmers start their work at different points');
  assert.ok(a.getZ(1) <= 0 && a.getZ(1) > -1, `${a.getZ(1)}`);
  const work1 = a.getZ(1);
  assert.equal(p.update(1, 2, false, false), false);
  assert.equal(p.update(1, 2, false, true), true);
  assert.deepEqual([p.moment(1), a.getX(1), a.getZ(1)], ['wave', 30, 2]);
  assert.equal(p.update(1, 2 + WAVE_HOLD / 2, false, false), false, 'still waving just after the saucer went');
  assert.equal(p.moment(1), 'wave');
  assert.equal(p.update(1, 2 + WAVE_HOLD * 1.5, false, false), true);
  assert.deepEqual([p.moment(1), a.getX(1), a.getZ(1)], ['work', 0, work1], 'back to work where its own loop is');
  assert.equal(p.update(1, 5, true, true), true);
  assert.deepEqual([p.moment(1), a.getX(1), a.getZ(1), +mix.getY(1).toFixed(3)], ['flail', 40, 5, FLAIL_BLEND], 'the flail blends in fast');
  assert.equal(p.update(1, 6, false, false), true, 'dropped back, the saucer gone: work again at once');
  assert.equal(p.moment(1), 'work');
  assert.equal(mix.getY(1), BLEND_SECONDS);
  assert.equal(p.moment(0), 'work', 'the other farmer untouched');
  // A farmer is aloft 0.38 s at step 1 (rise 0.23, take 0.15): the flail's blend must be well under it, and under the others'.
  assert.ok(FLAIL_BLEND < BLEND_SECONDS && FLAIL_BLEND <= 0.38 / 3, `the flail's blend ${FLAIL_BLEND} s`);
  const slow = new ClipPlayer(0.25);
  slow.add(0, g, 0, set);
  slow.update(0, 9, true, false);
  assert.equal(mix.getY(0), 0.25, 'the flail\'s blend as given');
});

// The real bake (git-ignored, tools/clip_carry.py --set game): skipped on a checkout without it.
const BIN = new URL('../../art/synty-converted/farm_clips.bin', import.meta.url);
const GLB = new URL('../../art/synty-converted/farm_kinds.glb', import.meta.url);
const real = existsSync(BIN) && existsSync(GLB);

/** The median V of the farmer models in farm_kinds.glb, by model (the atlas the game draws them with). */
function glbMedianV(): Map<string, number> {
  const glb = readFileSync(GLB);
  const gj = readGlbJson(glb);
  const bin = readGlbBin(glb)!;
  const out = new Map<string, number>();
  for (const node of gj.nodes ?? []) {
    const m = node.extras?.model as string | undefined;
    const drawn = meshNode(gj, node);
    if (!m?.startsWith('SK_Chr') || !drawn || out.has(m)) continue;
    // The packed bundle's coordinates are normalized integers (tools/glb_pack.py): readAccessor gives them as 0 to 1.
    out.set(m, median(new Float32Array(readAccessor(gj, bin, gj.meshes![drawn.mesh].primitives[0].attributes.TEXCOORD_0).flat())));
  }
  return out;
}
function median(uv: Float32Array): number {
  const v = [...uv.filter((_, i) => i % 2 === 1)].sort((x, y) => x - y);
  return v[v.length >> 1];
}

test('the baked farmers use the atlas as the game\'s farmers do (glTF V)', { skip: !real && 'no farm_clips.bin' }, () => {
  const clips = parseClips(readFileSync(BIN).buffer.slice(0) as ArrayBuffer);
  const want = glbMedianV();
  for (const c of clips.characters) {
    const got = median(c.geometry.attributes.uv.array as Float32Array);
    assert.ok(want.has(c.model), c.model);
    assert.ok(Math.abs(got - want.get(c.model)!) < 0.05, `${c.model}: median V ${got} against the game's ${want.get(c.model)}`);
  }
});

test('every baked clip keeps every farmer whole, standing in a 3 m box, at frame 0 and halfway', { skip: !real && 'no farm_clips.bin' }, () => {
  const clips = parseClips(readFileSync(BIN).buffer.slice(0) as ArrayBuffer);
  for (const c of clips.characters) {
    const n = c.geometry.attributes.position.count;
    for (const clip of c.clips) {
      for (const f of [0, clip.frames >> 1]) {
        let top = -Infinity;
        for (let v = 0; v < n; v += 7) {
          const p = skinOnCpu(clips, c, v, clip, f);
          assert.ok(Math.hypot(p.x, p.z) < 3 && p.y > -0.5 && p.y < 3, `${c.model} ${clip.name} frame ${f} vertex ${v}: ${p.toArray()}`);
          top = Math.max(top, p.y);
        }
        assert.ok(top > 0.5, `${c.model} ${clip.name} frame ${f}: the top at ${top}`);
      }
    }
  }
  gameClips(clips); // the bake in the tree is the game's (a sheet bake would leave the game's farmers still)
});
