// The light table's link reading and the soft ramp (light.ts, TOR-T12's sheet 2).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_LOOK, DEFAULT_PALETTE, LOOKS, rampValue, readLook } from './light.ts';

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
