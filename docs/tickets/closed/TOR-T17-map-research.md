# TOR-T17 Map research: placement rules from real farms, villages and towns

**Model:** Opus, high effort. **Size:** 1 chat; 2 (chat 1); ran 2. **Status:** done (2026-12-10).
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
| TOR-T17-Q1 | **The places** (the user: "agreed"): farms round Elmwood, Wisconsin (dairy, UFO Days since 1978) and round Kelly, Kentucky (crop farms, the 1955 Sutton farm encounter); the villages Elmwood and Kelly; the towns Roswell, New Mexico (1947, the UFO Museum on Main Street) and McMinnville, Oregon (the 1950 Trent photographs, its UFO festival). Two places a kind, so each rule rests on two. Pillar 2; Rogers lvl 9, zones: Wisconsin's red barn and silo are what the Synty Farm pack shows. Not taken: Kecksburg, Pennsylvania; Belleville or Dundee, Wisconsin. |
| TOR-T17-Q2 | **How they are measured** (the user: "A + B"): the satellite map read by eye in the app's browser pane, measured from pixels at a known zoom (A), and the four states' OpenStreetMap extracts from Geofabrik read by a script for roads and buildings (B; 297, 156, 137 and 256 MB, kept in the scratch folder). Map pictures and the extracts stay out of the repo; the rules, numbers and place names go in. No lens bites: a technical question. |
| TOR-T17-Q3 | **The scale** (the user: "A"): buildings, yards and the farmstead keep one scale (about a third of real today, whatever TOR-T20 sets); fields shrink to about a sixth (strips 8 to 12 m wide, up to 20 m deep); the empty distance between holdings shrinks most (5 to 34 m against 270 to 300 m real); a level shows one road crossing at most. Not taken: everything at a third (worlds about three times wider), today's small fields. Pillar 1; Schell #84 The World, ch. 19; Schell ch. 21, "Organizing Your Game Space". |
| TOR-T17-Q4 | **Roads first, plots along them** (the user: "agreed"): M1 and M2 in `map-rules.md`: road A across the screen at the start, road B up the screen on worlds of about 90 m and more (one crossing), straight edge to edge with no stubs; every patch but the fields fronts a road, square to it, in holdings that share sides with 0.5 m between, the smaller patch toward the start, beyond its ring's inner edge. Not taken: the ring scatter with straightened lanes. Pillar 2; Schell ch. 21 (points in space against divided space along a line); Rogers lvl 9, zones and breadcrumbs. |
| TOR-T17-Q5 | **Fields fill the land** (the user: "agreed"): M3: field strips tile every road's frontage that is left, two tiers deep; the row's own fields (its crops, farmers and buckets) are those nearest the start; the rest are painted fields with nothing to lift, drawn flat so they read as ground while the liftable crops stand as models; the growth budget and goal counts stay the row's. TOR-T21's phone round watches whether a player tries to lift a painted field. Not taken: every field full of crops (several times the things, the frame cost, the clocks). Pillar 2; G1 (Takahashi on filled space); Sellers ch. 8, "Providing Feedback". |
| TOR-T17-Q6 | **Woods fill the rest, the edge sharp** (the user: "agreed"): M4, M5, M7: woods with ponds on the ground no field or plot takes and along the world's edge, a windbreak behind the farmstead, no open grass; fence lines and hedges, not a 2 m grass gap, are the edge between plots; how dense the woods may be is the frame bar's on the iPhone 13 (TOR-T21). Pillar 2; Lynch's edges and districts (G5); Rogers lvl 9, zones. |
| TOR-T17-Q7 | **The town's patch design for TOR-T22** (the user: "agreed"): as in `map-rules.md`: streets first on a grid, blocks about 30 by 30 to 45 m, houses every 7 to 8 m along each block face; the main street up the screen from a park at the town's edge to the square, shops wall to wall for two or three blocks before it; the landmark alone on its block at the end of the main street; industry by a railway if Mini City has the models; curving streets at the newer edge. Pillar 1; `layout.md` T2, G2; Schell ch. 21, "A Word about Landmarks". |
| TOR-T17-Q8 | **The sketch's look** (the user: "yes, looks much better"): the sketch (`art/sheets/TOR-T17-today-and-sketch.png`) reads as farms and a hamlet; it sets the direction, and TOR-T21's own old-beside-new sheet decides the look. Pillar 2; Rogers lvl 9, zones. |

## Handoff

Done; closed in chat 2 (2026-12-10). Nothing is left open. TOR-T21 and TOR-T22 build from
`docs/research/map-rules.md` ("The rules in game terms") and TOR-T17-Q3 to Q8 above.

## Run log

**Chat 1 (2026-12-10, Opus, high; under the coordinator of TOR-T16, T17, T18, T15).**

