// What the screen shows of the ground (TOR-T10-Q2): the camera looks down at the saucer at a fixed pitch and frames
// the step's view radius across the screen's narrow side (src/view/scene.ts), so on a portrait phone it shows the
// view radius to each side at the saucer, much further up the screen (world minus z) and less down. This is the
// test bot's seat, the arrow's "in view" and the tests' "in sight": pure maths, no Three.js, the same numbers the
// view's camera uses (it imports CAMERA from here). Measured on the page against the camera's own projection
// (TOR-T10 run log). The view radius a reader passes is the sim's eased one (`Sim.view`, TOR-T10-Q21).
import { TICKS_PER_SECOND } from './tuning.ts';

/** How fast the view radius eases to a new step's, per second: each tick closes this share over 60 of the gap, so
 * 63% of it in 0.4 s and 92% in 1 s (the camera's rate before TOR-T10-Q21, src/view/scene.ts). */
export const VIEW_EASE = 2.5;

/** Under this gap, metres, the view radius takes the step's own value, so the readers' cached shapes stop changing. */
const VIEW_SNAP = 0.001;

/** One tick of the view radius's ease toward `want` (the sim's, on sim ticks, so it stays the same on every run). */
export function easeView(view: number, want: number): number {
  const next = view + (want - view) * Math.min(1, VIEW_EASE / TICKS_PER_SECOND);
  return Math.abs(want - next) < VIEW_SNAP ? want : next;
}

/** The camera's vertical field of view and its pitch below the horizon, degrees (rules.md section 1). */
export const CAMERA = { fov: 50, pitch: 58 } as const;

/** The seat's screen shape, width over height: the page's column is at most 9:16 (`#app` in src/ui/style.css), and
 * the iPhone 13 reported Safari viewports of 390 by 616, 645 and 699 in its rounds, so its screen is 9:16 or
 * narrower; a narrower screen shows more up the screen, so what is in sight at 9:16 is in sight on each (TOR-T10-Q2). */
export const SEAT_ASPECT = 9 / 16;

/** The share of the screen's height the goal bar covers at the top (`.hud-top`, 50 px of the 616 px column), which
 * counts as out of view (TOR-T10-Q10): the chip in its middle hides what is under it. A taller screen gives the bar a
 * smaller share, so 616 px is the strictest of the iPhone's views. */
export const HUD_TOP = 50 / 616;

const rad = (d: number) => (d * Math.PI) / 180;

interface Frame { tanV: number; tanUp: number; tanH: number; dist: number; sin: number; cos: number }

function frame(view: number, aspect: number): Frame {
  const tanV = Math.tan(rad(CAMERA.fov / 2));
  const tanH = tanV * aspect;
  // Framed across the narrow side: the smaller half angle holds the view radius at the saucer.
  const dist = view / Math.min(tanV, tanH);
  const p = rad(CAMERA.pitch);
  // Up the screen the view ends at the bar's lower edge: the screen's top edge moved down by the bar's share.
  return { tanV, tanUp: tanV * (1 - 2 * HUD_TOP), tanH, dist, sin: Math.sin(p), cos: Math.cos(p) };
}

function within(f: Frame, dx: number, dz: number): boolean {
  // Camera space: depth along the view, y up the screen, x across (the camera never turns).
  const depth = f.dist - dz * f.cos;
  if (depth <= 0) return false;
  const y = -dz * f.sin;
  return Math.abs(dx) <= f.tanH * depth && (y >= 0 ? y <= f.tanUp * depth : -y <= f.tanV * depth);
}

/** Whether a ground point (dx, dz) metres from the saucer is on the screen at a step's view radius. */
export function inSight(dx: number, dz: number, view: number, aspect: number = SEAT_ASPECT): boolean {
  return within(frame(view, aspect), dx, dz);
}

/** The screen's shape at one view radius and aspect, worked out once: for readers that ask many times a think (the
 * test bot, the arrow). The same test as `inSight`. */
export class Sight {
  readonly view: number;
  readonly aspect: number;
  /** The farthest ground point on the screen, metres: the radius a search must cover. */
  readonly reach: number;
  private readonly f: Frame;
  constructor(view: number, aspect: number = SEAT_ASPECT) {
    this.view = view;
    this.aspect = aspect;
    this.f = frame(view, aspect);
    this.reach = sightReach(view, aspect);
  }
  has(dx: number, dz: number): boolean {
    return within(this.f, dx, dz);
  }
}

/** The direction on the screen, right and down, of a ground point (dx, dz) metres from the saucer (TOR-T10-Q22): the
 * camera looks at the saucer, which is the screen's centre, never turns and is tilted by the pitch, so a ground point
 * lands at (dx, dz times the pitch's sine) over its depth times the same focal length on both axes. In front of the
 * camera the depth only scales the vector; behind its plane (far down the screen) this is the limit as the point
 * nears the plane, so the one formula serves both. The edge arrow points along it. Not unit length. */
export function screenDir(dx: number, dz: number): { x: number; y: number } {
  return { x: dx, y: dz * Math.sin(rad(CAMERA.pitch)) };
}

/** The ground the screen shows, metres from the saucer: up the screen (to the goal bar's lower edge) and down it, and
 * to each side at the saucer, at the bar's edge and at the bottom edge. */
export function sightBox(view: number, aspect: number = SEAT_ASPECT) {
  const f = frame(view, aspect);
  const up = (f.tanUp * f.dist) / (f.sin - f.tanUp * f.cos);
  const down = (f.tanV * f.dist) / (f.sin + f.tanV * f.cos);
  return {
    up, down, side: f.tanH * f.dist,
    sideTop: f.tanH * (f.dist + up * f.cos), sideBottom: f.tanH * (f.dist - down * f.cos),
  };
}

/** The farthest ground point on the screen, metres from the saucer: the radius a search must cover. */
export function sightReach(view: number, aspect: number = SEAT_ASPECT): number {
  const b = sightBox(view, aspect);
  return Math.max(Math.hypot(b.up, b.sideTop), Math.hypot(b.down, b.sideBottom));
}
