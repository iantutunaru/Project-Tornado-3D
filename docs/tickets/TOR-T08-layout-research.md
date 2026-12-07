# TOR-T08 Layout research: how farms, towns and suburbs are laid out, and how games turn that into levels

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** TOR-T06 (closed: the decisions TOR-T06-Q5, Q10, Q15). **Settles:** the patch design the table
rebuild (TOR-T10) builds: which patches the Farm's placement script lays down, what each holds, how big it is, where
it sits from the start, and the rules that put small patches near the start, bigger ones further out and the
landmark in sight; a first draft of the city's patches for levels 11 to 20.
**Touches:** `docs/research/layout.md` (new), this file, its row in `docs/tickets/README.md`,
`docs/design/backlog.md`. Docs only: it runs beside TOR-T07 (the tickets index, rule 4).
**Skills:** `mattpocock-skills:research` (sources and labels), `design-lenses` (readability: the layout read at a
glance), `mattpocock-skills:grilling` for the question round.

## Goal

TOR-T06 found every level an even random scatter with nothing that belongs together (`src/sim/place.ts`; the
ratings in `docs/research/level-design.md`), and the user picked levels built from patches (TOR-T06-Q5) resting on
research into how real places are laid out (TOR-T06-Q10, Q15: farms too, since the Farm's patches wait on it).

1. **Research**, with a finite question list stated at the chat's start (the shared rules, "Research"), each
   question from at least two sources or NOT FOUND, and a known-gaps list:
   - How a farm is laid out: the farmstead (house, barn, sheds, yard), fields and their shapes, lanes, fences, where
     the barn and the silo stand, how far apart things are.
   - How a town and a suburb are laid out: streets and blocks, the centre and its landmark (city hall, church),
     districts, lot sizes, how density falls from centre to edge.
   - How games turn a real layout into levels: eat-and-grow games first (Katamari's scope from house to town to world,
     Hole.io's city maps, its park of small things), then others; how a layout leads the player from small to big,
     and how a landmark is kept in sight.
2. **Design the patches** for the Farm: each patch's kinds (from `src/sim/kinds.ts`), counts, footprint, and its
   ring from the start; the rules the placement script follows (small near the start, a trail of ever bigger
   things to the landmark, goal things in the first screen where TOR-T06-Q6 asks); and a first draft for the city.
3. **Question round** on the patch design; the answers logged here as `TOR-T08-Qn`.

## Facts checked when this ticket was written (2026-12-07)

- The placement script (`src/sim/place.ts`) places each kind's clusters at a random angle and distance, by size class
  rings (`MIN_FROM_START` 0.12 to 0.6 of the half width) and a row's `far` kinds from 0.55; clusters of 1 to 8
  (`kinds.ts`).
- The view shows 9, 13, 19, 28 and 38 m at steps 1 to 5 (`src/sim/tuning.ts` `viewRadius`).
- The new Farm order and roles: rules.md section 5, "The Farm's level list" (TOR-T06-Q12).

## Done when

- `docs/research/layout.md` holds the question list, each claim with its source and label, the known-gaps list, and
  the patch design (Farm in full, city as a draft) in a form TOR-T10 can build from.
- The patch design went to the user in a grilling round, and the answers are logged here.
- TOR-T10's facts are updated with the patch design's file and section.

## User steps

The question round on the patch design.

## Decisions

| Id | Decision |
|---|---|

## Handoff

Not started. **Model:** Opus, high effort. Start line: `Read docs/tickets/TOR-T08-layout-research.md and do it.`

## Run log
