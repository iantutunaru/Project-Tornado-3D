// How the view draws the fixed-step sim smoothly (TOR-T07-Q10). The sim runs whole 60 Hz ticks from the time owed,
// and the screen's beat never lines up with them exactly, so a frame now and then runs 0 ticks and the next 2 (the
// round TOR-T07-r1: in stretches of 3 to 10 s). The view therefore draws the saucer and the camera between the last
// two ticks by the share of a tick owed (`between`): one tick behind, and even at any timing.
// 'snap' (a candidate beside it for chat 3's blind round): a frame within SNAP_MS of one 60 Hz refresh counts as
// exactly one refresh, so WebKit's whole-millisecond timestamps (16 or 17 ms apart, research A1) step the drawn
// position by exactly one tick a frame instead of 0.96 or 1.02.

export const VSYNC_MS = 1000 / 60;
export const SNAP_MS = 2;

export function snapFrame(dt: number): number {
  return Math.abs(dt - VSYNC_MS) < SNAP_MS ? VSYNC_MS : dt;
}

/** A value drawn `owed` (0 to 1) of the way from the tick before the last (`prev`) to the last (`cur`). */
export function between(prev: number, cur: number, owed: number): number {
  return prev + (cur - prev) * owed;
}
