// Where the edge arrow's bubble stands (hud.ts): on the ray from the screen's middle along its direction, at the edge of
// the box the HUD leaves free. Pure, so it is tested without a page.
export interface Box { left: number; top: number; right: number; bottom: number }

/** The point on the ray from the middle of `w` x `h` along the unit direction (ux, uy) where it leaves `free`, or sooner
 * where it meets `keep`, a corner that is taken (the open call). */
export function edgePoint(w: number, h: number, ux: number, uy: number, free: Box, keep: Box | null): { x: number; y: number } {
  const cx = w / 2;
  const cy = h / 2;
  const reach = (from: number, to: number, u: number): number => (u === 0 ? Infinity : (to - from) / u);
  let t = Math.min(reach(cx, ux > 0 ? free.right : free.left, ux), reach(cy, uy > 0 ? free.bottom : free.top, uy));
  if (keep) {
    // Into the taken box through its near sides, out of it through its far ones.
    const into = Math.max(reach(cx, ux > 0 ? keep.left : keep.right, ux || -1e-9), reach(cy, uy > 0 ? keep.top : keep.bottom, uy || -1e-9));
    const out = Math.min(reach(cx, ux > 0 ? keep.right : keep.left, ux || -1e-9), reach(cy, uy > 0 ? keep.bottom : keep.top, uy || -1e-9));
    if (into > 0 && into <= out) t = Math.min(t, into);
  }
  return { x: cx + ux * t, y: cy + uy * t };
}
