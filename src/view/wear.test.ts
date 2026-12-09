// The ground's wear (wear.ts, TOR-T12-Q33): the skirt follows a building's walls as they are turned, the worn path runs
// from the building to its plot's door, and nothing is worn elsewhere. Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Lane, PatchRect } from '../sim/place.ts';
import { doors, PATH_LEVEL, SKIRT, wearMask, type Walls } from './wear.ts';

const HALF = 20;
const SIZE = 280; // 7 px a metre, as the game's masks
const at = (mask: Uint8Array, x: number, z: number) => mask[Math.round(((z + HALF) * SIZE) / (2 * HALF) - 0.5) * SIZE
  + Math.round(((x + HALF) * SIZE) / (2 * HALF) - 0.5)];

// A barn 4 m long (its own x) and 2 m deep, turned a quarter (three's turn about y: its long side then runs along z),
// in a yard whose branch ends 6 m in front of it, inside the yard.
const yard: PatchRect = { type: 'yard', x0: -8, z0: -8, x1: 8, z1: 8 };
const lane: Lane = { x0: 0, z0: 6, x1: 0, z1: 19, cls: 'branch' };
const barn: Walls = { x: 0, z: 0, hx: 2, hz: 1, yaw: Math.PI / 2 };
const L = { patches: [yard], lanes: [lane] };

test('the skirt follows the walls as turned: full along the long side, none past the short side\'s reach', () => {
  const m = wearMask([barn], L, HALF, SIZE);
  // Turned a quarter, the 2 m half length lies along z: 2.2 m out along z is well inside the walls plus SKIRT (unturned,
  // the skirt would end at 1 + SKIRT = 1.9 m there).
  assert.ok(at(m, 0, -2.2) > 200, `along the long side, 2.2 m out: ${at(m, 0, -2.2)}`);
  // Along x the walls reach 1 m, the skirt to 1 + SKIRT: 2.6 m out stands clear of it, and of the path (on x = 0).
  assert.ok(at(m, 1 + SKIRT + 0.7, -1) < 40, `across, ${1 + SKIRT + 0.7} m out: ${at(m, 1 + SKIRT + 0.7, -1)}`);
});

test('a worn path from the building to its door, and nothing worn away from both', () => {
  assert.deepEqual(doors([barn], L), [{ x: 0, z: 6 }]);
  const m = wearMask([barn], L, HALF, SIZE);
  assert.ok(at(m, 0, 4.5) > PATH_LEVEL * 0.6, `on the path: ${at(m, 0, 4.5)}`);
  assert.ok(at(m, 2.5, 4.5) < 10, `2.5 m off the path: ${at(m, 2.5, 4.5)}`);
  assert.ok(at(m, -6, -6) === 0, 'the yard\'s far corner is not worn');
  // No door outside the building's plot: the lane's other end lies past the yard.
  assert.deepEqual(doors([{ ...barn, x: 30, z: 30 }], L), [null]);
});
