// The light table's link reading and the soft ramp (light.ts, TOR-T12's sheet 2).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { BLOB_TEX, DEFAULT_LOOK, LOOKS, blobSlots, blobTexture, faced, lookMaterial, rampValue, readFaces, readLook, type BlobTexId } from './light.ts';

test('readLook takes each look by name and falls back to the default, L1s (TOR-T15-Q1)', () => {
  for (const id of Object.keys(LOOKS)) assert.equal(readLook(new URLSearchParams(`look=${id}`)).id, id);
  assert.equal(readLook(new URLSearchParams('look=L9')).id, DEFAULT_LOOK);
  assert.equal(readLook(new URLSearchParams('')).id, 'L1s');
});

test('&ao= sets the baked shade on or off under any look and leaves the rest of it (TOR-T15)', () => {
  assert.equal(readLook(new URLSearchParams('look=L1s&ao=1')).ao, true);
  assert.equal(readLook(new URLSearchParams('look=L2r&ao=0')).ao, false);
  assert.deepEqual({ ...readLook(new URLSearchParams('look=L1s&ao=1')), ao: false }, LOOKS.L1s);
  // Anything but 1 or 0 keeps the look's own.
  assert.equal(readLook(new URLSearchParams('look=L1s&ao=yes')).ao, false);
  assert.equal(readLook(new URLSearchParams('look=L2r')).ao, true);
  assert.equal(readLook(new URLSearchParams('look=L1s')), LOOKS.L1s);
});

test('every thing has its shadow in the game\'s look, and &cast= and &see= switch one part each (TOR-T21-Q14)', () => {
  const game = readLook(new URLSearchParams(''));
  assert.ok(game.cast && game.see);
  assert.deepEqual(readLook(new URLSearchParams('cast=0')), { ...game, cast: false });
  assert.deepEqual(readLook(new URLSearchParams('see=0')), { ...game, see: false });
  // Anything but 1 or 0 keeps the look's own; the looks with a blob under every thing draw no second shadow.
  assert.equal(readLook(new URLSearchParams('cast=3&see=x')), game);
  for (const l of Object.values(LOOKS)) assert.ok(!(l.cast && l.blobs?.things), l.id);
});

test('L1s and L1f are L1 with a blob under the saucer alone, the faint one lighter (TOR-T12-Q92)', () => {
  for (const id of ['L1s', 'L1f'] as const) {
    assert.deepEqual({ ...LOOKS[id], id: 'L1', blobs: null }, LOOKS.L1);
    assert.equal(LOOKS[id].blobs?.things, false);
    assert.equal(blobSlots(LOOKS[id], 120), 1);
  }
  assert.equal(LOOKS.L1s.blobs?.opacity, LOOKS.L2.blobs?.opacity);
  assert.ok(LOOKS.L1f.blobs!.opacity < LOOKS.L1s.blobs!.opacity);
  // Every thing's blob and the saucer's under L2r; none under L1.
  assert.equal(blobSlots(LOOKS.L2r, 120), 121);
  assert.equal(blobSlots(LOOKS.L1, 120), 0);
});

test('&blob= puts another picture under the saucer alone, with its strength and stretch (TOR-T15-Q2)', () => {
  for (const id of Object.keys(BLOB_TEX) as BlobTexId[]) {
    const b = readLook(new URLSearchParams(`look=L1s&blob=${id}`)).blobs!;
    assert.deepEqual(b, { ...LOOKS.L1s.blobs!, tex: id, opacity: BLOB_TEX[id].opacity, stretch: BLOB_TEX[id].stretch });
  }
  // The looks with a blob under every thing keep theirs; an unknown picture leaves the look as it is.
  assert.equal(readLook(new URLSearchParams('look=L2r&blob=crisp')), LOOKS.L2r);
  assert.equal(readLook(new URLSearchParams('look=L1s&blob=star')), LOOKS.L1s);
  assert.equal(readLook(new URLSearchParams('look=L1&blob=crisp')).blobs, null);
  // Names every object inherits are not looks or pictures (the fresh read: `in` let them through, and a crash followed).
  for (const name of ['constructor', 'toString', '__proto__']) {
    assert.equal(readLook(new URLSearchParams(`look=L1s&blob=${name}`)), LOOKS.L1s, `blob=${name}`);
    assert.equal(readLook(new URLSearchParams(`look=${name}`)).id, DEFAULT_LOOK, `look=${name}`);
  }
});

