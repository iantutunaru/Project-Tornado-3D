// Our own trees (crowns.ts, scenery.ts; TOR-T21-Q11): the clump keeps its size and is cheap; past the wall the trees
// reach as far as the camera sees and no further, as dark as the land there. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout } from '../sim/place.ts';
import { CROWN_PAST, CROWN_SIZE, crownParts } from './crowns.ts';
import { PAST_LIGHT, ROAD_PAST } from './ground.ts';
import { offFarm, planScenery, seenPast, WALL_OFF, type Prop } from './scenery.ts';
import { WALL } from './wall.ts';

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
    const trees = planScenery(row.seed, row.half, L, [], 5.4).backdrop.filter((p) => p.model !== WALL);
    assert.ok(trees.length > 0 && trees.every((t) => t.model === CROWN_PAST));
    assert.ok(reach(trees, row.half) > 125 && reach(trees, row.half) < ROAD_PAST, `level ${row.id}: ${reach(trees, row.half).toFixed(0)} m`);
    for (const t of trees) assert.ok(offFarm(t.x, t.z, CROWN_SIZE.r * t.scale, CROWN_SIZE.h * t.scale, row.half + WALL_OFF), `level ${row.id}`);
    // The case it must find: phone round 1's band, which ended in the middle of the picture.
    assert.ok(reach(trees.filter((t) => Math.max(Math.abs(t.x), Math.abs(t.z)) - row.half <= 34), row.half) < 125);
  }
});

test('the crowns past the wall are drawn darker than those inside, by the land\'s share', () => {
  const light = (tint?: number) => {
    const c = crownParts((m) => m, tint)[0].geometry.getAttribute('color');
    return Array.from({ length: c.count }, (_, k) => c.getY(k)).reduce((a, b) => a + b, 0);
  };
  assert.ok(PAST_LIGHT < 1);
  assert.ok(Math.abs(light(PAST_LIGHT) / light() - PAST_LIGHT) < 1e-5);
});
