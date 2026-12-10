// What a road and a plot's footprint are to the sim and the view. farmMap.ts lays the roads (TOR-T21; the router that grew
// a road to each plot, TOR-T12-Q37 to Q47, stood here before).
// Coordinates as in place.ts: x across the screen, z down it.

/** Road A through the start is main, a road up the screen a branch. */
export type LaneClass = 'main' | 'branch';

/** A lane: a straight run along x or z between two points, and its road class (TOR-T12-Q37). */
export interface Lane {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  cls: LaneClass;
}

/** A footprint on the ground, square to the axes, metres. */
export interface Rect { x0: number; z0: number; x1: number; z1: number }
