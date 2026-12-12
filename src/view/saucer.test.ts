// The saucer from its numbers (saucer.ts, TOR-T03-Q8): its size, its draws and its poses. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { SAUCER, SAUCER_LOOKS, Saucer, saucerShapes } from './saucer.ts';

test("the rim's radius is 1, the dome is 60% of it, and the whole takes few triangles", () => {
  const { lit, glow } = saucerShapes(SAUCER);
  const wide = (g: THREE.BufferGeometry): number => { g.computeBoundingBox(); return g.boundingBox!.max.x; };
  assert.ok(Math.abs(wide(lit) - 1) < 0.01, String(wide(lit)));
  const dome = new Saucer().group.children.find((o): o is THREE.Mesh => o instanceof THREE.Mesh)!;
  assert.ok(Math.abs(wide(dome.geometry) - 0.6) < 0.01, String(wide(dome.geometry)));
  const triangles = (lit.getAttribute('position').count + glow.getAttribute('position').count) / 3;
  assert.ok(triangles > 300 && triangles < 2500, String(triangles));
});

test('four things are drawn, the cat before the glass over it, neither hiding by depth', () => {
  const drawn: (THREE.Mesh | THREE.Sprite)[] = [];
  const s = new Saucer();
  s.setPoses(new THREE.Texture());
  s.group.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) drawn.push(o); });
  assert.equal(drawn.length, 4);
  const clear = drawn.filter((o) => (o.material as THREE.Material).transparent).sort((a, b) => a.renderOrder - b.renderOrder);
  assert.deepEqual(clear.map((o) => o instanceof THREE.Sprite), [true, false]);
  assert.ok(0 < clear[0].renderOrder && clear[0].renderOrder < clear[1].renderOrder);
  for (const o of clear) assert.equal((o.material as THREE.Material).depthWrite, false);
});

test('each mood shows its own cell of the picture, a shut-eyed calm or sulking cat the last of its row (art/hero/pack.py)', () => {
  const s = new Saucer();
  const tex = new THREE.Texture();
  s.setPoses(tex);
  // A texture counts from its bottom left.
  const cells = { idle: [0, 0.5], cheer: [1 / 3, 0.5], alarm: [0, 0], sulk: [1 / 3, 0] } as const;
  for (const mood of ['cheer', 'alarm', 'sulk', 'idle'] as const) { s.frame(0.016, mood); assert.deepEqual([tex.offset.x, tex.offset.y], cells[mood], mood); }
  const shut = { idle: [2 / 3, 0.5], cheer: cells.cheer, alarm: cells.alarm, sulk: [2 / 3, 0] } as const;
  for (const mood of ['idle', 'cheer', 'alarm', 'sulk'] as const) { s.frame(0.016, mood, 0); assert.deepEqual([tex.offset.x, tex.offset.y], shut[mood], `${mood}, shut`); }
  s.frame(0.016, 'sulk', 1);
  assert.deepEqual([tex.offset.x, tex.offset.y], cells.sulk, 'open again');
});

test("a still picture's cat (rest) is at its own size and place, not squashed as at a pose's first frame (saucerPicture.ts)", () => {
  for (const look of Object.values(SAUCER_LOOKS)) {
    const s = new Saucer(look);
    const cat = (s as unknown as { cat: THREE.Sprite }).cat;
    s.frame(0.3, 'cheer');
    s.flinch();
    s.rest();
    assert.ok(Math.abs(cat.scale.x / cat.scale.y - 1) < 1e-3, `${look.dome}: ${cat.scale.x} by ${cat.scale.y}`);
    assert.ok(Math.abs(cat.scale.x - look.dome * 1.5) < 1e-3, String(cat.scale.x));
    assert.ok(Math.abs(cat.position.x) < 1e-9, String(cat.position.x));
    assert.ok(Math.abs(cat.position.y - look.dome * 0.36) < 1e-6, String(cat.position.y));
  }
});
