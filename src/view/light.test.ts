// The light table's link reading and the soft ramp (light.ts, TOR-T12's sheet 2).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { DEFAULT_LOOK, LOOKS, lookMaterial, rampValue, readLook } from './light.ts';

test('readLook takes each look by name and falls back to the default, L2r (TOR-T12-Q24)', () => {
  for (const id of Object.keys(LOOKS)) assert.equal(readLook(new URLSearchParams(`look=${id}`)).id, id);
  assert.equal(readLook(new URLSearchParams('look=L9')).id, DEFAULT_LOOK);
  assert.equal(readLook(new URLSearchParams('')).id, 'L2r');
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
