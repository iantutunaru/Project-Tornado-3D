// Written by tools/race_rates.ts; do not edit by hand, run it again (tools/README.md, "Race").
// The race's win chances per level, index 0 = level 1: the low and middle bots with the upgrades a player is expected
// to own (TOR-T05-Q1, Q11). From: docs/tickets/TOR-T05-bite-rates.json
export const RACE_TABLE = {
  low: [1, 1, 1, 0.835, 0.81, 0.44, 0.97, 0.81, 0.81, 0.37, 0.965, 0.83, 0.845, 0.83, 0.505, 0.955, 0.805, 0.82, 0.885, 0.395],
  mid: [1, 1, 1, 1, 1, 0.995, 1, 1, 1, 1, 1, 1, 1, 1, 0.995, 1, 1, 1, 0.99, 1],
} as const;
