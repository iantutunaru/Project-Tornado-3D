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

**Done (chat 1):** question round 1 (TOR-T19-Q1 to Q9); the four variants built and checked (3ef886b), the old rule
still the default; `tools/noclock_probe.ts`. Nothing is flown yet.

**Left, chat 2: the PC round, then the phone round** (the code profile caps a chat at two rounds).
- The variants: `?pull=A..D`, blind, `PULL_LINKS` in `src/main.ts`: A r15, B r10c, C r10, D r05 (fixed before the
  round, named to the user only after the pick). No `?pull`: the old rule. Names and numbers: `PULLS` in
  `src/sim/tuning.ts`; the rules in `src/sim/sim.ts`' header and `update`.
- Write `docs/sessions/TOR-T19-r1.md` (guided-session, its round check): the production build on `tor-preview`
  (4180), `ready_check` and `play_check` first; per link A to D, level 1 until the win, then level 6 until the barn,
  `&noclock&again&round=t19-<letter>`. Ask per link: level 1, small things `easy` or `fiddly`; level 6, the big takes
  `too slow`, `right` or `too quick`, and whether a thing that fell back read as your own miss. Then the pick and a
  runner-up, and anything odd. The phone round flies the pick and the runner-up (TOR-T19-Q8), frame bar read from
  the events files (`fps_read.py`).
- **Tell the user in the round's message (a correction to question round 1's Q1 text):** at the 1.5 s rise, step 1's
  farmers need a short hold too (0.46 s against a 0.36 s pass), not only from step 2 up.

**Then (chat 2 or 3):** the pick as the default (`TUNING.pull`), the other variants, `PULLS`' extra entries and
`PULL_LINKS` removed, the tests kept for the pick and `off` dropped or kept as the old-rule contrast; rules.md
section 3 rewritten; the bot fixed (below) and Done when 4 measured with `node tools/noclock_probe.ts <pick>`;
`play_check`; the read of the diff (`git diff 92997b9..HEAD`, the code and `tools/noclock_probe.ts`).

**Bot faults found (chat 1's probe, 20 seeds, no clock; numbers in the run log):**
1. The low bot under r15 takes 70 to 300 s medians: it overshoots a target that needs a hold (it thinks every
   40 ticks, so it is 4 m past before it sees the thing rise), flies back, and the thing has sunk. Lead: let the bot
   stop when it arrives at a target it has chosen that needs a hold (anticipation, checked every tick), keeping
   its noise; measure on the pick only.
2. The high bot on level 9 under r10: seeds 3 and 1 take 271 and 161 s (`probe` below). Not read yet: trace it with a
   line a second (the chat-1 scratch probe printed time, place, step, fill, goal, target, rising count) and place
   the fault in a layer (bot-ai).

**Gotchas:** the browser pane is hidden in this app, so the page draws no frames there: use `shot.mjs` (headless) for
pictures. A staged shot: `?test&level=6&noclock&pull=A&fresh&stage=1.2,-12,5&live` puts the saucer at step 5 by the
barn; the barn is taken about 1.5 s after the models are in.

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
