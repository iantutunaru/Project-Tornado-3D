# TOR-T17 Map research: placement rules from real farms, villages and towns

**Model:** Opus, high effort. **Size:** 1 chat; 2 (chat 1).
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

## Handoff

Chat 1 stopped at its quiet zone (262k of 325k) after the places, the method, the diagnosis and the farm and village
measurements. The Size goes from 1 chat to 2: chat 1 measured the places by satellite and OSM, which took more
screenshots than planned.

**Done:** TOR-T17-Q1 (places), Q2 (method A + B). `docs/research/map-rules.md` holds the diagnosis (Done when 1's
first part), the places with sources, the farm and village measurements, rules 1 to 7 in real-world terms and the
known gaps. `art/sheets/TOR-T17-today.png`: today's ten levels from above at one scale (our own drawing of
`layout()`).

**Left for chat 2:**
1. McMinnville's OSM numbers (Roswell's are in map-rules.md; settle its block length conflict, Towns) from
   `osm/oregon.osm.pbf` (core radius 800 m, main street "3rd street"). Scripts: `<scratch>/osm_read.py` (pbf, name,
   lat, lon, half-width m, out) and `osm_measure.py` (place json, core m, main street substring, out prefix).
   `<scratch>` is `C:\Users\Admin\AppData\Local\Temp\claude\s\057920780777\scratchpad\TOR-T17\`; if it is gone,
   download the Geofabrik extracts `north-america/us/<state>/<state>-latest.osm.pbf` again (TOR-T17-Q2 covers it)
   and `pip install osmium`. Overpass is unreachable (a ban; do not work round it).
2. The rules in game terms (a new section of map-rules.md): a scale for each element (the world is 48 to 144 m
   wide while a real farmstead alone is 60 to 100 m, so buildings stay near real size and fields and distances
   shrink most; Synty's demo packs its farm into a 600 by 130 m strip with fields of about 20 to 40 m); one or two
   straight roads laid first through the level, the farmsteads and the hamlet on them; fields tiling the ground
   between the roads edge to edge with shared sides; woods, tree lines and ponds (view only, `dressing.ts`) filling
   the rest instead of open grass; everything square to the road. Keep the rules of play: goals in sight on the
   teaching levels, the landmark up the screen in the first screen, small things near the start, the edge arrow
   (TOR-T06, TOR-T08, TOR-T10; `src/sim/sight.ts`).
3. The change list for TOR-T21 and the town's patch design for TOR-T22, each rule with its pillar and lens
   (`design-lenses`), put to the user in one round (Done when 2).
4. The sketch sheet: today's levels beside a sketch of the rebuilt ones from those rules, at one scale
   (`art/sheets/TOR-T17-today.png` is the left half; `<scratch>/plans.py` draws patches, lanes and things from a
   layout JSON), shown to the user (Done when 3).
5. The close: the index row, the run log's chat sizes, `usage.py table --write`, the Durations line, the move to
   `closed/`. A docs-only ticket gets no read of the diff (the code profile).

**Gotchas:** Google Maps loads slowly in the pane: wait about 8 s after each navigation before a screenshot, and
budget the screenshots (about 1.5k tokens each). Farm and village buildings are thin in OSM: count them by eye.

**Model:** Opus, high effort.

```
Read docs/tickets/TOR-T17-map-research.md and do it.
```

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
