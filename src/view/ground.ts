// The roads' drawn widths (TOR-T08-Q4's lanes; TOR-T12-Q37, Q46): the painted ground (groundPaint.ts) draws each lane at
// its class's width. View only: the sim never sees them. The flat tinted polygons this file drew before the painted
// ground came out in TOR-T12 chat 14 (option (d)'s leftovers, TOR-T12-Q64).

/** Width of a lane's strip, metres (the patch design's lane, 3 m). */
export const LANE_WIDTH = 3;
/** Width of the main road, metres (TOR-T12-Q37, Q46: wider than a branch). */
export const MAIN_WIDTH = 4;
/** A lane's drawn width by its class. */
export const laneWidth = (l: { cls: 'main' | 'branch' }): number => (l.cls === 'main' ? MAIN_WIDTH : LANE_WIDTH);
