// TOR-T07-Q8's 'snap' probe mode (off in the game; chat 3 builds the fix): a frame time within SNAP_MS of one 60 Hz
// refresh counts as exactly one refresh, so 16 and 17 ms timestamps (WebKit's whole milliseconds, research A1) run
// one tick each instead of now and then 0 beside 2.

export const VSYNC_MS = 1000 / 60;
export const SNAP_MS = 2;

export function snapFrame(dt: number): number {
  return Math.abs(dt - VSYNC_MS) < SNAP_MS ? VSYNC_MS : dt;
}
