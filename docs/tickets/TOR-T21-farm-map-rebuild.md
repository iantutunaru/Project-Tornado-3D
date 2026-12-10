# TOR-T21 The Farm's map rebuilt from the measured rules

**Model:** Opus, high effort. **Size:** 3 chats (the placement rules in code with a top-down sheet; the ten rows
rebuilt with their round; the read of the diff and the close).
**Depends on:** TOR-T17 (the rules), TOR-T20 (the sizes and what blocks). **Settles:** the Farm's ten levels laid
out by TOR-T17's rules, so they read as farms and a village, with the rules of play kept.
**Touches:** `src/sim/place.ts`, `src/sim/roads.ts`, their tests, the rows' patches in `src/sim/levels.ts`, the
view's files that read the layout (`src/view/groundPaint.ts`, `fields.ts`, `wear.ts`, `dressing.ts`, `scenery.ts`,
`spots.ts`, `thinning.ts`), `src/sim/turn.ts` (moved from the view by TOR-T20), `tools/layout_print.ts`, `tools/row_search.ts`, `art/sheets/`,
`docs/design/rules.md`, `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It stays out of
`src/view/scene.ts`; if a change there cannot be avoided, it never runs beside TOR-T14, TOR-T15 or TOR-T23.
**Skills:** `design-lenses`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Rebuild how the Farm's levels are laid out from `docs/research/map-rules.md` (TOR-T17, TOR-Q30), keeping what
play needs: goals in sight on the teaching levels, the landmark up the screen in the first screen, small things
near the start, the edge arrow (TOR-T06, TOR-T08, TOR-T10).

## Facts checked when this ticket was written (2026-12-10)

- `docs/research/map-rules.md` holds farm figures that a script bug inflated; the corrected ones are in the
  tickets index's Notes ("The farms' OSM numbers"). This ticket's first chat writes them into `map-rules.md` before
  it builds from it (TOR-Q38).
- A level is a table row of patches (`src/sim/levels.ts`, `PatchSpec`: `field`, `fencedField`, `yard`,
  `machineYard`, `housePlot`, `greenhouseRow`, `farmstead`) placed by `src/sim/place.ts` (599 lines) with lanes
  from `src/sim/roads.ts` (317 lines).
- A row whose lanes cannot hold its lane things fails in `levelLayout` (TOR-T12 chat 27).
- The rules to build are `docs/research/map-rules.md`, "The rules in game terms", as decided in TOR-T17-Q3 to Q8;
  its round watches whether a player tries to lift a painted field (TOR-T17-Q5).
- The clocks are refitted once, in TOR-T30: this ticket's rounds fly with `&noclock`, and its Done when asks only
  that the bots can win.
- From TOR-T20's close: the patch sizes and spacings in `docs/research/layout.md` (its `objRadius`, 'What the code
  allows' and 'The Farm's patch library') are from before scale C; the sizes are `kindRadius` in `src/sim/tuning.ts`
  and each template in `src/sim/place.ts` works its spots out from them (`apart`, `corner`; `templates.test.ts` finds
  overlaps). Buildings block: a gap narrower than the saucer's disc is closed, also between a wall and the world's edge.

## Done when

1. The placement rules from TOR-T17 are in code, each with a test on a hand-made row (a pass case, and a fail
   case on the old placement).
2. A sheet shows the ten levels from above, old beside new, and the user has picked (a look is decided on
   something seen).
3. Each level still meets its rules of play (the sight tests pass; the landmark levels show the landmark in the
   first screen).
4. The test bots win levels 1 to 10 with `&noclock`; the frame bar holds on the iPhone 13 on the heaviest level.
5. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round, the sheet's pick, one phone round.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
