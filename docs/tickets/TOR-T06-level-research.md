# TOR-T06 Level and progression research: how such games build levels, our 10 rated against it

**Model:** Opus, high effort (TOR-T04-Q23; if the rating finds the level design needs rethinking from the ground
up, the chat says so and the user may move the next chat to Fable). **Size:** 1 chat.
**Depends on:** TOR-T04 (closed: player 1's level times, the bite batch as it stands). **Settles:** what makes a
level sequence in an arcade eat-and-grow game feel designed rather than random, with sources; how our 10 Farm
levels score against that and against the design lenses; a list of level and clock changes for the user to approve,
and the size of the build step that rebuilds the table (TOR-T04-Q20).
**Touches:** `docs/research/level-design.md` (new), this file, its row in `docs/tickets/README.md`,
`docs/design/backlog.md` (ideas that do not make the list). Not `src/sim/levels.ts` or `src/sim/tuning.ts`: the
rebuild is its own build step, so this ticket runs beside TOR-T07 (the tickets index, rule 4).
**Skills:** `design-lenses` (the rating against the pillars and the four books), `balance-check` (reading the bite
batch and the clocks), `mattpocock-skills:research` (sources and labels), `mattpocock-skills:grilling` for the
question round.

## Goal

The user found the levels and the progression "a bit random" in TOR-T04's phone round r2. The round's numbers
agree that something is uneven: the user beat the middle bot on level 1 (7.15 s against 13.6) and was slower on
levels 2 and 3 (12.6 and 9.5 against 7.5; 34.1 and 20.07 against 14.0); level 4 was won with 3.4 s left, level 5
failed once and was then won with 1.28 s left (`docs/sessions/TOR-T04-r2.md`, Results). One bot setting cannot
match that player, so matching the middle bot (TOR-T04-Q3) moves here.

1. **Research:** how arcade and casual mobile games, eat-and-grow games first, build levels and a progression:
   how a level teaches without text, the shape of the difficulty curve (rising, sawtooth with rest levels, a hard
   level before a reward), how tight a clock is and how that changes, when a new kind of thing, size step or goal
   arrives, how many levels a new idea lasts, what makes a level feel authored. Done when (stated at the start of
   the chat, the shared rules' Research): a finite list of these questions, each answered from at least two
   sources or marked NOT FOUND, with a known-gaps list.
2. **Rate** the 10 Farm levels (`src/sim/levels.ts`, rules.md section 5) against the research and with the
   `design-lenses` skill, using the bite batch (`npm run bite -- --fit`), the user's round r2 times and player 1's.
3. **Propose** the changes: per level what it teaches, its clock and target margins, and what changes; the new
   targets for rules.md section 5 (a rule change is a decision with a new id, TOR-Q16); how the middle bot is
   matched to real players; and the size of the rebuild's build step.

## Inputs from player 1 (TOR-T04-Q30, Q31)

TOR-T04's player 1 (`docs/playtests/TOR-T04-player1.md`, the round's file
`docs/sessions/events/2026-12-07T17-01-44_p1_iOS-Safari-26.6.1.json`), a first-time player with no upgrades (the
grey box sells none): level 1 won in 22.72 s (first drag 8.2 s after the game showed), 2 in 8.93, 3 failed once
then won in 26.1, 4 failed 3 times (one barn) then won with 2.42 s left, 5 won with 0.18 s left, 6 in 34.25, 7
failed 6 times (one silo) until the 10 minutes ran out; frustrated at the end. Their words: the saucer "too slow
and didn't feel like piloting a UFO", "Move faster"; "some levels were too hard"; "hard to understand what to
collect", "in the beginning". With no upgrades the low bot wins level 4 27% and level 7 1%, the middle bot 87% and
56% (the bite batch, TOR-T04 chat 6). For this ticket: rate each level with and without upgrades; the landmark
levels (one goal thing in a big world); level 1's teaching (the goal read from the world, not the top bar);
whether the base speed should rise for the feel, knowing every clock refits; player 1 described the game as
"collect items as you go", not growing.

## Done when

- `docs/research/level-design.md` holds the question list, each claim with its source and a label ([V], [S],
  [I], [C], NOT FOUND), and the known-gaps list.
- Each of the 10 levels has a line: what it teaches, its numbers (clock, goal, things, the three bots' win rates and
  times, the real players' times) and how it scores against the research and the lenses.
- The change list went to the user in a grilling round, and the answers are logged here as `TOR-T06-Qn`.
- The rebuild is a ticket (or a TOR-T04-style build step) in the index with its size.

## User steps

The question round; the change list round.

## Decisions

| Id | Decision |
|---|---|

## Handoff

Not started. **Model:** Opus, high effort. Start line: `Read docs/tickets/TOR-T06-level-research.md and do it.`

## Run log
