import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LOOKS, lookMaterial } from './light.ts';
import { isTree, SEE, SEE_UNDER, seeThrough, unseen } from './seeThrough.ts';
import { CROWN_PAST } from './crowns.ts';
import { PASSES } from './woods.ts';
import { HEDGE } from './hedges.ts';

test('every tree of the woods is seen through, a tree past the wall, a hedge and a house are not', () => {
  for (const p of PASSES) assert.equal(isTree(p.model), p.model !== HEDGE, p.model);
  for (const m of [CROWN_PAST, HEDGE, 'SM_Bld_Farmhouse_01']) assert.ok(!isTree(m), m);
});

test('the hole is patched into three\'s own Lambert and toon shaders, beside the cues\' glow; a shader without its place fails', () => {
  for (const look of [LOOKS.L1s, LOOKS.L2r]) {
    const lib = look.ramp ? THREE.ShaderLib.toon : THREE.ShaderLib.lambert;
    const sh = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, uniforms: {} as Record<string, unknown> };
    const m = seeThrough(lookMaterial(look, new THREE.MeshStandardMaterial()));
    m.onBeforeCompile(sh as never, undefined as never);
    assert.ok(sh.vertexShader.includes('vSeeAt = ( modelMatrix') && sh.fragmentShader.includes('< seeCut ) discard;'), look.id);
    assert.ok(sh.fragmentShader.includes('totalEmissiveRadiance += vInstGlow;'), `${look.id}: the glow stays`);
    assert.equal(sh.uniforms.gSee, SEE);
    const bare = { vertexShader: 'void main() {}', fragmentShader: 'void main() {}', uniforms: {} };
    assert.throws(() => m.onBeforeCompile(bare as never, undefined as never), /has no/);
  }
});

test('a kind is seen through only while the saucer flies under its height, so the one that lifts it sees it whole (TOR-T22-Q14)', () => {
  const cut = (m: THREE.Material): string => {
    const sh = { vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader, uniforms: {} };
    m.onBeforeCompile(sh as never, undefined as never);
    return sh.fragmentShader;
  };
  const base = lookMaterial(LOOKS.L1s, new THREE.MeshStandardMaterial());
  assert.match(cut(seeThrough(base, SEE_UNDER.windmill)), /if \( gSee\.w < 5\.50 && vSeeAt\.z/);
  assert.doesNotMatch(cut(seeThrough(base)), /gSee\.w < /, 'a tree: at every size');
  assert.notEqual(seeThrough(base, 5.5).customProgramCacheKey(), seeThrough(base).customProgramCacheKey(), 'a program of its own');
});

test("a kind's picture is drawn with no saucer near, which is back where it was after it, a failed one too (TOR-T22-Q14)", () => {
  // The level opens with the saucer at (0, 0), where the picture's model stands: its legs were cut out of the goal's picture.
  SEE.value.set(1, 2, 3, 3.2);
  const [edge, height] = unseen(() => [SEE.value.y - SEE.value.z, SEE.value.w]);
  assert.ok(edge > 1e5, 'the shader thins only what stands nearer than this');
  assert.ok(height > SEE_UNDER.windmill, 'and a kind only under this height');
  assert.deepEqual(SEE.value.toArray(), [1, 2, 3, 3.2]);
  assert.throws(() => unseen(() => { throw new Error('no picture'); }), /no picture/);
  assert.deepEqual(SEE.value.toArray(), [1, 2, 3, 3.2]);
});
