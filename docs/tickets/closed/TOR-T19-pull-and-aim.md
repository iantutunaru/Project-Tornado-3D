# TOR-T19 Pull and aim: the beam draws things in, as variants the user flies

**Model:** Opus, high effort. **Size:** 2 chats (the variants with their round; the pick built in, its tests and
the read of the diff); 3 (chat 1: the quiet zone came before the PC round); ran 3.
**Depends on:** TOR-T16. **Settles:** the rule by which the beam takes a thing (TOR-Q25), picked by the user from
variants flown on the PC and the iPhone, with the test bot able to play it.
**Touches:** `src/sim/sim.ts`, `src/sim/tuning.ts`, `src/sim/sim.test.ts`, `src/sim/pull.test.ts`, `src/sim/arrow.test.ts`, `src/bot/`, how a pulled and a lifted
thing is drawn in `src/view/scene.ts`, the switch's line in `src/main.ts`, `docs/design/rules.md`,
`docs/sessions/`, `tools/noclock_probe.ts`, this file, its row in `docs/tickets/README.md`. It shares `src/view/scene.ts` with TOR-T14,
TOR-T15 and TOR-T23, so it never runs beside one of them.
**Skills:** `sim-patterns`, `bot-ai`, `design-lenses`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Decided (TOR-Q25): things inside the beam slide to its centre and rise over a time that grows with their size
against the beam; a thing the saucer leaves falls back; small things are still taken in passing. On the way up
things tip, sway and spin, drawn by the view only. Build two to four variants behind a link switch, as TOR-T09
did for the speed, and let the user fly them; keep the pick and remove the rest.

## Facts checked when this ticket was written (2026-12-10)

- Today a thing is lifted in the tick its centre is inside the beam's radius (`src/sim/sim.ts:196`,
  `d2 <= beam * beam`); a too-big one wobbles (`:197` to `:202`).
- The sim's grid of things is built once, on the comment "objects never move until lifted" (`src/sim/sim.ts:62`):
  a pull moves things, so the grid's rule changes.
- The sim's events are `start`, `lift`, `step`, `wobble`, `won`, `failed`; the view draws from them.
- The test bot acts only by a direction and takes things in passing (`src/bot/bot.ts`); it has no notion of
  holding over a thing.
- Every clock was fitted to the old rule. They are refitted once, in TOR-T30; the round here flies with
  `&noclock`.
- TOR-T16's research (`docs/research/genre-feel.md`, questions 1 to 3 and the change list for TOR-T19): the hole
  kind takes a thing once it fits and its centre is near the edge, commits the fall once started (no fall-back
  found in any hole game), and makes big things fall faster than real; pulling what cannot be taken read wrong in
  a rebuild's playtest; things drawn to one spot jam unless they pass through each other. No commercial game's
  take time was found: the variants' times are starting points for flying.

## Done when

1. The variants are on the page behind one switch, each with a test that passes on its rule and fails on the old
   one (a thing left early falls back; a small thing is taken in passing).