- The ten Farm layouts drawn from above from `layout()` (a scratch script; patches by type, lanes, things by size
  class) and measured: the patches cover 12 to 24% of the world square and 25 to 44% of the box round the patches
  themselves; the median gap from a patch to its nearest neighbour is 2.1 to 4.4 m, and only 1 to 15 pairs of
  patches face each other across 3 m or less along a shared side; the roads are 34 to 438 m of short runs with 3 to
  27 dead ends a level (a stub to each plot's front). Read on the drawings: the patches sit in a ring round the start
  at random angles, each turned to face the start, with open grass to the world's edge.
- Open map data: overpass-api.de answers that this machine's queries are permanently banned (not worked round); the
  kumi.systems and private.coffee mirrors returned errors as web pages; one earlier answer for Kecksburg, PA counted
  165 roads, 30 buildings and no farmland within 3 km. The method goes to the user in round 1.
- Round 1: TOR-T17-Q1 (the places) and Q2 (satellite by eye and the OSM extracts). The four extracts downloaded
  from Geofabrik (846 MB in all, about 20 minutes) into the scratch folder; pyosmium installed.
- Satellite reads (Google Maps in the pane, optional cookies declined): Elmwood's farmland, village and one
  farmstead up close; Kelly's hamlet, fields and a farmstead; Roswell's and McMinnville's grids. OSM: Elmwood and
  Kelly measured (roads, the few buildings, land use). Synty's demo scene parsed again and plotted.
- `docs/research/map-rules.md` written (the diagnosis, the places, the measurements, rules 1 to 7 in real terms,
  the gaps); a pointer at the top of `layout.md`; `art/sheets/TOR-T17-today.png`. A helper checked the five
  Wikipedia pages (95,815 tokens). Peak context about 300k; stopped at the quiet zone, the hand-over above.
  68 wall minutes (`metrics.md`).

**Chat 2 (2026-12-10, Opus, high; under the same coordinator).**

- Chat 1's scratch folder was still there: its scripts copied to this chat's scratch folder, the extracts read where
  they lay. McMinnville read from the Oregon extract (3,346 road ways, 11,131 buildings, 38 s) and measured round
  the crossing of 3rd St and Evans St. Roswell's block length settled by a second measure (the spacing of parallel
  streets): OSM's 124 by 135 to 153 m stands; the satellite reads of both towns ran about 0.8 times short. The main
  streets measured block by block; 120 clusters outside the towns confirm the farmstead numbers.
- The two new measures (`street_spacing.py`, `frontage.py`) checked on a made-up town (`synth_town.py`): 100 and
  80 m found, 120 m when the spacing changed; 50% frontage on the block, 0% elsewhere and at 30 m off. The layout
  dump rerun equals chat 1's.
- `map-rules.md`: the towns, the rules in game terms (the scale, M1 to M8, the rules of play kept), the change list
  for TOR-T21, the town's patch design for TOR-T22, the known gaps. The research scripts moved from the scratch
  folder into `tools/map_research/` (a doc cites them), one line in `tools/README.md`.
- The sketch: `sketch.py` lays the ten rows out by M1 to M7 (plots and fields cover 47 to 66% of each world against
  12 to 24% today); `art/sheets/TOR-T17-today-and-sketch.png` puts today's plans above it at one scale.
- Round 2 (design-lenses and grilling): TOR-T17-Q3 to Q8, all as recommended. A watch line for painted fields added
  to TOR-T21's facts.
- The close skipped the read of the diff, wrongly: the nine scripts in `tools/map_research/` are code a machine runs
  (and `tsconfig.json` type-checks `layout_dump.ts`), so the code profile asks for the read; it ran after the close
  (below). Peak context about 268k; 64 wall minutes (`metrics.md`, at the close).
- Outside the Touches line: `tools/map_research/` (the scripts) and the line in `tools/README.md`.

**Read of the diff (2026-12-10, Opus, high; a session under the coordinator, after the close).**

- `git diff b56be7d..e488280 -- tools/` read by the `checker` (94,030 tokens): 15 findings; 15 true, 13 fixed, 2
  passed on, 0 dropped. Fixed in `tools/map_research/`: road length, density and runs were counted on whole roads
  that only touch the square, and land use on whole polygons (1, 2: clipped to the square in the new
  `osm_common.py`; `osm_read.py` now reads multipolygon relations, none of them woods round Elmwood, 3,272 in the
  state); runs between crossings broke at every way end (4: walked on across them); the frontage window kept a
  building only by its first corner (5: by its bounding box; no number moved) and opened a stray last bin (6); a
  name substring picks other streets (7: the matched streets printed; "3rd street" picks NW 23rd St, outside the bins,
  no number moved); the runs' arguments only in a scratch folder (9: `runs.md`; the frontage ranges were not
  recorded); `osm_measure.py`'s measures had no check (10: `self_check.py`); the two scripts' road classes differed
  (11: shared); the sketch's rule names and its `farm` key (12); `python -I` ignores PYTHONUTF8 (14: UTF-8 files and
  output); the README line (15). This run log's close line (3). Passed on in the tickets index's Notes: the 120
  clusters called farmsteads in `map-rules.md` (8) and the sketch's level 6 gap of 3 to 7 m against M2's 5 to 34 (13),
  with the corrected numbers below.
- Checks: `self_check.py` passes the new scripts (10 of 10) and fails the scripts as committed in e488280 on the six
  cases findings 1, 2, 4, 5 and 6 name; `osm_read.py` on Elmwood gives chat 2's 300 roads and 58 buildings, plus 2
  rings from relations (139 in a 40 km square); `sketch.py` redraws the ten levels byte for byte (a copy with the
  farmstead off differs). The full check is the coordinator's (TOR-Q34).
- Rerun on the same extracts: Elmwood's roads outside the village 107 km, not 183 (1.1 km a km2; 60% on the compass
  lines), crossing to crossing a median 407 m, not 785 (quartiles 124 and 1,529); woods 36 km2, not 56. Kelly's
  117 km, not 204 (1.2 km a km2), median 592 m, quartiles 240 and 1,407. The towns' figures hold within a few metres.
  No decision quotes the moved numbers; `map-rules.md` (rule 1's 0.8 to 1.6 km, rule 4's 56%) is left to the user
  (the tickets index's Notes).
