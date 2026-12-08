// The screen's ground shape (TOR-T10-Q2) against the camera's own projection, measured on the page with the test
// hook's ground() at 390 by 616 (the column 346.5 by 616, 9:16), step 1 (TOR-T10 run log): 14.61 m down, 9 m to each
// side at the saucer, 6.97 m at the bottom; up the screen to the goal bar's lower edge (50 px, TOR-T10-Q10) 20.91 m,
// 11.91 m to each side there (chat 4; the screen's top edge is 26.5 m up). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { CAMERA, inSight, screenDir, SEAT_ASPECT, sightBox, sightReach } from './sight.ts';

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

test('the arrow points at the screen position: screenDir against a camera placed as the view places it (TOR-T10-Q22)', () => {
  // The camera of src/view/scene.ts at step 1 on a 9:16 screen: framed on the 9 m view across the narrow side, tilted
  // by the pitch, looking at the saucer at the origin.
  const view = 9;
  const camera = new THREE.PerspectiveCamera(CAMERA.fov, SEAT_ASPECT, 0.5, 600);
  const vHalf = THREE.MathUtils.degToRad(CAMERA.fov / 2);
  const dist = view / Math.min(Math.tan(vHalf), Math.tan(vHalf) * SEAT_ASPECT);
  const pitch = THREE.MathUtils.degToRad(CAMERA.pitch);
  camera.position.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const deg = (x: number, y: number) => (Math.atan2(y, x) * 180) / Math.PI;
  // In front of the camera: off the screen to every side and corner, where the ground angle was up to 5 degrees off.
  for (const [dx, dz] of [[10, 10], [-7, 12], [12, -20], [-25, -25], [3, 30], [40, 5]]) {
    const p = new THREE.Vector3(dx, 0, dz).project(camera);
    // Page pixels from the screen's centre, x right and y down, on a screen 9 wide by 16 high.
    const want = deg(p.x * SEAT_ASPECT, -p.y);
    const d = screenDir(dx, dz);
    assert.ok(Math.abs(deg(d.x, d.y) - want) < 0.01, `(${dx}, ${dz}): screenDir ${deg(d.x, d.y).toFixed(2)} deg, camera ${want.toFixed(2)}`);
  }
  // Nearing the camera's plane from the front (dist over the pitch's cosine down the screen, beyond which screenDir is
  // the limit from this side): the point is far off the screen and the direction still the camera's.
  const dzPlane = (0.99 * dist) / Math.cos(pitch);
  const p = new THREE.Vector3(-10, 0, dzPlane).project(camera);
  const d = screenDir(-10, dzPlane);
  assert.ok(Math.abs(deg(d.x, d.y) - deg(p.x * SEAT_ASPECT, -p.y)) < 0.01, 'near the plane');
});
