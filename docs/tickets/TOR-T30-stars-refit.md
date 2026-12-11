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
| TOR-T30-Q8 | **The stars' picture is made on TOR-T33's sheet; their animations are built here** (the user: "We will also need to generate art for the stars + animate them", read back and confirmed: "Yes, your reading of the art line is right"). TOR-T30 builds the win card's stars filling one by one and the row in play losing one, in code, with a stand-in star; TOR-T33 draws the star with the rest of the art (TOR-Q56). Pillar 2; no lens bites beyond Q6's. (2026-12-11) |

## Handoff

Chat 2 built and checked everything but the phone round. Open for chat 3, in this order:

1. **The phone round** (Done when 4): `docs/sessions/TOR-T30-r1.md`. The round-checker's first run found 4 (its summary
   under **Automatic (done)**): 2 fixed, 2 are this step's. Build from the commit (`npx vite build`), start
   `tor-preview-https` (port 4443), run `ready_check.mjs` on the https link, run the round-checker's second check on R3
   and Automatic, then hand over "Where to start" and the rows in full (with the server line), read the reply and the events files (`docs/sessions/events/*t30-1*`: `level_complete` carries
   `stars` and `seconds`), and record the rows under the checklist. The round's question, do 3 stars feel earned, goes
   into the run log.
2. **The play check's race run on a lost level** (`tools/play_check.json`, "a race a rival wins on a lost level"): its
   `level=4&bot=low` must lose, and the low bot with no upgrades now wins level 4 about 66% of the time (batch, "none"
   column). Move it to a level the low bot with no upgrades never wins (level 10: 0 of 200; level 15 too) and change
   its later steps, which assume level 4 (`level`, `credits`); a try at level 10 passed its first two rows. Then the full
   play check (the third run of chat 2: 119 of 123, only this run failing).
3. **For the user, from the read of the diff** (finding 2): the high bot's planned flights (plan 2, `src/bot/bot.ts`,
   `planHeading`'s path) pass no target to the stop, so the high bot stops only on its fallback path, where Q1 says
   all three bots. Recommended: say in Q1's note and rules.md section 5 that the stop is the low and middle bots' (plan 2
   already costs holds into its flights; only peaks judge the high bot, and the stars and the race read the low and
   middle bots). The other way, passing the flight's end as the aim, changes the high bot's batch and needs its peaks
   rerun (levels 6, 10, 15, 20).
4. The close: the index row, `usage.py table --write`, the ticket to `closed/`.

Gotchas: the play check's run of `"+15 s, keep going"` used to stall with the test bot in `ready` (two bot fixes in
this chat, both with tests that fail before); any page run with a bot after the ad rests on them. The level-9 lead (the
high bot not winning about 4% within 600 s) stays a note for the tickets index. Scratch of chat 2:
`C:\Users\Admin\AppData\Local\Temp\claude\s\520688175297\scratchpad\TOR-T30\` (may be gone; commands in the run log).

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T30-stars-refit.md and do it.`

## Run log