test('the saucer shadow the game draws is the crisp disc, dark to near its edge, not the soft falloff (TOR-T15-Q4)', () => {
  const blobs = readLook(new URLSearchParams('')).blobs!;
  assert.equal(blobs.tex, 'crisp');
  // Full strength out to seven tenths of its radius (the soft falloff is at 0.36 there), and gone by the edge.
  assert.ok(BLOB_TEX[blobs.tex].alpha(0.7) > 0.95, `${blobs.tex} at 0.7: ${BLOB_TEX[blobs.tex].alpha(0.7)}`);
  assert.equal(blobs.opacity, 0.38);
  // Only the saucer's: the looks with a blob under every thing keep the soft one (the test below).
  assert.equal(blobs.things, false);
});

test('the blob pictures stay in 0..1 and vanish at the quad\'s edge; the soft one is the falloff every blob had', () => {
  for (const [id, t] of Object.entries(BLOB_TEX)) {
    for (let i = 0; i <= 100; i++) {
      const a = t.alpha(i / 100);
      assert.ok(a >= 0 && a <= 1, `${id} at ${i / 100}: ${a}`);
    }
    assert.ok(t.alpha(1) < 0.001, `${id} shows at the edge`);
  }
  // Byte for byte the 64x64 texture blobMaterial() made before TOR-T15-Q2, so L2r, L3 and L4 draw as they did.
  const tex = blobTexture('soft').image.data as Uint8Array;
  const n = 64;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const r = Math.hypot((i + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1);
      assert.equal(tex[(j * n + i) * 4 + 3], Math.round((r >= 1 ? 0 : (1 - r * r) ** 1.5) * 255), `texel ${i},${j}`);
    }
  }
  for (const id of ['L2', 'L2r', 'L3', 'L4'] as const) assert.equal(LOOKS[id].blobs?.tex, 'soft');
});

test('the soft ramp rises smoothly from a quarter at the back to full light, with no hard band', () => {
  assert.equal(rampValue(0), 0.25);
  assert.equal(rampValue(1), 1);
  let prev = rampValue(0);
  for (let i = 1; i <= 100; i++) {
    const v = rampValue(i / 100);
    assert.ok(v >= prev, `falls at ${i / 100}`);
    // A hard toon band would jump; the soft ramp moves under 0.05 per hundredth.
    assert.ok(v - prev < 0.05, `jumps ${(v - prev).toFixed(3)} at ${i / 100}`);
    prev = v;
  }
});

test('the looks differ only where the set-ups say (L2r the ramp, L3 the shadow, L4 the disc)', () => {
  assert.equal(LOOKS.L1.ao, false);
  assert.ok(LOOKS.L2.ao && LOOKS.L2.blobs && !LOOKS.L2.ramp && !LOOKS.L2.shadow);
  assert.deepEqual({ ...LOOKS.L2r, id: 'L2', ramp: false }, LOOKS.L2);
  assert.deepEqual({ ...LOOKS.L3, id: 'L2', shadow: false }, LOOKS.L2);
  assert.ok(LOOKS.L4.beamDisc && !LOOKS.L2.beamDisc);
});

test('a part keeps its own atlas, and takes the toon shader under the ramp and the baked AO when opaque', () => {
  const atlas = new THREE.Texture();
  const src = new THREE.MeshStandardMaterial({ name: 'farm:PolygonFarm_01_A', map: atlas });
  const toon = lookMaterial(LOOKS.L2r, src) as THREE.MeshToonMaterial;
  assert.ok(toon.isMeshToonMaterial && toon.map === atlas && toon.vertexColors && toon.name === src.name);
  const plain = lookMaterial(LOOKS.L1, src) as THREE.MeshLambertMaterial;
  assert.ok(plain.isMeshLambertMaterial && !plain.vertexColors);
  const glass = lookMaterial(LOOKS.L2r, new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.45 }));
  assert.equal((glass as THREE.MeshToonMaterial).vertexColors, false);
});

test('the cues\' instance glow is patched into three\'s own toon and Lambert shaders (TOR-T12 chat 18)', () => {
  for (const look of [LOOKS.L2r, LOOKS.L2]) {
    const lib = look.ramp ? THREE.ShaderLib.toon : THREE.ShaderLib.lambert;
    const shader = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
    const m = lookMaterial(look, new THREE.MeshStandardMaterial());
    m.onBeforeCompile(shader as never, undefined as never);
    assert.ok(!shader.vertexShader.includes('#include <color_vertex>'), `${look.id}: three's own colour chunk is still in`);
    assert.ok(shader.vertexShader.includes('vInstGlow = max( instanceColor.rgb - 1.0'), `${look.id}: no glow in the vertex shader`);
    assert.ok(shader.fragmentShader.includes('totalEmissiveRadiance += vInstGlow;'), `${look.id}: no glow added to the light`);
  }
});

