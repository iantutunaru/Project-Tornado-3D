# TOR-T17 Map research: placement rules from real farms, villages and towns

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** none. **Settles:** why today's levels read as "a random blob of plots", and the placement rules
for the Farm, a village and the town, measured on real places; a change list for TOR-T21 and the town's patch
design for TOR-T22.
**Touches:** `docs/research/map-rules.md` (new), a pointer line in `docs/research/layout.md`, `art/sheets/` (the
levels' top-down shots), this file, its row in `docs/tickets/README.md`.
**Skills:** `design-lenses`, `mattpocock-skills:grilling` for the question round, `anthropic-skills:built-in-browser`
before the first map is opened.

## Goal

The user (the planning chat, 2026-12-10): "refine the map, currently the don't look like real farms and villages,
just looks like a random blob of plots", and: "the farm, village and city layout can take inspiration from Google
Maps. Open a couple American cities, villages or farms where UFO culture is strong, scan their layouts to make
rules and then remake the levels" (TOR-Q30).

1. **Diagnose first.** The complaint is a hypothesis. Put each Farm level's layout from above
   (`tools/layout_print.ts`, or a top-down shot of the page) beside real farms and say what differs: how fields
   share edges, how roads run, where buildings stand against the road, what fills the ground between.
2. **Read real places.** Farms, a village and a small town in the United States where UFO culture is strong. The
   chat proposes the places, each with a source for its UFO fame, and the user confirms them before they are read.
3. **Measure, then write rules.** For each kind of place: road pattern and spacing, plot sizes and shapes, how
   plots meet, where houses, barns and shops stand, what sits at a crossing, the edge of the settled ground.
   Each rule names the places it was measured on and the numbers.
4. **Turn the rules into this game's terms:** patches, lanes and rings (`src/sim/place.ts`, `src/sim/roads.ts`;
   TOR-T08's patch design in `docs/research/layout.md`), with the rules that must hold for play: goals in sight,
   the landmark up the screen, small things near the start (TOR-T06, TOR-T08).

## Facts checked when this ticket was written (2026-12-10)

- TOR-T08 already researched farm and town layouts (`docs/research/layout.md`) and TOR-T10 and TOR-T12 built its
  patch design; the user still sees a blob, so what is missing is not known.
- Map pictures are someone else's: none goes into the repo. The rules, the measurements and the places' names do.
  Whether open map data (OpenStreetMap) gives the measurements more exactly than reading a map by eye is this
  chat's first technical question.
- `tools/synty_demo/` holds scripts that read Synty's own demo scene's layout (TOR-T12): a second reference.

## Done when

1. `docs/research/map-rules.md` holds the diagnosis, the places with their sources, the measured rules with
   labels, and its known gaps.
2. A change list for TOR-T21 (the Farm's ten levels) and a patch design for the town (TOR-T22), each rule with
   its pillar and lens, put to the user in a round.
3. The user has seen today's levels from above beside the rules' sketch of the rebuilt ones (a look is decided on
   something seen).

## User steps

Confirm the places; a question round on the change list; a look at the sheet.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
