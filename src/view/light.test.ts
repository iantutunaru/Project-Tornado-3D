// The light table's link reading and the soft ramp (light.ts, TOR-T12's sheet 2).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { DEFAULT_LOOK, DEFAULT_PALETTE, LOOKS, lookMaterial, rampValue, readLook, withDetail } from './light.ts';

test('readLook takes each look and palette by name and falls back to the defaults', () => {
  for (const id of Object.keys(LOOKS)) assert.equal(readLook(new URLSearchParams(`look=${id}`)).look.id, id);
  const b = readLook(new URLSearchParams('look=L4&palette=B'));
  assert.equal(b.look.id, 'L4');
  assert.equal(b.palette, 'B');
  const junk = readLook(new URLSearchParams('look=L9&palette=Z'));
  assert.equal(junk.look.id, DEFAULT_LOOK);
  assert.equal(junk.palette, DEFAULT_PALETTE);
  assert.equal(readLook(new URLSearchParams('')).look.id, DEFAULT_LOOK);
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

test("look C hooks its texture into three's own Lambert and toon shaders, read from the second UV layer", () => {
  for (const lib of [THREE.ShaderLib.lambert, THREE.ShaderLib.toon]) {
    const m = new THREE.MeshLambertMaterial();
    withDetail(m, new THREE.Texture());
    const sh = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
    m.onBeforeCompile(sh as unknown as THREE.WebGLProgramParametersWithUniforms, null as unknown as THREE.WebGLRenderer);
    assert.ok(sh.vertexShader.includes('vDetailUv = uv1;'));
    // The multiply comes after the map, so it works on the atlas colour.
    const f = sh.fragmentShader;
    assert.ok(f.indexOf('#include <map_fragment>') < f.indexOf('diffuseColor.rgb *= texture2D(detailMap, vDetailUv).rgb * 2.0;'));
    assert.ok('detailMap' in sh.uniforms);
  }
});

test("a building's wall and roof parts take the palette's atlas, and look C's texture only for their own role", () => {
  const atlas = new THREE.Texture();
  const maps = new Map([['farm:PolygonFarm_01_A', atlas]]);
  const wallTex = new THREE.Texture();
  for (const name of ['farm:PolygonFarm_01_A', 'farm:PolygonFarm_01_A#wall', 'farm:PolygonFarm_01_A#roof']) {
    const src = new THREE.MeshStandardMaterial({ name });
    const m = lookMaterial(LOOKS.L2, src, maps, { wall: wallTex }) as THREE.MeshLambertMaterial;
    assert.equal(m.map, atlas, name);
    assert.equal(m.name, name);
    // Only the wall part was given a texture to hook in; the others keep three's own shader.
    assert.equal(m.customProgramCacheKey() === 'detail', name.endsWith('#wall'), name);
  }
});
