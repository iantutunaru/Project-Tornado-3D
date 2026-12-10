# TOR-T19 Pull and aim: the beam draws things in, as variants the user flies

**Model:** Opus, high effort. **Size:** 2 chats (the variants with their round; the pick built in, its tests and
the read of the diff); 3 (chat 1: the quiet zone came before the PC round).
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

**Done (chats 1 and 2):** the PC round and the phone round; D (r05) picked and built as the game's pull (dbbce2f,
TOR-T19-Q10), the other variants removed, rules.md section 3 rewritten; the hole remark tested on the phone and
settled as no change (TOR-T19-Q11). Done when 1 to 4 are met (numbers in the run log); the read of the diff is done,
its fixes are left.

**Left, chat 3: fix the read's true findings, then close.** Not yet checked against the code: 2, 3 and 5.
1. **The bot's two tests of "needs a hold"** (`src/bot/bot.ts`): the hold stops for any rising thing with
   `riseTime >= HOLD_SECONDS` (0.25 s; at step 2 the own-class rise is 0.2528 s, so it hinges on 0.003 s), while plan
   2 counts a hold only when `rise * speed > 2 * pullReach` (never true under r05: a straight pass is always longer).
   One shared test both places use; the lead: the geometric one (a pass through the centre cannot finish it), which
   means the game's bots will rarely hold. Measure with `node tools/noclock_probe.ts 20` before and after
   (before: chat 2's table in the run log), and add a hold test at the game's tuning.
2. **Tests for TOR-T19-Q4's numbers** (`src/sim/pull.test.ts`): none brings the beam back mid-fall (the rise picks up
   from there) and none reads the sink rate (`fall: 1` would pass). Add both, each shown to fail on its mutant in a
   scratch copy of `src/` (the chat-2 mutant script, its `mut.py` pattern: copy `src` and `package.json`, run
   `node --test src/sim/pull.test.ts src/sim/sim.test.ts src/sim/arrow.test.ts src/bot/bot.test.ts`; the view's tests
   fail in a copy, leave them out).
3. **Dead code of the old rule in the view** (`src/view/scene.ts`): `pulled = ...pull.rise > 0` and the `lifts`
   branch with `LIFT_SECONDS` (the game's rise is never 0 now); `|| sim.rise[a.i] > 0` on wobbles (too-big things
   never rise). Remove; a headless shot of a take on level 6 (`shot.mjs`, the staged link below) before and after.
4. **Backlog note, not a fix:** things still rising at a win or a fail stay in the air under the card, swaying (the
   sim stops updating). Into `docs/design/backlog.md` with its cost (a part of a chat), unless chat 3 finds it a
   one-line view change.

Then: `npm test`, `tsc`, a build and `play_check` (44); the read of the fixes' diff (a fresh `checker`); the
ticket's close: the run log, the row in `docs/tickets/README.md` to done, `usage.py table --write`, the ticket to
`closed/`. Fixed in chat 2 from the read: the probe's README line, `tuning.ts`' `beamRadius` comment, `main.ts` back
to its pre-ticket line, a nested spread and a comment's tick arithmetic in `pull.test.ts` (60 ticks a second).

**Gotchas:** the browser pane is hidden, so the page draws no frames there: use `shot.mjs` (headless). A staged
shot: `?test&level=6&noclock&fresh&stage=1.2,-12,5&live` puts the saucer at step 5 by the barn. Headless Chrome
refuses 4443's certificate: check phone links over `http://192.168.10.18:4180` (same `index.html`).

**Start line:** **Model:** Opus, high effort. `Read docs/tickets/TOR-T19-pull-and-aim.md and do it.`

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
