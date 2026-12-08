// The screen's ground shape (TOR-T10-Q2) against the camera's own projection, measured on the page with the test
// hook's ground() at 390 by 616 (the column 346.5 by 616, 9:16), step 1 (TOR-T10 run log): 14.61 m down, 9 m to each
// side at the saucer, 6.97 m at the bottom; up the screen to the goal bar's lower edge (50 px, TOR-T10-Q10) 20.91 m,
// 11.91 m to each side there (chat 4; the screen's top edge is 26.5 m up). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { inSight, SEAT_ASPECT, sightBox, sightReach } from './sight.ts';

const near = (got: number, want: number, what: string) =>
  assert.ok(Math.abs(got - want) < 0.05, `${what}: got ${got.toFixed(3)}, measured ${want}`);

test('the seat shows what the page showed at 9:16, step 1', () => {
  const b = sightBox(9, SEAT_ASPECT);
  near(b.up, 20.91, 'up the screen to the goal bar');
  near(b.down, 14.61, 'down the screen');
  near(b.side, 9, 'to the side at the saucer');
  near(b.sideTop, 11.91, 'to the side at the goal bar');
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
