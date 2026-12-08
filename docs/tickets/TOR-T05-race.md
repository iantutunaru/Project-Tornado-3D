# TOR-T05 The race: its own module, rivals from the bot's win rates, the A/B setting

**Model:** Opus, high effort. **Size:** 4 chats (raised from 3 in chat 3: its quiet zone came with the round in hand; from 2 in chat 1: the screens' look is a pick round,
one chat a pick round, SU-Q383): (1) the question round, the module with its tests and the import test, the race
batch; (2) the screens' option sheet and the user's pick; (3) the screens hooked into the game, credits saved and
the prize paid, the race's events on the game's log with the A/B arm, the PC round, the close.
**Depends on:** TOR-T04 chat 4 (the win rates per skill and level, below). Chat 2 also on TOR-T04's event log and
A/B switch (TOR-T04 chat 5) and needs TOR-T04 merged, since it changes the game's page. The race batch waits for
the level table rebuilt in TOR-T10 (after TOR-T08 and TOR-T09, TOR-T06-Q14), whose clocks change the win rates
(TOR-T04-Q22).
**Settles:** the race of rules.md section 7 as a module that imports nothing outside its own folder (criterion 19:
nothing from the 3D code; nothing from the sim either, so a second game can host it), the rivals' pace for each
A/B arm from a race batch, and criteria 16 and 17 on the game's page.
**Touches:** chat 1: `src/race/` (new: the module, its tests, its HTML screens and their CSS), this file, its row
in `docs/tickets/README.md`; nothing TOR-T04 touches, so the two run side by side (the tickets index, rule 4;
TOR-T04 leaves `src/race/` alone). Chat 2, after TOR-T04 is merged: also `src/main.ts`, `src/ui/`, `src/meta/save.ts`,
`docs/design/rules.md` section 7, `docs/design/backlog.md`, `docs/sessions/`, `tools/` (the rate table script and
its line in `tools/README.md`), `AGENTS.md` (the Game design list's Code map line, if it then has one).
**Skills:** `sim-patterns` (the module's seams), `design-lenses` (the race's pull, pillar 4), `balance-check` (the
race batch), `guided-session` (chat 2's round); `mattpocock-skills:grilling` for the question round.

## Goal

The limited-time race of rules.md section 7 (TOR-T02-Q8 to Q11): 4 simulated rivals, first to 5 level wins, a
24 hour window that starts with the player's first level win, rivals that take a turn each time the player
finishes a level, a results screen with the place and a prize in credits, a new race on one tap; the A/B switch
changes the rivals' pace and rides on every race event. Built as its own module: the host gives it two signals
("a level was finished", "a level was won"), a clock, a store for its state, a log for its events, a place in the
page for its screens and a table of win chances; it imports nothing outside `src/race/`.

## Facts checked when this ticket was written (2026-12-07, TOR-T04 chat 4)

- **Corrected 2026-12-08 (chat 1):** the table this ticket was written with (TOR-T04 chat 4) is gone; TOR-T10
  rebuilt the rows and fitted the clocks to the bands by role (rules.md section 5: the middle bot wins at least 95%
  everywhere). The win rates now, with the upgrades a player is expected to own (TOR-T04-Q11), 200 seeds a cell
  (seeds 1 to 200), from `npm run bite -- --levels <part> --out <file>` on the rows as committed at `acd5390`:

  | Level | Low | Middle | High |
  |---|---|---|---|
  | 1 | 100% | 100% | 100% |
  | 2 | 100% | 100% | 100% |
  | 3 | 100% | 100% | 100% |
  | 4 | 79% | 100% | 100% |
  | 5 | 82.5% | 100% | 100% |
  | 6 | 46.5% | 100% | 100% |
  | 7 | 97% | 100% | 100% |
  | 8 | 82% | 100% | 100% |
  | 9 | 81% | 100% | 100% |
  | 10 | 46.5% | 100% | 100% |

  So a rival at the middle or high skill wins every turn, and the two arms of TOR-T02-Q11 (A middle, B faster)
  cannot differ: the round reopens where the rivals' pace comes from. The low bot stands for a first-time player,
  the middle bot for a practised one (rules.md section 5, TOR-T06-Q3). Levels 11 to 20 have no rows yet (the city
  waits for pick round 1, TOR-T04-Q7). The rates move whenever a row or a price changes; the `--out` file holds
  them as JSON (`cells`: level, skill, upgrades, wins, runs). Chat 2 turns that file into the table the host hands
  the module. TOR-T04 is merged (closed), so chat 1 may also touch `tools/` for the race batch.
- The sim already says when a level ends: `Sim.phase` becomes `won` or `failed` and the sim emits `won` and
  `failed` events (`src/sim/sim.ts`); the page shows the win and fail cards on them (`src/main.ts`). That is where
  chat 2 sends the two signals.
- Credits are not saved yet: `src/meta/save.ts` holds only the highest level unlocked; "credits and upgrades join
  it with the meta screens". The race pays its prize through the host, so the module does not wait on them.
- `npm test` runs `src/**/*.test.ts` unbuilt in Node (`erasableSyntaxOnly`): no enums, no parameter properties,
  imports end in `.ts`. A test file under `src/race/` is picked up with no change to `package.json`.

## Questions for the first round (each with a recommendation)

1. **Which level's rate a rival uses on its turn.** With the rates above, a rival at the middle skill wins every
   turn on levels 1 to 3 and about 95% on levels 4 and 5, so a rival using the player's current level reaches 5
   wins in about 5 levels played, and the player must win about 5 in a row to place first. Recommended: **measure first**: a race batch (the player played by
   each bot skill, through the levels in order, against rivals by each rule) gives the player's place for: (a) the
   player's current level, (b) the rival's own level (each rival climbs its own ladder as it wins), (c) a rate
   per rival fixed for the race. Then pick on the numbers. Recommendation before the numbers: (b), since it reads
   as racers each on their own run, as the screens will show.
2. **The A/B arms' pace.** TOR-T02-Q11: A at the bot's middle skill, B at a faster one. The high bot wins 98.5 to
   100% from level 6, so B at the high skill may leave a player little chance. Recommended: **B's pace picked
   from the race batch** so that the player as the middle bot places first clearly less often in B than in A,
   but still sometimes (a band the round sets on the numbers).
3. **The rival mix.** Recommended: **in each arm, all 4 rivals at the arm's pace, each with its own seeded
   stream**, so the A/B difference is one setting (criterion 17). Not taken: a mix of skills per race (two
   settings would move at once).
4. **Ties.** Recommended: **the player's win counts first**: on a level the player wins, the player steps
   forward before the rivals take their turns, so a tie at 5 goes to the player.
5. **The clock and the window.** Recommended: **the host's clock (real time, saved), the window's end saved
   with the race**; a race whose window ended while the page was closed shows its results on the next visit.
   Tests inject the clock.
6. **The prizes.** Recommended: **1st, 2nd and 3rd paid in credits, set in the round against the price table**
   (`src/meta/economy.ts`; TOR-T02-Q10): for example 1st about one upgrade level at the price a player then
   faces, 2nd half, 3rd a quarter. The module takes the amounts as settings.

## Done when

1. **The module's tests**: the race starts on the first win; every finished level gives each rival a turn; a win
   steps the player forward; the first to 5 ends the race; the window's end ends it; the results give the place
   and the prize; a new race starts on one tap (since TOR-T05-Q25: the tap pays, the next win opens the next race;
   a race with no level played lapses, TOR-T05-Q24); the state survives a save and load; the arm changes the pace;
   ties as decided. Each passes on the module and is shown to fail on a scratch copy with its rule broken.
2. **The import test** passes on the module and must fail on a scratch copy with one Three.js import, and on one
   with an import from `src/sim/`.
3. **The race batch**: the player's place by skill and arm under the rule picked, in this file's run log.
4. **On the game's page** (chat 2): a race button on home with the place and the countdown; the strip on the win
   card where the player's marker steps forward and the rivals take their turns; the results screen; the screens
   say the rivals are simulated; the prize paid into credits; every race event on the game's log with the A/B arm.
5. **A PC round** by a `guided-session` checklist, checked by `round-checker`.
6. **Close** by the ticket rules: the fresh read of the whole diff by `checker`, the usage table, the hand-over.

## User steps

- Answer the question round (chat 1), and the pace pick on the race batch's numbers.
- The PC round (chat 2).

## Decisions

| Id | Decision |
|---|---|
| TOR-T05-Q1 | **The rivals' pace comes from the low bot's win rate** on the level a rival is on (the rivals are other first-timers); arm A is the low bot, arm B a faster pace between the low and middle bots, picked in round 2. Replaces TOR-T02-Q11's "A at the bot's middle skill"; TOR-T02-Q8 stands. Why: after TOR-T10 the middle and high bots win 100% of every level with the expected upgrades, so rivals at the middle skill win every turn, A and B could not differ, and the race became a streak (the race probe: a first-timer 1st 31%, last 70%, places 2 to 4 never). With the low bot a first-timer places 1st 38%, 35%, 27% from levels 2, 5, 8, and every place happens. Not taken: a fixed chance a turn (ignores the levels, drifts from the table); the middle bot. Round 1, 2026-12-08. |
| TOR-T05-Q2 | All 4 rivals in an arm move at the arm's pace, each with its own seeded random stream, so the A/B difference is one setting (criterion 17). Not taken: a mix of skills per race. Round 1. |
| TOR-T05-Q3 | **Ties go to the player:** on a level the player wins, the player steps forward before the rivals take their turns, so a tie at 5 goes to the player; a player who never fails always takes 1st. Not taken: rivals first. Round 1. |
| TOR-T05-Q4 | The win that opens the race does not count: every racer starts at 0 of 5. Not taken: a head start of 1. Round 1. |
| TOR-T05-Q5 | A level won or failed on the clock is finished and gives every rival a turn; a quit to home after the level has started counts as a fail (rivals take their turns); a page closed mid-level gives nothing. Why: with no turn on a quit, quitting before a fail would freeze the rivals, a dominant strategy. Round 1. |
| TOR-T05-Q6 | The host's real clock; the window's end (24 hours after the race opens) is saved with the race; a race whose window ended while the page was closed shows its results on the next visit; tests inject the clock. Round 1. |
| TOR-T05-Q7 | **Prizes:** the host works them out when the race ends: 1st the price of the cheapest next upgrade the player then faces (the top price once all are bought), 2nd half, 3rd a quarter, rounded to 10; the module takes the amounts. Chat 2 measures how much the prizes speed a racing player's upgrades past the expected ones (the price plan with prizes); a large shift goes to the backlog for the shop's ticket. Not taken: fixed amounts. Round 1. |
| TOR-T05-Q8 | Past the win-chance table's last row (level 10 until the city exists) the race uses that row's rate. Round 1. |
| TOR-T05-Q9 | **The module's shape:** plain data plus functions (open on a win, a finished level, a won level, the clock checked, results, a new race); its random stream lives in the saved state, so a reload never rerolls a turn; the host hands in the clock, the store, the log, the win-chance table, the prize amounts and a place in the page, nothing looked up globally; the screens are a separate part in `src/race/` that reads the state and calls back; an import test fails on anything from outside `src/race/`; the race batch drives this module. Round 1. |
| TOR-T05-Q10 | **Each rival climbs its own ladder:** it starts on the level the player plays next when the race opens and moves up one level each time it wins; its chance on a turn is the pace's rate on its own level. Why: the strip can show racers each on their own run, and a rival's luck does not track the player's level (rubber-banding). The probe's numbers barely differ between the rules (a first-timer 1st 38%, 35%, 27% from levels 2, 5, 8). Not taken: the player's level; one chance for the whole race. Round 2, 2026-12-08. |
| TOR-T05-Q11 | **Arm B: rivals fail half as often as the low bot** (chance = low + 0.5 x (middle - low); the middle bot wins 100% now). The probe: a first-timer 1st 31%, 26%, 10% and last 16%, 34%, 35% from levels 2, 5, 8, against A's 38%, 35%, 27% and 7%, 13%, 11%. Why: clearly harder than A and still winnable; 0.25 barely differs in the first race, 0.75 puts a first-timer last in half the races from level 5. Round 2. |
| TOR-T05-Q12 | **The references for the race's screens:** the user brought none (SU-Q371); four race screens from games of the genre were gathered and saved, with the user's OK, as `art/references/screens/ref-9` to `ref-12` (git-ignored; listed in `art/references/README.md` with their source). Chat 2's round 1, 2026-12-08. |
| TOR-T05-Q13 | **What must survive from them:** one lane per racer, the player's lane set apart ("You", its own colour); the goal in one line at the top; the countdown as a small chip; the prizes for 1st to 3rd at the finish; each racer as the game's own vehicle, a small saucer, moving up its lane; one big button. Not taken: the landscape panel with a character beside it (three of the four are tablet panels). Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Schell #67½ Metaphor, ch. 15. Chat 2's round 1. |
| TOR-T05-Q14 | **The rivals are alien saucer pilots:** comic made-up names (placeholders until the text pass), a saucer for an avatar, and a line saying they are simulated (criterion 16). Why: honest, in the comedy's tone (vision), and named characters give the race its pull. Not taken: player-like names and faces with a small note (they read as real people whatever the note says; Sellers ch. 8, "Providing Feedback"); "Rival 1" to "Rival 4" (nobody to beat). Pillar 4. Chat 2's round 1. |
| TOR-T05-Q15 | **Home: H-A, a race card under Play** (the sheet `art/sheets/TOR-T05-race-screens.html`): the race's name, the place, "3 of 5 wins" and a countdown chip, 300 x 60 px, dark with a cyan rim; a tap opens the race panel (the picked strip with Close). Why: place and time in words, by the button, and Play stays the one yellow thing. Not taken: H-B, a corner badge (a first-timer cannot tell what it is; the far reach for one thumb); H-C, the standings on home (pulls the eye from Play). Pillar 4; Schell #66 Channels and Dimensions, ch. 15; layout-136 (practice). Pick round, chat 2, 2026-12-08. |
| TOR-T05-Q16 | **The strip: S-A, the climb:** five columns, the player's first (cyan, "You"), each racer a small saucer one step up a win to a checkered finish at the top, "n/5" at each column's top, names under, the prizes and the countdown below; on the win card the player's saucer steps first, then each rival steps up ("+1") or shows "miss", about 2 s, Next level live at once. Why: the climb is the saucer's flight and the only portrait reference (ref-9); taste, the assistant's judgement of fit. Costs: names over about 7 letters do not fit (the text pass keeps them short); the win card grows to about 490 px. Not taken: S-B, lanes across (the saucer flies sideways); S-C, one track (breaks one lane per racer, TOR-T05-Q13). Pillar 2; Schell #67½ Metaphor, ch. 15; images-060 (rule). Pick round, chat 2. |
| TOR-T05-Q17 | **Results: R-C, the medal:** "Race over", the place as a big disc (gold, silver, bronze; plain grey for 4th and 5th), "You came 2nd", the prize with a coin, the finishing order small below, the simulated line, one button "Collect 60 and race again" ("Race again" with no prize). Why: the end is a full change of state and gets the emphatic look. Cost: the racers' wins are not shown, only the order. Not taken: R-A, the frozen strip (the end looks like a turn); R-B, the ranked table (the most to read). Pillar 4; Sellers ch. 8, "Providing Feedback"; Schell #63 Feedback, ch. 15. Pick round, chat 2. |
| TOR-T05-Q18 | **The simulated line: L-A, in the goal line** on every race screen ("First to win 5 levels. Your 4 rivals are simulated."; the results: "were simulated"). Why: read with the goal, no extra element. Not taken: L-B, a "sim" tag on each rival (clutter; "sim" may not read as simulated); L-C, a footnote (reads as fine print). Pillar 4; Sellers ch. 8, "Providing Feedback"; content-019 (practice). Pick round, chat 2. |
| TOR-T05-Q19 | **The fail card shows the climb too:** after a failed level the player's column stays and each rival shows "+1" or "miss", as on the win card; the card grows to about 490 px and Retry works at once. Why: the rivals move on a fail (TOR-T05-Q5), and a rival that jumps two steps between two looks reads as unexplained. Not taken: the fail card as it is (the rivals' moves first seen on the next win card or home). Pillar 4; Schell #63 Feedback, ch. 15; Sellers ch. 8, "Providing Feedback". Chat 3's round, 2026-12-08. |
| TOR-T05-Q20 | **A race that ends on a level's card:** the card plays the final turn (about 2 s), then the results (the medal) replace it; their one button pays the prize, opens the next race and goes straight on to the next level (the same level after a fail). A race that ends by time while home shows has its results on home; their button pays, opens the next race and stays on home. Not taken: the results' button to home; the results kept for the next home visit. Pillar 4; Fullerton ch. 11, "Tuning and Balance" (end soon after the peak); Schell #68 Moments, ch. 16. Chat 3's round. |
| TOR-T05-Q21 | **The opening win announces the race:** the card of the win that opens a race shows the climb with everyone at 0 under "The Saucer Race starts now" and the goal line, so a first visit that never sees home still meets the race. Not taken: nothing on that card (the race first seen on home's card). Pillar 4; Schell #70 Inherent Interest, ch. 16; Schell #63 Feedback, ch. 15. Chat 3's round. |
| TOR-T05-Q22 | **The simulated line as a note:** on every race screen "Your 4 rivals are simulated." ("were simulated" on the results) is a smaller, dimmer line of its own under the goal line "First to win 5 levels." Amends TOR-T05-Q18 (L-A had it inside the goal line). The user's addition to Q21, read back and confirmed for every race screen. Chat 3's round. |
| TOR-T05-Q23 | **Credits saved, the race prize only:** `src/meta/save.ts` keeps credits; only the race's prize is paid into them; no screen shows a balance yet, the results' "+60 credits" is where the amount shows. Level wins paying credits and a balance on home go to the backlog for the meta screens' ticket. Not taken: level-win credits and a coin count on home now (screen work outside this ticket). Pillar 4; Schell #66 Channels and Dimensions, ch. 15. Chat 3's round. |
| TOR-T05-Q24 | **A race in which the player finished no level lapses quietly** when its window ends: no results, no prize, a `race_end` with reason `lapsed` on the log, and the next win opens a race. Why: with ties to the player (TOR-T05-Q3) such a race paid 1st, so a visit a day collected a prize with no play (criterion 16: progress earned in normal levels); a loss screen for a race never raced would feed the guardrail (players who quit after losing a race). Not taken: 5th with nothing; leave it. Pillar 4; Sellers ch. 7, "Three Kinds of Gameplay Loops" (a dominant strategy); Fullerton ch. 11, "Types of Decisions" (a hollow decision). Chat 4's round, 2026-12-08. |
| TOR-T05-Q25 | **The next race opens on the next level win**, not at the results' tap: the results' button pays the prize ("Collect 60", or "Continue" with no prize) and goes on as TOR-T05-Q20 says; the race then waits, home shows no race card, and the next win opens a race with the opening card (TOR-T05-Q21). Amends TOR-T05-Q20 (its button no longer opens the next race) and rules.md section 7's "a new race starts on one tap". Why: the window runs only from a win, so a player away for days meets no lapsed race. Not taken: the next race at the tap (its 24 hours run while the player is away). Pillar 4; Schell #63 Feedback, ch. 15; Fullerton ch. 11, "Tuning and Balance". Chat 4's round. |
| TOR-T05-Q26 | **A leader who stops playing and wins on time stays allowed:** the rivals move only when the player finishes a level (TOR-T02-Q8 stands); stopping trades the prize now (5 wins end the race) for the prize up to 24 hours later, an informed decision, not a free one; a watch line in the backlog (levels per session during a race would show leaders stopping). Not taken: rivals also taking turns on the clock (reopens TOR-T02-Q8, a new pace rule and batch). Pillar 4; Fullerton ch. 11, "Types of Decisions"; Sellers ch. 7, "Using Loops in Game Design". Chat 4's round. |
| TOR-T05-Q27 | **The four race references' games are not named** in `art/references/README.md` ("not named", as ref-6 to ref-8); the source article's link stays. Why: the file is public, and the games are of the kind the studios this portfolio is for make (AGENTS.md, Safety). The names stay in chat 2's commit in the history. Not taken: leave them as sources. Found by the fresh read; chat 4, 2026-12-08. |

## Handoff

Chats 1 to 3 done: the module, its tests and the race batch; the screens' look picked; the screens on the game's page
(`fc44598`, Done when 4), the round's checklist `docs/sessions/TOR-T05-r1.md` (checked by `round-checker`, run 2 on
the fixed rows). Left: chat 4, the close (Done when 6); the round passed. Size raised from 3 to 4 chats: chat 3 reached its quiet
zone with the round in hand.

**Chat 4: the close.**
- **The PC round** (Done when 5): passed, every row, in chat 3 (R7 redone after a link copied with a trailing
  comma; results under the checklist's rows). Worth weighing: `raceshift` read with `parseFloat`, so a stray comma
  in that test-only link still works.
- **The open design point, first question of chat 4** (found by the round check; TOR-T05-Q3 with `newRace` opening
  the next race at once): a player who never finishes a level takes 1st and its prize when the window ends, and a
  leader can stop playing and win on time, since rivals move only when the player finishes a level (TOR-T02-Q8).
  Options to put: (a) a race that ends on time pays 1st only if the player finished a level in it, or pays nothing
  when the player finished none; (b) the next race opens on the next level win, not at the results' tap; (c) leave
  it (a portfolio game, a reviewer meets it rarely). Recommendation to weigh: (b) with (a)'s no-play rule, both
  in `src/race/race.ts` with a test each and `tools/race_breaks.py` rows. Run `design-lenses` and grilling.
- **The fresh read** (Done when 6): `git diff acd5390..HEAD` written to the scratch folder, `checker` with the ticket
  and that file; every finding checked against the code; the run log line with the reader's tokens and counts.
- **Then:** `python tools/usage.py table --write` (see `metrics.md`), the index row, the close of the ticket (move it
  to `docs/tickets/closed/`), commit.

**Gotchas.** The play-through `tools/play_check.json` now has two race runs (40 checks, about 75 s on the preview
server). The race's state is `tor.race.v1` in localStorage; `?fresh` keeps it in memory; `?test&raceshift=H` moves the
race's clock. Credits are saved but only the prize pays into them (TOR-T05-Q23). A practised player wins every race;
the prizes put such a racer up to 2 upgrade levels ahead of the plan (backlog). No quit to home exists in play, so
TOR-T05-Q5's quit has no call site yet. The race batch reruns after a refit: `npm run bite -- --out`, then
`node tools/race_rates.ts --rates <file>` and `node tools/race_batch.ts --rates <file>`.

**Model:** Opus, high effort.

`Read docs/tickets/TOR-T05-race.md and do it.`

## Run log

### Chat 1 (2026-12-08, Opus, high)

- Facts checked against the code: the sim's `won` and `failed` events, `src/meta/save.ts` (only `unlocked`),
  `src/analytics/log.ts` (the arm on every event, TOR-T04 merged), `npm run bite -- --out`. The win-rate table was
  stale: the bite batch on TOR-T10's rows (4 parts in parallel, 55 s, every band met) gives the middle and high bots
  100% everywhere; the ticket's table corrected (`d0d87b0`).
- The race probe, `tools/race_probe.py` (Python, Monte Carlo on the bite batch's `--out` rates, 20,000 races a cell,
  `random.Random(1)`; the player and the rivals win each try at the cell's rate; the race opens with the player at
  the start level, all at 0): the first-timer (low bot) against rivals at the middle bot from level 2 places 1st
  30.5%, which matches the product of its rates on levels 2 to 6 (1 x 1 x 0.79 x 0.825 x 0.465 = 0.303), the hand
  check. A scratch measure for the round, replaced by the race batch on the module; not shown to fail.

  First-timer's places (1st / last) by rival pace, rival on its own ladder, race opening at level 2, 5, 8:

  | Rival pace | From 2 | From 5 | From 8 |
  |---|---|---|---|
  | middle bot | 30.5 / 69.5 | 24.7 / 75.3 | 6.6 / 93.4 |
  | low bot | 37.9 / 6.9 | 34.8 / 13.1 | 27.4 / 10.6 |
  | low to middle, 0.25 | 33.2 / 10.1 | 28.9 / 23.0 | 16.0 / 20.4 |
  | low to middle, 0.5 | 31.3 / 16.4 | 25.6 / 33.7 | 10.0 / 35.3 |
  | low to middle, 0.75 | 30.4 / 31.9 | 24.8 / 49.1 | 7.1 / 57.3 |
  | fixed 70% | 46.5 / 1.4 | 40.5 / 14.2 | 15.4 / 17.9 |
  | fixed 80% | 36.3 / 4.3 | 30.4 / 23.4 | 9.5 / 33.1 |

  The middle and high bots as the player place 1st in every race (they never fail; ties to the player).
- Round 1 answered: TOR-T05-Q1 to Q9; rules.md section 7 edited for Q1 in the same commit (TOR-Q16).
- Round 2 answered: TOR-T05-Q10 (own ladders), Q11 (B at 0.5); rules.md section 7 edited with them.
- The module (`d724655`): `src/race/race.ts` (plain data and functions, the `Race` class with the host's ports),
  `src/race/rng.ts` (its own stream, saved in the state), 13 rule tests in `race.test.ts`, the import test in
  `race_imports.test.ts` (it scans `src/race/` and, on every run, proves itself on a temp folder with a Three.js
  import, imports from `src/sim/` and `src/view/` and a type import). The host's two signals are one call,
  `levelEnded(level, won)`, so the player's step always comes before the rivals' turns (TOR-T05-Q3). `npm test`
  99 of 99, `tsc` clean. The fail cases: `tools/race_breaks.py` breaks 24 rules on a temp copy and each fails its
  named test; its first run found two holes in the tests (a 4th place paid when the host offers a 4th amount; a
  broken save refused only by a later line's error), both fixed, and that run is the script's own fail case.
- The race batch, `tools/race_batch.ts` on the module, `--rates docs/tickets/TOR-T05-bite-rates.json` (the merged
  bite batch above), 20,000 races a cell. The first-timer (low bot), seeds from 1 (from 20001 in brackets, 1st only):

  | Opens on | Arm | 1st | 2nd | 3rd | 4th | 5th | Levels finished |
  |---|---|---|---|---|---|---|---|
  | 2 | A | 38.3 (37.1) | 27.7 | 18.9 | 7.9 | 7.1 | 5.17 |
  | 2 | B | 30.8 (30.7) | 9.7 | 21.0 | 21.5 | 16.9 | 5.02 |
  | 5 | A | 34.8 (34.8) | 19.3 | 16.9 | 15.6 | 13.5 | 5.27 |
  | 5 | B | 26.0 (25.7) | 7.3 | 14.0 | 18.5 | 34.1 | 5.03 |
  | 8 | A | 26.7 (26.6) | 29.5 | 18.5 | 15.0 | 10.2 | 6.17 |
  | 8 | B | 9.7 (9.8) | 14.2 | 17.1 | 23.0 | 35.9 | 5.21 |

  The middle and high bots: 1st in every race, both arms, 5.00 levels. Checked against the probe (written apart,
  in Python): every first-timer cell's 1st within 0.8 points of the probe's own-ladder rule, under the 1.5 points
  three standard errors allow at 20,000 races; the comparison's fail case, the probe's one-chance-a-race rule from
  level 5 (32.2 against 34.8), is 2.6 points off. A race lasts about 5 levels finished, 6 from level 8 in arm A.
- `tools/race_probe.py` removed, replaced by the race batch (it stays in `833828e`).
- Size raised from 2 to 3 chats: the screens' look is a pick round, one chat a pick round (SU-Q383); the hand-over
  plans chat 2 as the sheet and chat 3 as the build. The fresh read of the whole diff comes at the close (Done when 6).

### Chat 2 (2026-12-08, Opus, high)

- Round 1 (TOR-T05-Q12 to Q14): the user brought no references for the race's screens; four race screens from games
  of the genre, found in a market article and viewed in the browser, saved with the user's OK as ref-9 to ref-12
  (git-ignored, listed in `art/references/README.md`); what survives from them; the rivals as alien saucer pilots.
- The sheet, `art/sheets/TOR-T05-race-screens.html` and its PNG (`5393c74`): four parts, three options each, at the
  iPhone 13 in Safari (390 x 664 px), in the page's look (`src/ui/style.css`), with the rulebook's entries per option
  (`web-look`, `web-text`; layout-136, phone-021, content-019, content-168, images-060). Checked in the browser: no
  console errors; the strip's turn read mid-turn (the player at 3, Zib still at 3) and at its end (3, 4, 2, 2, 2).
- Pick round (TOR-T05-Q15 to Q18): H-A, S-A, R-C, L-A, each the recommendation; rules.md section 7 edited with them
  in the same commit (TOR-Q16).

### Chat 3 (2026-12-08, Opus, high)

- Round (TOR-T05-Q19 to Q23, `8989a2b`): the climb on the fail card; a race that ends on a card shows the results
  after the final turn and their button goes on to the next level; the opening win announces the race; the simulated
  line as a note under the goal line on every race screen (the user's addition, read back and confirmed for every
  screen); credits saved for the prize only. rules.md section 7 and a backlog line in the same commit.
- The build (`fc44598`): `src/race/screens.ts` and `race.css` (home card, the climb on the win and fail cards, the
  panel, the results; imports only `./race.ts` and `./race.css`, the import test unchanged and passing); the host in
  `src/main.ts` (store `tor.race.v1`, in memory with `?fresh`; the log with arrays as "a,b,c"; `levelEnded` after the
  level's own event; a tap on the card during the final turn shows the results at once rather than skipping them;
  `?test&raceshift=H` moves the race's clock); `Hud` hands out two places; credits in `save.ts`; `racePrizes` and a
  `bonus` hook on `planPurchases` in `economy.ts`; `tools/race_rates.ts` writes `src/meta/raceTable.ts` from
  `TOR-T05-bite-rates.json`, and the race batch reads through it (from level 5: 34.8 and 26.0, as in chat 1). No quit
  to home exists in play yet, so TOR-T05-Q5's quit has no call site; a later home button sends `levelEnded(level,
  false)`.
- Checks: `npm test` 104 of 104 (the commit message says 107: a slip; 104 is the run's count); each new test failed on
  a scratch copy with its rule broken (race_rates: the expected-upgrade filter, the level gap; racePrizes: the top
  price, the quarter; the bonus). `play_check.mjs` all 40 passed after one fix (the race's event was logged before
  `level_complete`, which the TOR-T10-Q19 check reads by index: the race now follows the level's own event); the two
  new race runs (16 checks) on a scratch build with no climb after a turn and no prize paid: exactly the 4 checks
  those touch failed. By eye at 390 x 664: the opening card, a turn (the player at 0.3 s, the rivals at 0.55, 0.93,
  1.31, 1.69 s), the fail card, home's card, the panel (the duplicate countdown at its top removed), the results for
  1st and 5th; no console errors.
- The price plan with prizes (`node tools/race_prizes.ts`, TOR-T05-Q7): the plan owns all 15 upgrade levels after
  level 18; a racer who takes 1st in every race (a practised player always does) after level 16, ahead by at most 2
  upgrade levels on 8 of 20 levels; 2nd every race after 17, at most 1 ahead; 3rd after 17, at most 1. Hand check:
  race 1 ends after level 6 with 2/1/1 owned, the cheapest next is 170, so 1st pays 170. To the backlog for the shop's
  ticket (TOR-T05-Q7).
- The PC round r1 (the user, Chrome Incognito on the PC, after the preview server was restarted on the same build):
  R1 to R6 and R8 passed (R6: 2nd, +90, race 2 opened and level 6 started); R7 not done as written, its link copied
  with a trailing comma, so `raceshift` read as 0 (the load's events hold no `race_end`, the screenshot shows 23h 58m
  left). Results under the checklist's rows; R7 again in chat 4.
- R7 redone (`?round=t05r1r7`, a new Incognito window, the clean link): home showed "Race over" at once, 1st, +120
  (`race_end`, reason `time`), and the button left home with a new race card. The round passed, Done when 5.

### Chat 4 (2026-12-08, Opus, high)

- The R7 round files' tail (the user played on after chat 3's commit), `d74dc74`.
- Round (TOR-T05-Q24 to Q26): a race with no level played lapses quietly; the results' tap pays and the next win
  opens the next race; a leader who stops playing stays allowed, with a backlog watch line. rules.md section 7 in the
  same commit.
- The build (`36b305b`): `race.ts` `lapse` and `timeUp` (a window's end with `finished` 0 goes back to waiting, a
  `race_end` with reason `lapsed`; a level finished after such a window lapses the race and then counts as played
  while waiting, so a win opens the next race), `collect` replacing `newRace` (pays, back to waiting with the race
  number kept), the waiting state opening `race + 1`; `main.ts` `opened` by a changed race number, `race.home` on the
  test hook, `raceshift` read with `parseFloat` ("24," reads 24, the old code 0); `screens.ts` "Collect N" or
  "Continue", the panel closed when no race runs. Checks: `npm test` 105 of 105; `race_breaks.py` 28 rows, the 4 new
  ones (next race at the tap, race number restarts, a no-play race paid, a lapse eating the level) each failing its
  test; one old test's hand-built state had wins with `finished` 0, given its 3 levels. The play-through 43 of 43
  (a new lapse run; Continue and Collect open no race; level 7's win opens race 2 with the opening card); its 3 race
  runs on a scratch build of the code before the change failed exactly the 4 changed or new checks, the other 16
  passed. The race batch never reaches a window's end, so its numbers stand.
- The fresh read (Done when 6): `checker` on `git diff acd5390..HEAD` (200 KB, round files left out), 110,714 tokens,
  10 findings: 9 true, 8 fixed (`7ecd4ad`), 1 passed on to the user, 1 left. Fixed: `tools/race_prizes.ts` still
  ended races at 6, 11, 16 (since Q25: 6, 12, 18) and priced a prize from the racer's own upgrades, where the game
  prices it from the plan's at the next level (now `expectedUpgrades(level + 1)`); the backlog's figures with it
  (1st every race: all 15 upgrade levels after level 17, not 16; at most 2 ahead on 8 of 20 levels; 2nd after 17, at
  most 1 on 5; 3rd after 18, at most 1 on 2; race 1 still pays 170 at level 6); no test sent a paid place through
  the Race class (with its prizes dropped all 14 race tests passed on a scratch copy; a new test and a
  `race_breaks.py` row, which fails it; `ended()` renamed `notRunning()`); under `&again` the replay came at 1.5 s and
  cleared the results' 2.09 s timer (a scratch run with `&again`: passes on the new build, 2 of 3 fail before the
  fix; added to the play-through); three stale comments (`screens.ts` RaceCalls, `parseState`, `race_rates.ts`'s
  `readRates`). Passed on: `art/references/README.md` names four games as look references in a public file
  (AGENTS.md forbids a studio's game named as the target; these are references, the user decides). Left: a win of the
  last level logs `startLevel` 11 while the player replays 10; only the event field, the chance is clamped (Q8), and
  it is right once the city's rows exist. Checks after: `npm test` 106 of 106; `race_breaks.py` 29 rows, all failing
  their tests.
- The PC round r2 (`docs/sessions/TOR-T05-r2.md`, Q24 and Q25 on the page): `round-checker` run 1 walked R1 to R7
  headless, 9 of 9; 4 findings, 4 fixed (R5's answer after a lost R4, Retry in R3 and R7, a link followed by ";",
  a comment already fixed); run 2 on the fixed rows and `7ecd4ad`: 2 findings, 2 fixed (the play-through's count,
  44 of 44 now; Retry in R1). The user's round (Chrome Incognito on the PC): every row passed; the events show race 1
  lapsed, race 2 opened on level 2's win and ended by time in 1st with 120 paid, race 3 opened on level 4's win.
- TOR-T05-Q27 (the fresh read's passed-on finding): the four race references' games no longer named.
