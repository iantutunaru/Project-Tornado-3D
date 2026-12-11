// The light per level (TOR-T23-Q19): which light each level draws, and that a level's load sets the sun, its direction, the things'
// shadows' slope and the haze again (daylight.ts, light.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { castMaterial, sunSlope } from './cast.ts';
import { Daylight } from './daylight.ts';
import { DEFAULT_LOOK, LEVEL_LIGHT, LOOKS, levelLookId, readLook } from './light.ts';

test('levels 11 to 15 draw the afternoon, 16 to 19 the golden hour, 20 the sunset, the rest the default (TOR-T23-Q19)', () => {
  const want: [number, string][] = [[1, 'L1s'], [5, 'L1s'], [10, 'L1s'], [11, 'G1'], [12, 'G1'], [15, 'G1'], [16, 'G2'], [17, 'G2'],
    [19, 'G2'], [20, 'G3'], [21, DEFAULT_LOOK]];
  for (const [level, id] of want) {
    assert.equal(levelLookId(level), id, `level ${level}`);
    assert.equal(readLook(new URLSearchParams(''), level).id, id, `readLook, level ${level}`);
  }
  // ?look= holds one light on every level; the link's other switches lie on the level's own light.
  assert.equal(readLook(new URLSearchParams('look=L1s'), 17).id, 'L1s');
  assert.equal(readLook(new URLSearchParams('look=G3'), 3).id, 'G3');
  assert.deepEqual(readLook(new URLSearchParams('cast=0'), 17), { ...LOOKS.G2, cast: false });
});

test('the level lights differ from the default only in what a level can set at its load', () => {
  for (const { look } of LEVEL_LIGHT) {
    const { hemi, sun, fog, groundTint, sky, id } = LOOKS[DEFAULT_LOOK];
    assert.deepEqual({ ...LOOKS[look], hemi, sun, fog, groundTint, sky, id }, LOOKS[DEFAULT_LOOK], look);
  }
});

test('a level change sets the sky fill, the sun, the shadows\' slope, the sky and the haze again', () => {
  const scene = new THREE.Scene();
  const day = new Daylight(scene, readLook(new URLSearchParams(''), 12));
  const cast = castMaterial(day.slope);
  day.keepFog();
  const check = (level: number) => {
    const look = LOOKS[levelLookId(level)];
    assert.equal(day.look.id, look.id);
    assert.equal(day.sun.color.getHex(), new THREE.Color(look.sun.color).getHex(), `sun, level ${level}`);
    assert.equal(day.sun.intensity, look.sun.intensity);
    assert.equal(day.hemi.color.getHex(), new THREE.Color(look.hemi.sky).getHex());
    assert.equal(day.hemi.groundColor.getHex(), new THREE.Color(look.hemi.ground).getHex());
    assert.equal(day.hemi.intensity, look.hemi.intensity);
    const dir = new THREE.Vector3(...look.sun.from).normalize();
    assert.ok(day.dir.distanceTo(dir) < 1e-9 && day.sun.position.clone().normalize().distanceTo(dir) < 1e-9, `sun's way, level ${level}`);
    const slope = (cast.uniforms.slope.value as THREE.Vector2);
    assert.ok(slope.distanceTo(sunSlope(look.sun.from)) < 1e-9, `shadows' slope, level ${level}`);
    assert.equal((scene.background as THREE.Color).getHex(), new THREE.Color(look.sky).getHex());
    // The haze at a camera 100 m off: the look's own, or none on screen (past the camera's 600 m).
    day.frame(100);
    assert.equal(scene.fog, day.fog);
    if (look.fog) {
      assert.equal(day.fog!.near, look.fog.near * 100);
      assert.equal(day.fog!.color.getHex(), new THREE.Color(look.fog.color).getHex());
    } else assert.ok(day.fog!.near > 600, `no haze, level ${level}`);
  };
  check(12);
  for (const level of [17, 20, 5, 12, 16]) {
    day.set(readLook(new URLSearchParams(''), level));
    check(level);
  }
  // The levels' lights sit apart where it shows: the sun's colour and slope.
  assert.notEqual(LOOKS.G1.sun.color, LOOKS.G2.sun.color);
  assert.notDeepEqual(sunSlope(LOOKS.G2.sun.from), sunSlope(LOOKS.L1s.sun.from));
});

test('a page with one light keeps no haze unless its look has one', () => {
  const scene = new THREE.Scene();
  const day = new Daylight(scene, LOOKS.L1s);
  day.frame(100);
  assert.equal(scene.fog, null);
  day.set(LOOKS.L2);
  assert.ok(day.fog !== null && scene.fog === day.fog);
});
