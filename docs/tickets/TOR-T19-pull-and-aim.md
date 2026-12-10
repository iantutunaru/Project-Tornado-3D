# TOR-T19 Pull and aim: the beam draws things in, as variants the user flies

**Model:** Opus, high effort. **Size:** 2 chats (the variants with their round; the pick built in, its tests and
the read of the diff).
**Depends on:** TOR-T16. **Settles:** the rule by which the beam takes a thing (TOR-Q25), picked by the user from
variants flown on the PC and the iPhone, with the test bot able to play it.
**Touches:** `src/sim/sim.ts`, `src/sim/tuning.ts`, `src/sim/sim.test.ts`, `src/bot/`, how a pulled and a lifted
thing is drawn in `src/view/scene.ts`, the switch's line in `src/main.ts`, `docs/design/rules.md`,
`docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares `src/view/scene.ts` with TOR-T14,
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

## Handoff

## Run log
