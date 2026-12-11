# TOR-T30 Stars and the refit of every clock

**Model:** Opus, high effort. **Size:** 2 chats (the refit of the twenty clocks and the race's table; stars with
their round, the read of the diff and the close).
**Depends on:** TOR-T19, TOR-T20, TOR-T21, TOR-T22 (every change to what the clocks were fitted to); the stars on
the cards also on TOR-T25. **Settles:** the clocks of levels 1 to 20 inside their bands again, the race's rivals
on the new win rates, and stars inside the clock (TOR-Q27).
**Touches:** `src/main.ts` (`showMarks()`, TOR-Q57), the clocks in `src/sim/levels.ts`, `tools/bands.ts`, `tools/bite_batch.ts`, `tools/row_search.ts`,
`src/meta/` (the stars' thresholds, `raceTable.ts`), `tools/race_rates.ts`, `tools/race_batch.ts`,
`docs/tickets/TOR-T05-bite-rates.json`, the stars on the cards in `src/ui/`, `docs/design/rules.md`,
`docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares `src/meta/` and `src/ui/` with TOR-T25
and TOR-T27, so it never runs beside one of them.
**Skills:** `balance-check`, `bot-ai`, `design-lenses`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

The pull, bumping, the new sizes, the rebuilt Farm and levels 11 to 20 each change how long a level takes, so every
clock is fitted once, here, after all of them (`docs/design/rules.md` section 5: a change to the speed or the
prices means fitting the clocks again). Then stars: any win gives 1 star, 3 stars is a practised pace taken from
the bots' times, and the level still fails when the clock runs out (TOR-Q27).

## Facts checked when this ticket was written (2026-12-10)

- The bands by role (`tools/bands.ts`; `docs/design/rules.md` section 5): teach, the low bot at least 98%;
  build-up 70 to 90%; relief at least 90%; peak 35 to 55%, set at 40%.
- `npm run bite -- --fit` prints each skill's time to win and the clock each role's fit point asks for; at 200
  seeds the four parallel parts took 11, 80, 35 and 62 s for levels 1 to 10 (TOR-T10 chat 3). Rows 11
  to 20 are not measured.
- The race's rivals take their pace from the low bot's win rates (`src/meta/raceTable.ts`, `tools/race_rates.ts`;
  TOR-T05-Q1, Q11): new rates mean a new table and a rerun of the race batch.
- TOR-T10-Q17 stands: after this fit the clocks change only on a first-timer's tries and times (player 2,
  TOR-T11).
- TOR-T16's research (`docs/research/genre-feel.md`, question 4 and the change list for TOR-T30): where hole games
  have stars they grade speed and fill a map or chests; star gates bring replay grinding; one designer set the
  third star at the 90% mark of the designers' own runs, last, after balancing.
- TOR-T20 left the clocks to this refit (TOR-T20-Q12). At its layouts (`6288226`, before TOR-T21) the low bot won
  35, 9, 2, 64.5 and 10.5% of levels 4 to 8 and 5% of 10, and `--fit` asked for 41, 41, 47 and 44 s on levels 6 to 9,
  past the 25 to 40 s rule (`rules.md` section 5): after TOR-T21, if still so, smaller levels or another rule is a
  question for this ticket's round.
- From TOR-T22 (2026-12-11, chat 5's bots with no clock, 20 runs a skill): rows 11 to 20 are in the table with placeholder clocks, and every skill wins every level.
  The low bot is slow at times on levels 19 and 20: its longest wins took 88 and 91 s against medians of 28 and 36 s.
- The role table in `rules.md` section 5 lists levels to 10 only; the roles of 11 to 20 are TOR-T22-Q4's.

## Done when

1. `npm run bite` exits 0 on levels 1 to 20 at 200 seeds, and again on seeds 201 to 400; the batch is shown to
   fail on a clock set 5 s too short in a scratch copy of the table (`--table`).
2. The race's table is rebuilt from the new rates and the race batch's results are in the run log.
3. Stars: the thresholds come from the batch's times, with a test (a pass case: a win at the middle bot's median
   time gives 3 stars, a win in the last second gives 1; a fail case). The win card and home show them.
4. The user has played levels on the iPhone 13 and seen the stars; what the round's question was (do 3 stars feel
   earned) is answered in the run log.
5. `npm test`, `tsc`, the play check and the read of the diff are done.
6. Home's green mark lights only once the first Upgrades screen has been seen (TOR-Q57): a play check run that passes on the fix and fails on aa6fd40.

## User steps

A question round (the stars' thresholds and where they show); one phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T30-Q1 | **The test bots stop on what they aim at** (the user: "A"). Between two thinks, a bot whose target is in its reach, and whose heading would not take it before it is past, holds still until the next think. The low bot's 0.67 s heading carried it past things that need a hold once the speed upgrade was bought, and it circled them (level 12, seed 11: 40 s round one fence); the same bot reacting in 0.33 s grew faster with every speed level, so it was the bot, not the game (TOR-T25's level 4 lead). All three bots, every clock fitted on it. Pillar 3; Schell ch. 13, "Balancing Methodologies". Not taken: the bot as it was (level 16's clock 72 s, level 12's 40 s), a faster low bot (changes who it stands for). (2026-12-11) |
| TOR-T30-Q2 | **Level 18's goal is cut until its clock lands inside 40 s** (the user: "A"), with `tools/row_search.ts`; 7 houses and 20 farmers asked for 46 s. Pillar 3; Schell #69 Interest Curve, ch. 16: a build-up level longer than the finale (35 s). Not taken: up to 45 s from level 16, an exception. (2026-12-11) |
| TOR-T30-Q3 | **Relief levels may run down to 20 s** (the user: "A"); the length rule's 25 s floor holds for the other roles from level 6. Level 16 fits at 21 s. Pillar 3; Schell #69 Interest Curve, tense and release. Not taken: level 16's goal grown to 25 s. (2026-12-11) |
| TOR-T30-Q4 | **3 stars for a win within the middle bot's 90% time** (the user: "A"): seconds played, from the fit's batch with the expected upgrades, so the time upgrade buys no stars; a win after the "+15 s" ad is 1 star. At the prototype's numbers 9 in 10 practised runs get it, a first try about 1 in 100 on the peaks. Pillar 4; Fullerton ch. 11, Librande's sidebar "Tuning and Balance: Us vs. It". Not taken: the middle bot's median, the high bot's median. (2026-12-11) |
| TOR-T30-Q5 | **2 stars for a win within halfway between the 3-star time and the fitted clock** (the user: "A"). Pillar 3; Schell ch. 13, layers of challenge. Not taken: the low bot's median win (at or under the 3-star time on the teach levels), no second star. (2026-12-11) |
| TOR-T30-Q6 | **Where stars show** (the user: "A"): the win card fills three stars one by one; home shows the total by the level's line; the best per level is kept; in play a row of three stars by the clock loses one as its time passes. Pillar 2; Schell #62 Transparency, ch. 15 (against: Sellers ch. 8, cut parts from a busy screen; the phone round looks). Not taken: no row in play. (2026-12-11) |
| TOR-T30-Q7 | **A save from before the stars counts 1 star for each level won** (the user: "A"). No lens bites. Not taken: 0 until replayed. (2026-12-11) |

## Handoff

## Run log
