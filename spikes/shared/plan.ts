// TOR-T01: the scene description both spike pages share, with no library in it (TOR-T01-Q3).
// Coordinates are glTF's: Y up, the ground on X and Z, metres. The patch spans -40..40 on X and Z
// (tools/farm_patch.py). A run is RUN_S seconds of scripted time; every run is the same.

export const RUN_S = 30;
export const WARMUP_S = 2;
export const LIFT_MAX = 40; // "a few dozen props" lifted per run
export const LIFT_RADIUS = 3.5; // a prop this close to the tornado's path is swallowed
export const LIFT_S = 2.4; // seconds from the first pull to gone

export interface Vec3 { x: number; y: number; z: number }

/** The tornado's ground point at run time t (s): a closed loop over the patch, about 4 m/s. */
export function tornadoAt(t: number): Vec3 {
  const a = (2 * Math.PI * t) / RUN_S;
  return { x: 27 * Math.sin(a), y: 0, z: 22 * Math.sin(2 * a) + 4 * Math.cos(a) };
}

/** The camera at run time t: three-quarter top-down behind the tornado, for a portrait screen. */
export function cameraAt(t: number): { pos: Vec3; target: Vec3 } {
  const p = tornadoAt(t);
  return { pos: { x: p.x, y: p.y + 30, z: p.z + 22 }, target: { x: p.x, y: p.y, z: p.z - 5 } };
}

export const CAMERA_FOV_DEG = 50; // vertical field of view

export interface PropInfo { name: string; x: number; y: number; z: number; radius: number }

export interface Lift { index: number; at: number } // `at`: run time when the prop is gone

/** Which props the tornado swallows and when: the props nearest its path, at most LIFT_MAX, by time. */
export function planLifts(props: PropInfo[]): Lift[] {
  const steps = 600;
  const path: Vec3[] = [];
  for (let i = 0; i < steps; i++) path.push(tornadoAt((RUN_S * i) / steps));
  const lifts: Lift[] = [];
  props.forEach((p, index) => {
    if (p.radius > 3) return; // big trees stay; small things (fence segments too) go
    let best = Infinity;
    let at = 0;
    path.forEach((q, i) => {
      const d = Math.hypot(p.x - q.x, p.z - q.z);
      if (d < best) { best = d; at = (RUN_S * i) / steps; }
    });
    if (best < LIFT_RADIUS && at > LIFT_S && at < RUN_S - 0.5) lifts.push({ index, at });
  });
  lifts.sort((a, b) => a.at - b.at);
  return lifts.slice(0, LIFT_MAX);
}

/** Where a lifted prop is at run time t, relative to its start: null before the pull, 'gone' after. */
export function liftPose(lift: Lift, start: Vec3, t: number):
  null | 'gone' | { pos: Vec3; spin: number; scale: number } {
  const t0 = lift.at - LIFT_S;
  if (t < t0) return null;
  if (t >= lift.at) return 'gone';
  const k = (t - t0) / LIFT_S; // 0..1
  const c = tornadoAt(t);
  const r = (1 - k) * Math.max(1.5, Math.hypot(start.x - c.x, start.z - c.z));
  const ang = k * 9 + Math.atan2(start.z - c.z, start.x - c.x);
  return {
    pos: { x: c.x + r * Math.cos(ang), y: k * 9, z: c.z + r * Math.sin(ang) },
    spin: k * 14,
    scale: 1 - k * k,
  };
}

/** The tornado stand-in's look: a cone drawn by code, open at the top. */
export const CONE = { height: 7, topRadius: 3, bottomRadius: 0.4, spin: 5, color: [0.78, 0.8, 0.86], alpha: 0.55 };
