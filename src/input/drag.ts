// Relative drag (rules.md section 2): touch anywhere and drag; the direction runs from the first touch point, like a
// floating stick. Fixed speed; release stops. A mouse held and dragged does the same. The screen's right is the
// world's +x and the screen's up the world's -z (the camera looks along -z, src/view/scene.ts).

/** Pixels the finger must move from the first touch before it steers (a tap alone does not move the saucer). */
const DEAD_ZONE = 8;

/** The leash, CSS pixels (TOR-T23-Q2): the point the direction runs from follows the finger, never further behind it than this, so a turn
 * back needs a slide of about this length, not all the way back over the first touch. */
export const LEASH = 60;
/** The leash in use: Infinity is the game before it (the point stays where the finger landed). The round's buttons set it. */
export const drag = { leash: Infinity };

/** Where the point (ax, ay) goes for a finger at (x, y) on a leash of `leash` pixels. */
export function follow(ax: number, ay: number, x: number, y: number, leash: number): [number, number] {
  const d = Math.hypot(x - ax, y - ay);
  if (d <= leash) return [ax, ay];
  const k = 1 - leash / d;
  return [ax + (x - ax) * k, ay + (y - ay) * k];
}

export interface DragHandlers {
  /** A direction on the ground, or (0, 0) on release. */
  onMove(dx: number, dz: number): void;
  /** The first steer of a gesture (the title over level 1 clears on it, TOR-T04-Q5). */
  onFirstSteer?(): void;
}

export function attachDrag(el: HTMLElement, h: DragHandlers): () => void {
  let id: number | null = null;
  let sx = 0;
  let sy = 0;
  let steering = false;
  const down = (e: PointerEvent) => {
    if (id !== null) return;
    id = e.pointerId;
    sx = e.clientX;
    sy = e.clientY;
    steering = false;
    el.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    [sx, sy] = follow(sx, sy, e.clientX, e.clientY, drag.leash);
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.hypot(dx, dy) < DEAD_ZONE) return;
    if (!steering) { steering = true; h.onFirstSteer?.(); }
    h.onMove(dx, dy);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = null;
    // A tap that never steered changes nothing (the phone round's taps that keep the screen awake during a test
    // bot's run must not stop the bot); a steer's release stops the saucer.
    if (steering) h.onMove(0, 0);
    steering = false;
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
}