2. The user has flown them on the PC and on the iPhone 13 and picked one; the frame bar holds on the phone.
3. The pick is the default, the others are removed, `docs/design/rules.md` section 3 says the rule as built.
4. The test bot wins levels 1 to 10 under the new rule with `&noclock` (the bands are TOR-T30's).
5. `npm test`, `tsc` and the play check pass; the read of the diff is done.

## User steps

A question round (the variants from TOR-T16's change list), one PC round and one phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T19-Q1 | **Three variants by the longest rise: 0.5, 1 and 1.5 s.** A thing's rise time is the longest rise times (its radius over the beam's, against the barn's share at step 5) squared, so a thing of the saucer's own class takes 0.31, 0.51, 0.64, 0.76 and 1.0 of it at steps 1 to 5 and one class smaller 0.10 to 0.36; a straight pass over the beam's centre lasts 0.36 to 0.73 s. Pillar 3; Schell #34 Skill, ch. 12; Sellers ch. 4, "Arousal and Performance" (the 1.5 s end is the watch point). Not taken: a linear curve (small things slower); other times. Question round 1, 2026-12-10, the user's "agreed". |
| TOR-T19-Q2 | **A fourth variant: the 1 s rise with a point of no return at half** (goes past TOR-Q25, TOR-T16-Q5): past half its rise a thing finishes even if the saucer flies off; below half it falls back. Pillar 3; Fullerton ch. 3, "Rules". Not taken: the decided fall-back only. Round 1. |
| TOR-T19-Q3 | **A generous edge in every variant:** the pull starts when a thing's centre is within the beam's radius plus a quarter of its own radius (the three.js rebuild's). Pillar 3; Fullerton ch. 11, "Fun Killers". Not taken: the beam's radius alone. Round 1. |
| TOR-T19-Q4 | **A thing that leaves the beam sinks about 3 times faster than it rose and lands where the slide left it;** a beam that comes back mid-fall picks the rise up from there. Drawn as a drop with a small bounce, unlike a take; its own sound waits for TOR-T26. Pillar 2; Schell #63 Feedback, ch. 15. Round 1. |
| TOR-T19-Q5 | **Things in the beam pass through each other:** no pushing, so a pile never jams. Pillar 3; Fullerton ch. 11, "Fun Killers". Not taken: things that push apart. Round 1. |
| TOR-T19-Q6 | **Too-big things never slide;** today's wobble and yellow stay; a drawn lean toward the beam goes to TOR-T23 (things that react). Pillar 2; Schell ch. 12, "Objects". Not taken: the lean here. Round 1. |
| TOR-T19-Q7 | **A pull upgrade goes to the backlog** (TOR-T16's candidate 8): it would change the price plan TOR-T30's refit rests on. Pillar 4; Fullerton ch. 3, "Resources". Round 1. |
| TOR-T19-Q8 | **One drawn look for all variants, and a blind round.** On the way up a thing tips, sways and spins, a bigger one turning slower; at the top it shrinks into the saucer in about 0.15 s (today's whole lift is 0.45 s). Links A to D in a shuffled order fixed in the code, named after the pick; level 1 and level 6 with `&noclock`; the PC round first, then the phone round on the pick and the runner-up. Pillar 3; Schell #34 Skill, ch. 12. Round 1. |
| TOR-T19-Q9 | **The test bot holds still** (a release) over a thing it can take whose rise is not done, until it is taken or the bot lets go of it; the high bot's flights count only what a flight takes in passing; the low bot's slow thinks make it hold late and overshoot. Pillar 3; Schell #29 Secrets, ch. 12: it reads only the rise it can see. Round 1. |
| TOR-T19-Q10 | **The pick: D, r05 (the longest rise 0.5 s, the generous edge, the slide, the fall-back, no point of no return); no runner-up.** The other three and the past-half finish are removed; the phone round flies D alone (narrows TOR-T19-Q8's pick and runner-up). Round 1 on the PC (`docs/sessions/TOR-T19-r1.md`): D "just right" on level 1 and "perfect" on level 6, C too slow, A and B slow; a drop felt like the player's own miss. Pillar 3; Schell #34 Skill, ch. 12. Question round 2, 2026-12-10, the user's "agreed". |
| TOR-T19-Q11 | **The remark "with a hole, things just fall in, we must do something similar" is a hypothesis for the phone round, not a change:** D stays as it is, and a row asks whether things fell in or had to be worked for; "worked for" puts a wider pull start (half the thing's radius past the beam, not a quarter) into a fix round. Pillar 3; Fullerton ch. 11, "Fun Killers". Question round 2, the user's "agreed". |

## Handoff

Done; closed in chat 3 (2026-12-10). Nothing is left open: the game's pull is D, r05 (TOR-T19-Q10), `rules.md`
section 3 says it as built, the test bot wins levels 1 to 10 under it with `&noclock`, and the read's findings are
fixed. Things caught mid-rise at a level's end are a backlog line offered to TOR-T23 (`docs/design/backlog.md`).
The clocks are refitted to the new rule in TOR-T30. Next: TOR-T20 (scale, sheds and bumping), now ready.

## Run log

### Chat 1, 2026-12-10 (Opus, high)

- **Start:** model and effort matched the header; the ticket's facts held against the code (the wobble's line
  number corrected, `:197` to `:202`).
- **Question round 1:** nine questions, all as recommended (TOR-T19-Q1 to Q9); the pull upgrade and the lean to the
  backlog.
- **Build (3ef886b):** `Pull` and `PULLS` in `tuning.ts` (`off`, the default, is the old rule); the rise, slide,
  fall-back, commit and the moving grid in `sim.ts`, with a `drop` event and the previous place and rise for the
  view; the bot's hold (0.25 s and more), rise time in its target cost, plan 2 counting only what a flight takes in
  passing; the view's tip, sway, spin, 0.15 s take and bounce; `?pull=A..D` in `main.ts`, logged on `level_start`.
- **Checks:** `src/sim/pull.test.ts` (9 tests) and the bot's hold test pass; each fails on a mutated copy of the
  sim or bot in the scratch folder (10 sim mutants: the variants turned into `off`, too-big things pulled, a linear
  curve, no previous-place snapshot, a sinking thing that slides, no commit, one take a tick, no edge, no slide; one
  bot mutant: no hold): every mutant caught, the unmutated copy passes. The bite batch at 30 seeds with the default
  is byte-identical before and after (the sim change, then the bot change); the compare's fail case was not run
  (not shown to fail). Headless shots (`shot.mjs`) on level 6, pull A, staged at step 5: the barn rises and tips
  under the saucer, then the win card.
- **No-clock probe** (`node tools/noclock_probe.ts <variant> 20`, seeds 1 to 20, expected upgrades): every bot wins
  levels 1 to 10 under every variant. Median seconds, low / mid / high, on levels 1, 6 and 10: `off` 6.3/5.2/4.6,
  33.6/25.5/26.7, 34.3/24.9/23.4; r05 6.4/5.5/4.2, 41.5/29.7/31.2, 39.1/29.4/29.8; r10 9.1/7.8/8.9,
  60.4/37.6/42.8, 113.4/34.6/38.6; r15 69.1/9.6/9.8, 107.0/46.0/53.4, 300.9/43.6/50.1; r10c 8.4/8.1/8.9,
  48.8/37.6/42.4, 46.4/34.6/37.7. Longest single runs: high on level 9 271 s (r10), 411 s (r10c), 216 s (r15);
  low on r15 up to 883 s (level 10). The two faults are in the hand-over.
- **Peak context:** about 270k (the quiet zone came during the bot probe).

### Chat 2, 2026-12-10 (Opus, high)

- **Start:** model and effort matched the header.
- **PC round** (`docs/sessions/TOR-T19-r1.md`, b72af09; two round checks, 10 and 5 found, all fixed): C (r10) too
  slow on level 6, A (r15) better but missing the feel of things falling into a hole, D (r05) just right and
  perfect, B (r10c) a bit slow; a drop felt like the player's own miss. Every run won; level 6 times C 52.7, A 61.9,
  D 35.4, B 35.6 s.
- **Question round 2:** TOR-T19-Q10 (D, no runner-up), Q11 (the hole remark a phone-round question).
- **Build (dbbce2f):** `TUNING.pull` the pick, `PULLS`, `PULL_LINKS`, `?pull=` and the past-half finish removed;
  tests for the pick and two slower rises with the old rule as a test-local contrast; a no-point-of-no-return test;
  three step-up tests wait for the step (the crops rise over a few ticks). Checks: `npm test` 194, tsc 0; mutants in
  a scratch copy (the finish put back: 1 fails; the old rule as the default: 6 fail); `play_check` 44 of 44.
  `tools/noclock_probe.ts` fixed (8 tsc errors from dynamic imports; static imports, the same output) and now runs
  the game's pull: 20 seeds, every bot wins levels 1 to 10 (Done when 4); medians low/mid/high L1 6.4/5.5/4.2, L6
  41.5/29.7/31.2, L10 39.1/29.4/29.8 s; longest 52.5 s (low, level 9). Chat 1's two bot faults do not show under r05.
- **Phone round** (`docs/sessions/TOR-T19-r2.md`, 8670a12, one round check, 3 found, 3 fixed; results c5cba23): level
  1 "excellent", level 6 "right", R4 "worked well", read back as "fell in": no change. The frame bar on level 10:
  Chrome 5 of 5 tries after the first, Safari 4 of 5, the miss a 239 ms frame at the first touch's sound start (as in
  TOR-T15). Done when 2 met.
- **Read of the diff** (`checker`, 97k tokens, `git diff 92997b9..HEAD -- src tools`): 9 findings; 5 true and fixed
  in chat 2 (the probe's README line, a stale comment in `tuning.ts`, `main.ts`' redundant `tuning: TUNING` and its
  import, a nested spread, a comment's tick arithmetic); 3 left for chat 3 unchecked (the bot's two hold tests, the
  missing Q4 tests, the view's dead code); 1 to the backlog (things in the air under the win card). The coordinator
  runs the full check.
- **Peak context:** about 270k (the quiet zone came with the read's findings).

### Chat 3, 2026-12-10 (Opus, high)

- **Start:** model and effort matched the header. `noclock_probe 20` reproduced chat 2's table exactly before any
  change.
- **Finding 1, true** (d6e24ca): the bot's hold stopped for any rising thing of 0.25 s or more (at step 2 the crate's
  0.2528 s, so it stood still over things a pass takes), while plan 2 used a centre-pass test and the sweep a chord
  test of its own. Now one function, `takenInPassing` in `src/bot/bot.ts`: the rest of a thing's rise against the
  metres of the saucer's straight line inside its reach, from where the saucer is (the slide left out, so it errs
  toward a hold); the hold uses the saucer's last motion, and a saucer standing still stays held. `HOLD_SECONDS`
  gone. The probe, 20 seeds: every bot wins levels 1 to 10; medians low/mid/high L1 6.4/5.6/4.3, L6 39.5/28.9/27.2,
  L10 38.7/28.0/26.5 s (before 41.5/29.7/31.2 on L6, 39.1/29.4/29.8 on L10); longest 49.4 s (low, level 9). Ticks
  standing still with something rising, levels 1 to 10, 10 seeds: 0.6/1.1/1.4% against 2.7/5.7/13.5% before (a
  scratch count, `holds.ts`). Two bot tests at the game's pull: a crate on the flight taken with no stop; one 1.85 m
  beside it held for and taken.
- **Finding 2, true:** two tests in `src/sim/pull.test.ts`, the sink rate (3 shares a tick against 1) and a beam
  back mid-fall (the rise goes on from where it was).
- **Mutants** (a scratch copy of `src` and `package.json`, the four sim and bot test files): the old bot fails only
  the no-stop test; a bot that never holds fails the off-line hold test and chat 2's 1.5 s hold test; `fall: 1`
  fails only the sink-rate test; a rise that restarts on return fails only the mid-fall test.
- **Finding 3, partly true:** the `lifts` branch, `LIFT_SECONDS` and `place`'s pull arguments were dead (no page
  sets the rise to 0) and are removed. The wobble's `sim.rise > 0` guard is live and stays: a thing that wobbled
  as too big just before a step up can start rising within the wobble's 0.35 s, and the guard keeps the wobble from
  drawing it on the ground. Shots of the staged take on level 6 (`?test&level=6&noclock&fresh&stage=1.2,-12,5&live`,
  a burst every ~80 ms from ready, since the take is over before a plain `shot.mjs` lands): the barn rises and tips
  the same before and after.
- **Finding 4:** a backlog line (things in the air at a level's end; not one line, the end needs a look of its own).
- **Checks:** the ticket's and the view's tests 138 of 138, tsc 0, build, `play_check` 44 of 44.
- **Read of the fixes** (`checker`, 75k tokens, `git diff a82aa31..d6e24ca`): 6 findings; 5 true and fixed here, 1
  read as no change:
  1. The hold now differs from TOR-T19-Q9's words ("holds still over a thing it can take whose rise is not done"):
     **no change, read as within Q9** and put to the user through the coordinator. The hold never covered every
     rising thing: chat 1 built it with a threshold called a starting guess, and Q9 itself counts what a flight takes
     in passing. The test only decides which things need a hold: those a straight pass would drop. The user may
     reopen it.
  2. True: the hold judged the heading the bot came in on, then the think chose a new one and flew it unchecked for
     up to 40 ticks. The hold now sits in `steer`, against the heading just chosen; a test (a bot thinking every 10
     ticks turns back for its next crop with a crate rising beside it) fails on the d6e24ca bot and passes now.
  3. True: the hold tests counted standing still after the take (`rise` stays 1 on a lifted thing); now
     `alive && rise > 0`.
  4. and 5. True, comments: the sweep's line from the saucer on (less for a thing beside or behind the start; the
     line runs on past the flight's end), and plan 2's hold, which under r05 counts only for a target already in
     reach.
  6. True: plans 0 and 1 still charged every target its whole rise; now only where a flight straight at it would not
     take it (`takenInPassing`, so the cost is 0 for almost every target under r05). Measured by the probe below, no
     test of its own (not shown to fail).
  After the fixes: the four sim and bot test files 45 of 45, the view's and tools' tests 94 of 94, tsc 0; mutants
  again (the a82aa31 bot fails only the no-stop test, a bot that never holds the three hold tests, the d6e24ca bot
  only the turn-back test, `fall: 1` and the restarting rise only their own); the probe, 20 seeds: every bot wins
  levels 1 to 10, medians low/mid/high L1 6.8/5.6/4.3, L6 37.7/28.3/26.6, L10 37.9/28.8/25.4 s, longest 46.5 s (low,
  level 6); standing still with something rising 0.6/1.4/0.8%.
  Build and `play_check` 44 of 44 again.
- **Close:** TOR-T20 marked ready (its last dependency); `metrics.md` rewritten by `usage.py table --write`; the
  Durations line in `AGENTS.md`. Numbers (usage.py, at the close): chat 1 23 work minutes, peak 275k, $6.60; chat 2
  21 and 40 minutes (two sessions), peak 275k, $14.40; chat 3 20 minutes and peak context 232k so far, $6.60 so far.
  The coordinator's own chat (9497fe07) is counted under TOR-T19 by its title; it is the coordinator's, not this
  ticket's. Helpers: the `checker`'s read, 75k tokens.
