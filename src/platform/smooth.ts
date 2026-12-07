// How the view draws the fixed-step sim smoothly (TOR-T07-Q10). The sim runs whole 60 Hz ticks from the time owed,
// and the screen's beat never lines up with them exactly, so a frame now and then runs 0 ticks and the next 2 (the
// round TOR-T07-r1: in stretches of 3 to 10 s). The view therefore draws the saucer, beam, ring and camera (and the
// pull of lifted things) between the last two ticks by the share of a tick owed (`between`): one tick behind, and even
// at any timing. Round TOR-T07-r2 picked it blind over the game as it was and over the same with snap added (every 16
// or 17 ms frame counted as exactly one refresh): TOR-T07-Q15.

/** A value drawn `owed` (0 to 1) of the way from the tick before the last (`prev`) to the last (`cur`). */
export function between(prev: number, cur: number, owed: number): number {
  return prev + (cur - prev) * owed;
}
