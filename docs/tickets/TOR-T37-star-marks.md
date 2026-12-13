# TOR-T37 Star marks inside every player's clock

**Model:** Opus, high effort. **Size:** 1 chat.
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

Chat 1 built the rule (TOR-T37-Q5, Q6) on the branch `tor-t37` and stopped at its quiet zone before the manual round.
Open:

- **The fresh read of the diff** is done (run log); two of its points are left for this chat: (a) no automatic check
  covers the game page's use of the marks: add a row to `tools/play_check.json` on level 20 with `ups=none` that
  expects the star row at 2 with about 3.5 s left and at 1 with about 2 s left, shown to fail on the commit before
  `0c212be` (a scratch worktree); (b) the row at `tools/play_check.json` 576 to 582 (level 5, `bot=high`, a save with no
  time upgrade, expects 3 stars, `starLine` empty) may now fail, since level 5's 3-star mark on its 33 s clock is
  25.46 s, not 27: run the play-through first; if it fails, the fix keeps the row's purpose (its win moves the race)
  with an expectation that holds.
- **The manual round on the PC** (Done when, last row), not yet written: `docs/sessions/TOR-T37-r1.md` by the
  `guided-session` skill, after the "Before a round" steps of `docs/sessions.md` (build, `tor-preview`,
  `ready_check.mjs`, `play_check.mjs` with `--limit 900`) and its `round-checker`. Rows to cover: level 20 from the
  chooser with no time upgrades (`?fresh&level=20&ups=none` on the preview server, `&noclock` must stay off): the row
  of stars by the clock drops to 2 with about 3.5 s left and to 1 with about 2 s left; level 20 with `ups=plan`: the
  row stays at 3 until about 5 s left; a win under 3 stars on a short clock (level 12 with `ups=3/3/0`, a win after
  about 14 s): the card's line names 13 s and Extra time; anything odd. The page check in chat 1 saw all three (run
  log), so the round is the user's look.
- **The close:** the ticket `done`, `usage.py table --write`, the merge of `tor-t37` into `main` on the user's OK, the
  file to `closed/`; the user rebuilds and uploads to itch.io (TOR-T37-Q2).

**Model:** Opus, high effort.

```
Read docs/tickets/TOR-T37-star-marks.md and do it.
```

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
