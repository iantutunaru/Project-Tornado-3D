// Written by tools/race_rates.ts; do not edit by hand, run it again (tools/README.md, "Race").
// The race's win chances per level, index 0 = level 1: the low and middle bots with the upgrades a player is expected
// to own (TOR-T05-Q1, Q11). From: docs/tickets/TOR-T05-bite-rates.json
export const RACE_TABLE = {
  low: [1, 1, 1, 0.79, 0.825, 0.465, 0.97, 0.82, 0.81, 0.465],
  mid: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
} as const;
