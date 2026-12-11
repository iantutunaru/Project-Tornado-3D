import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LOOKS, lookMaterial } from './light.ts';
import { isTree, SEE, seeThrough } from './seeThrough.ts';
import { FARM_TREES } from './scenery.ts';
import { PASSES } from './woods.ts';
import { HEDGE } from './hedges.ts';

test('every tree of the woods and the backdrop is seen through, a hedge, a stump and a house are not', () => {
  for (const m of [...FARM_TREES.models.map(([name]) => name), FARM_TREES.beside[0], 'SM_Env_Tree_Apple_01', 'SM_Env_Tree_Pear_01']) assert.ok(isTree(m), m);
  for (const p of PASSES) assert.equal(isTree(p.model), p.model !== HEDGE, p.model);
  for (const m of [HEDGE, 'SM_Generic_TreeStump_01', 'SM_Bld_Farmhouse_01']) assert.ok(!isTree(m), m);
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
