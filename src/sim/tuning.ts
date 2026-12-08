// The sim's numbers (docs/design/rules.md sections 2 to 6). Every number here is a *starting guess* unless its
// comment names the batch that set it: the bite batch (tools/bite_batch.ts) tunes them, never feel (rules.md).
// Index 0 of a per-class or per-step array is size class or step 1.

export const TICKS_PER_SECOND = 60; // TOR-T04-Q1

/** The highest size step; step 5 lifts the landmark (rules.md section 3, the size ladder). */
export const MAX_STEP = 5;

export interface Tuning {
  /** Footprint radius of an object of each size class, metres. */
  objRadius: readonly number[];
  /** The beam's radius at the ground at each size step, metres: an object is lifted when its centre is inside. */
  beamRadius: readonly number[];
  /** Meter points one lift of each size class gives. */
  liftPoints: readonly number[];
  /** Meter points to go from each step to the next (the last entry is unused: step 5 is the top). */
  stepNeed: readonly number[];
  /** The saucer's pace: the share of the view's radius it crosses a second, the same at every step, so its speed in
   * metres per second is this times the step's view radius (rules.md section 2; fixed speed, no analogue control). */
  pace: number;
  /** How far around the saucer the camera shows at each step, metres; the bot sees the same (bot-ai: its seat). */
  viewRadius: readonly number[];
  /** Ticks between two wobbles of the same too-big object. */
  wobbleTicks: number;
  /** Upgrades, per upgrade level (0 to 5; rules.md section 6). */
  upgrade: {
    /** Share of the start step's meter filled at the start, per level (5 levels = one whole step). */
    startFill: number;
    /** Speed multiplier added per level. */
    speed: number;
    /** Seconds added to the clock per level. */
    time: number;
  };
}

export const TUNING: Tuning = {
  objRadius: [0.35, 0.8, 1.6, 3.0, 5.0],
  beamRadius: [1.0, 1.8, 3.2, 5.5, 8.0],
  liftPoints: [1, 4, 16, 64, 256],
  stepNeed: [12, 48, 192, 576, 0], // 1.5 times the grey box's 8, 32, 128, 384 (TOR-T10-Q7)
  pace: 2 / 3, // picked by feel on the PC and the iPhone (TOR-T09-Q10): 6, 8.67, 12.67, 18.67, 25.33 m/s
  viewRadius: [9, 13, 19, 28, 38],
  wobbleTicks: 30,
  upgrade: { startFill: 0.2, speed: 0.06, time: 2 },
};

export interface Upgrades {
  startSize: number;
  speed: number;
  time: number;
}

export const NO_UPGRADES: Upgrades = { startSize: 0, speed: 0, time: 0 };
export const MAX_UPGRADES: Upgrades = { startSize: 5, speed: 5, time: 5 };
