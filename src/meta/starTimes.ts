// Written by tools/star_table.ts; do not edit by hand, run it again (tools/README.md, "Balance").
// Each level's star times, seconds played, index 0 = level 1 (TOR-T30-Q4, Q5). From: 1-3.json, 10-11.json, 12-13.json, 14-15.json, 16-16.json, 17-17.json, 18-18.json, 19-19.json, 20-20.json, 4-5.json, 6-7.json, 8-9.json
import type { StarTimes } from './stars.ts';

export const STAR_TIMES: readonly StarTimes[] = [
  { three: 7, two: 11 }, // level 1
  { three: 12, two: 18 }, // level 2
  { three: 13, two: 19 }, // level 3
  { three: 16, two: 18 }, // level 4
  { three: 27, two: 31 }, // level 5
  { three: 32, two: 34 }, // level 6
  { three: 20, two: 24 }, // level 7
  { three: 25, two: 28 }, // level 8
  { three: 22, two: 27 }, // level 9
  { three: 27, two: 29 }, // level 10
  { three: 18, two: 22 }, // level 11
  { three: 18, two: 21 }, // level 12
  { three: 22, two: 26 }, // level 13
  { three: 22, two: 24 }, // level 14
  { three: 26, two: 28 }, // level 15
  { three: 11, two: 16 }, // level 16
  { three: 22, two: 25 }, // level 17
  { three: 28, two: 33 }, // level 18
  { three: 27, two: 28 }, // level 19
  { three: 29, two: 31 }, // level 20
];
