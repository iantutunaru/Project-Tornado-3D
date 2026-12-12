// The hats' places (hats.ts): each hat, drawn at its picture's own shape, stays inside the cat's 1024 square, so on the dome's
// pose picture (128 px cells, the cat's square at an eighth, scene.ts dressPoses) no hat is cut at its cell's edge or reaches
// into the cell above. Run: npm test.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { HATS, hatBox } from './hats.ts';

/** A WebP's width and height from its VP8X header (the hats are written so: art/generated/tor_t27/finals.py). */
function webpSize(path: URL): [number, number] {
  const b = readFileSync(path);
  assert.equal(b.toString('ascii', 12, 16), 'VP8X', `${path}: not an extended WebP`);
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

test('every hat stays inside the cat\'s square', () => {
  for (const hat of Object.values(HATS)) {
    const [w, h] = webpSize(new URL(`./pilot/hat_${hat.id}.webp`, import.meta.url));
    const box = hatBox(hat, w / h);
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= 1024 && box.y + box.h <= 1024,
      `${hat.id}: ${JSON.stringify(box)} leaves the 1024 square`);
  }
});