/** The lines of `src` the GLSL preprocessor keeps under `defines`: #ifdef, #ifndef, #if made of defined() joined by ||,
 * #elif, #else, #endif; any other #if counts as kept (three's own, not the glow's). */
function active(src: string, defines: ReadonlySet<string>): string {
  const isDef = (expr: string): boolean => {
    const names = [...expr.matchAll(/defined\s*\(\s*(\w+)\s*\)/g)].map((m) => m[1]);
    return names.length ? names.some((n) => defines.has(n)) : true;
  };
  const stack: { on: boolean; taken: boolean; outer: boolean }[] = [];
  const out: string[] = [];
  const on = () => stack.every((s) => s.on);
  for (const line of src.split('\n')) {
    const t = line.trim();
    let m: RegExpMatchArray | null;
    if ((m = t.match(/^#ifdef\s+(\w+)/))) { const v = defines.has(m[1]); stack.push({ on: v, taken: v, outer: on() }); }
    else if ((m = t.match(/^#ifndef\s+(\w+)/))) { const v = !defines.has(m[1]); stack.push({ on: v, taken: v, outer: on() }); }
    else if ((m = t.match(/^#if\s+(.*)/))) { const v = isDef(m[1]); stack.push({ on: v, taken: v, outer: on() }); }
    else if ((m = t.match(/^#elif\s+(.*)/))) { const s = stack[stack.length - 1]; s.on = !s.taken && isDef(m[1]); s.taken ||= s.on; }
    else if (t.startsWith('#else')) { const s = stack[stack.length - 1]; s.on = !s.taken; s.taken = true; }
    else if (t.startsWith('#endif')) stack.pop();
    else if (on()) out.push(line);
  }
  return out.join('\n');
}

test('the glow survives the defines three compiles with: the fragment shader gets USE_COLOR, never USE_INSTANCING_COLOR (TOR-T12 chat 19)', () => {
  // three's WebGLProgram.js: an instance colour defines USE_INSTANCING_COLOR (and USE_COLOR) in the vertex prefix, and
  // only USE_COLOR in the fragment prefix. A mesh with no instance colour gets neither.
  const vertex = new Set(['USE_INSTANCING', 'USE_INSTANCING_COLOR', 'USE_COLOR']);
  const fragment = new Set(['USE_COLOR']);
  for (const look of [LOOKS.L2r, LOOKS.L2]) {
    const lib = look.ramp ? THREE.ShaderLib.toon : THREE.ShaderLib.lambert;
    const shader = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
    lookMaterial(look, new THREE.MeshStandardMaterial()).onBeforeCompile(shader as never, undefined as never);
    const vs = active(shader.vertexShader, vertex);
    const fs = active(shader.fragmentShader, fragment);
    assert.ok(vs.includes('varying vec3 vInstGlow;') && vs.includes('vInstGlow = max( instanceColor.rgb - 1.0'), `${look.id}: vertex`);
    assert.ok(fs.includes('varying vec3 vInstGlow;'), `${look.id}: the fragment shader does not declare the glow`);
    assert.ok(fs.includes('totalEmissiveRadiance += vInstGlow;'), `${look.id}: the fragment shader never adds the glow`);
    // A part with no instance colour (the backdrop, the dressing's static meshes) still writes what the fragment reads.
    const plainVs = active(shader.vertexShader, new Set());
    assert.ok(plainVs.includes('varying vec3 vInstGlow;') && plainVs.includes('vInstGlow = vec3( 0.0 );'), `${look.id}: plain vertex`);
  }
});

test('faces=front leaves the back faces of opaque materials undrawn; glass and alpha-tested leaves keep both (TOR-T32-Q2)', () => {
  const two = () => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  assert.equal(faced(two(), true).side, THREE.FrontSide);
  assert.equal(faced(two(), false).side, THREE.DoubleSide);
  assert.equal(faced(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true }), true).side, THREE.DoubleSide);
  assert.equal(faced(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, alphaTest: 0.5 }), true).side, THREE.DoubleSide);
});

test('the back faces are off unless the link says faces=both (TOR-T32-Q12)', () => {
  assert.equal(readFaces(null), true);
  assert.equal(readFaces('front'), true);
  assert.equal(readFaces('both'), false);
});