- **Chat 1 (2026-12-11, Opus, high; under the coordinator):** the ticket's facts checked against the code (all stand; the race
  table holds levels 1 to 10 only). TOR-T25's level 4 lead found: with the expected upgrades the low bot won 80% of level 4 at
  22 s with none, 46.5% with speed alone, 90.5% with start size alone (200 seeds); at a 20-tick reaction speed made it faster,
  so a bot finding (balance-check step 4). A trace showed the circling (level 12, seed 11, 40 s round one fence). A prototype in
  a scratch copy matched `--fit` figure for figure without the stop and cut the low bot's longest runs from 100 to 28 s (L12),
  96 to 24 (L16), 99 to 36 (L17), 104 to 41 (L19). Round: Q1 to Q7, all A. Built: the stop (`src/bot/bot.ts`, its test fails
  on the bot before), the relief floor (`tools/bands.ts`, its test fails before), the stars' rules, the save's stars and the
  star table (7 tests; a copy with the rules broken fails 3), `--fit --out`. Refit at 200 seeds (`npm run bite -- --fit
  --seeds 200 --levels a-b`, 12 parts): screen clocks 15 25 25 21 35 37 28 31 33 31 26 25 31 27 30 21 29 39 30 34; level 20
  at 34 s where the fit gave 35 s and 56.5%; level 10 at 31 s (seeds 201 to 400 gave 56% at 32 s); level 18 cut to 6 houses and 10 farmers (39 s; the even cuts reached 40 s only
  at 3 houses and 16 farmers). The expected upgrades did not move with the new pace, so one round of the fit stands. Batch
  (`npm run bite -- --seeds 200 [--seed-start 201] --levels a-b --out`): seeds 1 to 200, all 20 levels pass; seeds 201 to 400,
  19 pass and level 10 missed (low 56%, the band's top 55%), so level 10 went to 31 s and passed both (37.0 and 39.5%). npm test 381 of
  381, tsc clean. Not done: the items of the hand-over. Past the quiet zone (260k) after the batches, so the rest is chat 2's.
- **Chat 2 (2026-12-11 to 12, Opus, high; under the coordinator):** the art line (Q8) stood settled from chat 1. Batches on
  991ca57's rows, 48 parts at once in 115 s (`npm run bite -- [--fit] --seeds 200 [--seed-start 201 | --table copy]
  --levels a-b --out`): seeds 1 to 200 and 201 to 400 exit 0 on all 20 levels (level 10's low bot 37.0% and 40%); a copy
  with every clock 5 s shorter exits 1 on 11 of 12 parts (levels 1 to 3 still pass, Done when 1). The fit was run twice,
  identical. `--fit --out` now writes `levelClock`, the screen clock the row holds, and `star_table.ts` uses it (levels 10
  and 20 sit 1 s under the fit); 3 stars within 7 12 13 16 27 32 20 25 22 27 18 18 22 22 26 11 22 28 27 29 s, 2 within
  11 18 19 18 31 34 24 28 27 29 22 21 26 24 28 16 25 33 28 31 s (`src/meta/starTimes.ts`). `PACE_LEFT` from seeds 201 to
  400: 9 15 13 6 11 8 12 9 14 7 12 9 11 10 7 12 10 15 8 8; no level's expected upgrades move, prices pass. Race (Done when
  2): `docs/tickets/TOR-T05-bite-rates.json` replaced by the merged seeds 1 to 200 batch, the table grows to 20 levels;
  `node tools/race_batch.ts --rates docs/tickets/TOR-T05-bite-rates.json --starts 2,5,8,11,14,17`, 20,000 races a cell,
  first place: low A 37.6 34.3 32.1 36.7 35.8 27.0%, low B 30.5 23.7 20.9 29.9 27.7 11.8%, mid 99.1 to 100%, high 95.0 to
  100% (95 to 97% on starts 5 and 8: the level-9 lead). Built: the green mark waits for `metUpgrades` (TOR-Q57; the two
  play-check steps fail on aa6fd40, "marked is true", and pass now, Done when 6); the stars in the game (Q6): the row
  under the clock, the win card's three filling, home's total, the best kept, `stars` in `level_complete`; a stand-in
  star (Q8). The play check found expectations left on the old clocks (level 2's 30 s, level 3's 20 s, level 5's 34 s)
  and the card's button 30 px lower with its stars: moved. It also found the test bot stalling in `ready` after the
  "+15 s" ad, two bugs, each with a test that fails before: the ready wait counted down from the tick number (about
  22 s), and the TOR-T19-Q9 hold-still held on a thing caught mid-rise when the clock ran out; neither touches the
  batches (the fit on levels 1 to 3 identical after both). Read of the diff (`checker`, 103k tokens, 3eaccd7 to the
  working tree): 5 findings, all true; 3 fixed (a 90% time of Infinity passed the star table as 0; a saved stars list
  past the levels open counted; two comments), each new check failing on the old code; 1 dropped (a save from before
  the stars with level 20 open counts 19: the save cannot tell whether 20 was won); 1 passed on to the user (the high
  bot's planned flights get no stop, hand-over item 2). npm test 385 of 385, tsc clean, the play check 119 of 123 passed: the one run that fails, a race a rival wins on a lost level (4 rows), needs the low bot to lose level 4 with no upgrades, which it now wins about 66% of the time (hand-over item 2).
  Past the quiet zone, so the phone round is chat 3's.
