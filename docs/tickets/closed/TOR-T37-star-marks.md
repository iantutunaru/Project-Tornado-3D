# TOR-T37 Star marks inside every player's clock

**Model:** Opus, high effort. **Size:** 1 chat; 2 (chat 1); ran 2.
**Depends on:** TOR-T30 (the stars), TOR-T34 (the win card's line). **Settles:** the row of stars by the clock drops
before the clock runs out on every level, whatever time upgrades the player owns.
**Touches:** `src/meta/stars.ts`, `src/meta/stars.test.ts`, `src/ui/hud.ts`, `src/main.ts`, `docs/design/rules.md`,
`docs/sessions/`, this file, its row in `docs/tickets/README.md`.
**Skills:** `design-lenses`, `mattpocock-skills:grilling`, `guided-session`.

## Goal

The user (2026-12-13): "it's impossible to get lower than 3 stars on some levels even if time is running out".

## Facts checked when this ticket was written (2026-12-13)

- Stars count seconds played (`starsFor()` in `src/meta/stars.ts`, called with `sim.tick / TICKS_PER_SECOND` in
  `src/main.ts` and `src/ui/hud.ts`). The table (`src/meta/starTimes.ts`, written by `tools/star_table.ts` in TOR-T30
  chat 2, `d426b5f`) comes from the middle bot's 90% time with the expected upgrades, time upgrades included
  (`expectedUpgrades()` in `src/meta/economy.ts`, 2 s each, `src/sim/tuning.ts`). Neither the table nor the clocks
  changed after `d426b5f`.
- Every row's 2-star time is `floor((three + expected clock) / 2)`, with the expected clock = the row's clock + 2 s per
  expected time upgrade (all 20 levels match; scratch script in this chat).
- With no time upgrades the clock ends at or before the 3-star time on levels 10, 14, 15, 17, 19, 20, so any win is
  3 stars, and before the 2-star time on 8, 11, 12, 13, 16, 18, so any win is at least 2 (read from the code and the
  table; a test proves it in the build).
- The smallest room the table leaves before the expected clock's end is level 19's: 3 s after the 3-star time, 2 s
  after the 2-star time.

## Done when

- The star marks fall inside the player's own clock on every level at every count of time upgrades, 0 to 5.
- A test that fails on today's code (a level where a win with no time upgrades and 1 s on the clock gives 3 stars) and
  passes after the change; `npm test && npx tsc --noEmit` pass.
- `docs/design/rules.md` section 4 says the rule as built.
- The user has played the manual check (level 20 with no time upgrades) and the star row drops before the clock ends.

## User steps

Question rounds; one manual check on the PC; the rebuild and the itch.io upload afterwards.

## Decisions

| Id | Decision |
|---|---|
| TOR-T37-Q1 | **Stars count the seconds left on the clock the player sees** (the user: "A"): 3 stars for a win with at least as many seconds left as the fitted player had (expected clock less the 3-star time), 2 likewise; with the expected upgrades nothing changes; each time upgrade moves both marks 2 s later, so the time upgrade buys stars, which reverses that part of TOR-T30-Q4. Pillar 3; Schell #27 Time, ch. 12; Schell #21 Flow, ch. 10. Not taken: a share of the player's clock; seconds played with a cap below the player's clock; as it is. (2026-12-13) |
| TOR-T37-Q2 | **The fix is made as this ticket, built in this chat** (the user: "A"); the user rebuilds and uploads afterwards. No lens bites: a process question. Not taken: the ticket built in a fresh chat. (2026-12-13) |
| TOR-T37-Q3 | **Stars already saved are kept** (the user: "A"): the save holds the best count per level, not the time, so no recount is possible. Pillar 4; Sellers ch. 7, "Habituation and Utility". Not taken: a reset on the levels hit. (2026-12-13) |
| TOR-T37-Q4 | **Reopens Q1: stars stay in seconds played (TOR-T30-Q4), and the marks are pulled inside a clock shorter than the expected one; how far is open until research** (the user: "C, but it sounds very arbitrary, like if 1 star is at least 1 second left, 2 star is 2 and 3 stars is 3 then technically the stars will go away very quickly, so we need more research first", then "and we need to measure how other games and game designers handle it"). Read back: C as the direction, the 3 s and 2 s gaps not settled. Research: `docs/research/star-marks.md`. Pillar 3; Fullerton ch. 11, Librande's sidebar; Rogers lvl 12. Not taken: A, seconds left (level 16's 3-star mark at 3 s with no time upgrades). (2026-12-13) |
| TOR-T37-Q5 | **The marks are proportional on a short clock** (the user: "agreed", to Q4b): on a clock shorter than the one the table was fitted on (the row's clock plus the expected time upgrades), each mark is the table's mark times the player's clock over the expected clock, in seconds played; on the expected clock or longer the table's marks stand, so the time upgrade buys stars only up to the count the level expects. Level 20 with no time upgrades: 3 stars within 20.5 s, 2 within 21.9 s, on 24 s. From the research (`docs/research/star-marks.md`): no new number, Trackmania's medals as ratios of the top time, the row's proportions 77/11/13% against the fitted 72/13/15%; the cost, the middle bot's 3-star wins on short clocks 49% against 94%. Pillar 3; Schell #27 Time, ch. 12; Fullerton ch. 11, Librande's sidebar. Not taken: the share of the middle bot's wins with or without 10% minimum spans; 3 s and 2 s before the end. (2026-12-13) |
| TOR-T37-Q6 | **The win card's line names the player's own mark, and Extra time while the player owns fewer time upgrades than the level expects** (the user: "agreed"): "3 stars: win within N s.", N the player's 3-star mark rounded down to a whole second. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: the table's mark, past a short clock. (2026-12-13) |
| TOR-T37-Q7 | **The looks' star ladder stays at 5 to 50** (the user: "agreed"): only players short of time upgrades lose stars, 60 stay possible, and replays exist. Pillar 4; Sellers ch. 7, "Habituation and Utility". Not taken: a lower ladder. (2026-12-13) |


## Handoff

**Done (closed in chat 2, 2026-12-13).** All four Done when are met: the marks fall inside the player's own clock at 0
to 5 time upgrades (`marksOn`, the table test over every level); the test that failed on the old marks passes, 480 of
480 and `tsc` clean; `docs/design/rules.md` section 4 says the rule; the user's round 1 (`docs/sessions/TOR-T37-r1.md`)
passed every row on the iPhone, level 20 with no time upgrade dropping as the clock read 4 and 3. Left to the user: the
upload of the zip to itch.io (TOR-T37-Q2). The slow load the user noticed in the round (6 to 8 s, against about 1 s
earlier) is not from this ticket's code and was left unmeasured on the user's word ("it's fine"); the numbers are in
the round's results.

## Run log

- Chat 1 (2026-12-13, Opus, high): the cause read from the code and the table; round 1 (Q1 to Q3); A's marks at 0 and 5
  time upgrades worked out (level 16: 3 s), round 2 (Q4); the research: eight web searches and two page readers
  (27k and 43k tokens; four pages refused the fetch), the bot batch of win times (20 levels, 3 skills, 2 upgrade sets,
  200 seeds, 196 s in four processes; its check: the middle bot's 90% time rounds up to the table on all 20 levels with
  the expected upgrades, misses with none), six rules compared in `docs/research/star-marks.md`; round 3 (Q5 to Q7); the build test first: 4 new tests failed on
  today's marks, the fitted-clock guard failed on a scratch copy that scales every clock, then 480 pass and tsc; the dev
  page: level 20 with no upgrades dropped at 20.52 and 21.92 s on 24 s (computed 20.47, 21.88), with the planned
  upgrades a 25.98 s win kept 3 stars, level 12 at 3/3/0 dropped at 13.7 and 16.0 s and its 1-star card read "3 stars:
  win within 13 s. Speed, Start size and Extra time get you there."; no console errors. Quiet zone (263k) reached
  before the round. The fresh read of the diff (checker, 80k tokens): 5 findings, 3 true and fixed (the card's tip read
  the save's upgrades, not the play's; a stale header comment in `stars.ts`; `&noclock` scaled the marks against
  99 minutes, now the fitted clock comes from the level table), 2 passed on in the hand-over (no automatic check of the
  page's wiring; level 5's play_check row), 1 dropped (a non-null assertion that the table test already covers); 480
  pass and tsc after the fixes.
- Chat 2 (2026-12-13, Opus, high): the play_check row for the page's marks (level 20 with no time upgrade, drops at
  3.5 and 2 s left): passed on this build, failed on `d1e70cf`'s (a scratch worktree, the row stayed at 3 to the end);
  level 5's row passes unchanged (the high bot wins at 16.18 s against its 25.46 s mark). The full play check 203 of
  203 (42 runs, 11 min). Round 1's checklist, two round checks (92k and 90k tokens): 7 findings, all true and fixed
  (the clock shows whole seconds rounded up; R3's win impossible as written; no `&round=`; the `&noclock` comment in
  `stars.ts`; a star's 0.6 s fall; Play again's two taps after a first win; the unfilled section). The round: R1 to
  R4 pass, played on the iPhone in Safari over http on 4180; the load 6.1 to 8.1 s to playable against 0.8 to 1.6 s in
  the day's earlier iPhone rounds (https, Tailscale off), the loading code unchanged since `0f6c0b7`, the cause not
  measured on the user's word. The fresh read of the code since chat 1's read (checker, 78k tokens): 1 finding, true
  and fixed (the row's floors left 0.22 s of slack: widened to 3.1 and 1.7 s, passing on this build and failing on
  the fitted clock, `ups=0/0/5`, at 4.93 s left), 0 dropped; level 5's margin it could not tell, measured above.
  The ticket closed, `tor-t37` merged into `main` (`4d36769`) and the branch deleted. The zip for itch.io:
  `dist-zip/project-tornado-3d-4d36769.zip`, 6,470,476 bytes, 73 files, `npm run build` of `4d36769` (its game script the
  same file, by hash, as the round's build); `zip_check.py` passes (the game plays from a nested folder); the older zip
  of `0f6c0b7` deleted so it cannot be uploaded.
