# TOR-T05 The race: its own module, rivals from the bot's win rates, the A/B setting

**Model:** Opus, high effort. **Size:** 2 chats: (1) the question round, the module with its tests and the
import test, the race batch; (2) the screens hooked into the game, the race's events on the game's log with the
A/B arm, the PC round.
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
   and the prize; a new race starts on one tap; the state survives a save and load; the arm changes the pace;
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

## Handoff

Not started. **Model:** Opus, high effort.

`Read docs/tickets/TOR-T05-race.md and do it.`

## Run log
