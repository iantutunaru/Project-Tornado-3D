// The roads' drawn widths (TOR-T08-Q4's lanes; TOR-T12-Q37, Q46): the painted ground (groundPaint.ts) draws each lane at
// its class's width. View only: the sim never sees them. The flat tinted polygons this file drew before the painted
// ground came out in TOR-T12 chat 14 (option (d)'s leftovers, TOR-T12-Q64).

import { ROAD_WIDTH } from '../sim/farmMap.ts';

/** Width of a lane's strip, metres (the map's own, so paint and plots agree). */
export const LANE_WIDTH = ROAD_WIDTH.branch;
/** Width of the main road, metres (TOR-T12-Q37, Q46: wider than a branch). */
export const MAIN_WIDTH = ROAD_WIDTH.main;
/** How far past the world's edge a road that reaches it goes on, metres (TOR-T21): from the edge at step 5 the
 * screen's top edge is 112 m out at 9:16 and 137 m on an iPhone 13's whole screen (fov 50, pitch 58, view radius 38). */
export const ROAD_PAST = 150;
/** How bright the land past the wall is against the land inside, a share: its ground, road, verge and trees (TOR-T21-Q13). */
export const PAST_LIGHT = 0.45;
/** A lane's drawn width by its class. */
export const laneWidth = (l: { cls: 'main' | 'branch' }): number => (l.cls === 'main' ? MAIN_WIDTH : LANE_WIDTH);
