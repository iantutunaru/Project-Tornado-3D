// Our own trees and the sparser woods (crowns.ts, scenery.ts, woods.ts; TOR-T21-Q11): the clump keeps its size and is
// cheap; past the wall the trees reach as far as the camera sees and no further. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout } from '../sim/place.ts';
import { radiusOf, TUNING } from '../sim/tuning.ts';
import { CROWN, CROWN_PAST, CROWN_SIZE, crownParts } from './crowns.ts';
import { ROAD_PAST } from './ground.ts';
import { readLook } from './light.ts';
import { CROWN_TREES, FARM_TREES, offFarm, planScenery, seenPast, TREE_TO, WALL_OFF, type Prop } from './scenery.ts';
import { WALL } from './wall.ts';
import { LIGHT_PASSES, OPEN_PASSES, PASSES, planWoods } from './woods.ts';

test('the clump: inside its radius, up to its height, a third of the pack\'s 452 triangles', () => {
  const [{ geometry }] = crownParts((m) => m);
  const at = geometry.getAttribute('position');
  let [r, h] = [0, 0];
  for (let k = 0; k < at.count; k++) { r = Math.max(r, Math.hypot(at.getX(k), at.getZ(k))); h = Math.max(h, at.getY(k)); }
  assert.ok(r > CROWN_SIZE.r * 0.85 && r <= CROWN_SIZE.r * 1.02, `radius ${r}`);
  assert.ok(h > CROWN_SIZE.h * 0.9 && h <= CROWN_SIZE.h * 1.08, `height ${h}`);
  assert.ok(at.count / 3 <= 150, `${at.count / 3} triangles`);
});

test('past the wall: seen up to 137 m up the screen, less to the sides and down', () => {
  assert.ok(seenPast(0, -70 - 130, 70, 0, 0) && !seenPast(0, -70 - 140, 70, 0, 0));
  assert.ok(seenPast(70 + 50, -140, 70, 0, 0) && !seenPast(70 + 60, -140, 70, 0, 0));
  assert.ok(seenPast(0, 70 + 70, 70, 0, 0) && !seenPast(0, 70 + 80, 70, 0, 0));
});

/** How far up the screen (toward -z) past the world's edge the farthest tree stands, metres. */
const reach = (trees: readonly Prop[], half: number) => Math.max(...trees.map((t) => -t.z - half));

test('on the Farm levels the crowns reach the top of the picture and keep off the farm', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const plan = (set: typeof FARM_TREES) => planScenery(row.seed, row.half, L, [], 5.4, set).backdrop.filter((p) => p.model !== WALL);
    const trees = plan(CROWN_TREES);
    assert.ok(trees.length > 0 && trees.every((t) => t.model === CROWN_PAST));
    assert.ok(reach(trees, row.half) > 125 && reach(trees, row.half) < ROAD_PAST, `level ${row.id}: ${reach(trees, row.half).toFixed(0)} m`);
    for (const t of trees) assert.ok(offFarm(t.x, t.z, CROWN_SIZE.r * t.scale, CROWN_SIZE.h * t.scale, row.half + WALL_OFF), `level ${row.id}`);
    // The case it must find: phone round 1's band, which ended in the middle of the picture.
    assert.ok(reach(plan(FARM_TREES), row.half) <= TREE_TO);
  }
});

test('the sparser woods hold fewer trees the sparser they are, and keep their shrubs', () => {
  const row = LEVELS[5];
  const L = levelLayout(row);
  const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: radiusOf(TUNING, o.kind) }));
  const count = (passes: typeof PASSES) => {
    const woods = planWoods(row.seed, row.half, L, things, passes);
    return { trees: woods.filter((p) => /Tree/.test(p.model)).length, shrubs: woods.filter((p) => p.model === 'hedge').length };
  };
  const [full, light, open] = [PASSES, LIGHT_PASSES, OPEN_PASSES].map(count);
  assert.ok(full.trees > light.trees && light.trees > open.trees && open.trees > 50, JSON.stringify([full, light, open]));
  assert.ok(light.shrubs > 60 && open.shrubs > 60, JSON.stringify([light, open]));
  assert.ok(LIGHT_PASSES.some((p) => p.model === CROWN));
});

test('the sheet\'s switches go through the link, and anything else leaves the look', () => {
  const l = readLook(new URLSearchParams('woods=2&past=0.6&cast=3'));
  assert.deepEqual([l.woods, l.past, l.cast], [2, 0.6, 3]);
  assert.equal(readLook(new URLSearchParams('woods=7&past=0&cast=x')), readLook(new URLSearchParams('')));
});
