// The screen's ground shape (TOR-T10-Q2) against the camera's own projection, measured on the page with the test
// hook's ground() at 390 by 616 (the column 346.5 by 616, 9:16), step 1 (TOR-T10 run log): 26.62 m up, 14.61 m down,
// 9 m to each side at the saucer, 12.7 m at the top edge, 6.97 m at the bottom. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { inSight, SEAT_ASPECT, sightBox, sightReach } from './sight.ts';

const near = (got: number, want: number, what: string) =>
  assert.ok(Math.abs(got - want) < 0.05, `${what}: got ${got.toFixed(3)}, measured ${want}`);

test('the seat shows what the page showed at 9:16, step 1', () => {
  const b = sightBox(9, SEAT_ASPECT);
  near(b.up, 26.62, 'up the screen');
  near(b.down, 14.61, 'down the screen');
  near(b.side, 9, 'to the side at the saucer');
  near(b.sideTop, 12.7, 'to the side at the top edge');
  near(b.sideBottom, 6.97, 'to the side at the bottom edge');
});

test('inSight agrees with the box: just inside each edge is in, just outside is out', () => {
  const b = sightBox(9);
  for (const [dx, dz, want] of [
    [0, -b.up + 0.1, true], [0, -b.up - 0.1, false], [0, b.down - 0.1, true], [0, b.down + 0.1, false],
    [b.side - 0.1, 0, true], [b.side + 0.1, 0, false], [b.sideTop - 0.2, -b.up + 0.1, true], [b.sideTop + 0.2, -b.up + 0.1, false],
  ] as const) assert.equal(inSight(dx, dz, 9), want, `(${dx.toFixed(1)}, ${dz.toFixed(1)})`);
});

test('the shape scales with the view radius, and the reach covers the far corners', () => {
  const a = sightBox(9);
  const c = sightBox(38);
  near(c.up / a.up, 38 / 9, 'up scales');
  assert.ok(sightReach(9) >= Math.hypot(a.up, a.sideTop) - 1e-9);
});
