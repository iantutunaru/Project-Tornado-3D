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

## Handoff

## Run log
