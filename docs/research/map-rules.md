# Map rules: why the levels read as a blob, and placement rules measured on real places

TOR-T17 (`docs/tickets/closed/TOR-T17-map-research.md`), 2026-12-10, chats 1 and 2. The places and the method are
TOR-T17-Q1 and Q2. Labels (the shared rules, "Research"): **[V]** verified (the page, map or data was opened and the
claim read or measured there), **[S]** search snippet only, **[I]** inference, **[C]** sources conflict, NOT FOUND.
Map pictures and the map data files stay out of the repo; the rules, the numbers and the places' names are here.

## Done means

A finite list. For each kind of place (farm, village, town), measured on two places each: (1) road pattern and
spacing, (2) plot sizes and shapes, (3) how plots meet, (4) where houses, barns and shops stand against the road,
(5) what sits at a crossing, (6) the edge of the settled ground. Plus the diagnosis of today's ten levels, the rules
turned into this game's patches, lanes and rings, a change list for TOR-T21 and the town's patch design for TOR-T22.
Anything else is looked into only if a plausible result would change a rule (the impact rule). What is still open
is in "Known gaps" at the end.

## How it was measured

- **Today's levels:** each Farm row's `layout()` (`src/sim/place.ts`) dumped by `tools/map_research/layout_dump.ts`,
  drawn from above and measured by `plans.py` there: patches by type, lanes, things by size class
  (`art/sheets/TOR-T17-today.png`; the dump rerun in chat 2 matched chat 1's exactly).
- **Satellite view (A):** Google Maps in the app's browser pane, read by eye at a known zoom; metres a pixel =
  156,543 x cos(latitude) / 2^zoom, checked against the map's scale bar (zoom 14 at Elmwood: 6.8 m a pixel; the
  500 m bar spans about 74 pixels).
- **OpenStreetMap (B):** Geofabrik's state extracts of 2026-12-09 read with pyosmium for roads, buildings and land
  use in a 10 km square round each place (`tools/map_research/osm_read.py`), then measured by `osm_measure.py`
  (chat 2 added `street_spacing.py` and `frontage.py` for the towns): road length and density, the share of
  road within 10 degrees of north-south or east-west, the length between crossings (nodes shared by three or more
  road ends), buildings' footprints, the distance from a building's centre to the nearest road, and its turn
  against that road. overpass-api.de refuses this machine (a permanent ban, not worked round); two mirrors answered
  with errors. The farm and town numbers below are the corrected ones (TOR-Q38, written in by TOR-T21): chat 1's
  script had counted whole roads and woods that only touch the square.
- **Synty's Farm demo scene** (`Demo.unity` in the Farm pack's Unity package, read by `tools/synty_demo/` without
  running it): how Synty's own artists lay out a farm at the models' scale.

OSM maps buildings thinly here: 58 buildings in Elmwood's 10 km square, 24 in Kelly's. Roads are complete (they come
from the census road files). So roads are measured from OSM, and buildings and fields mainly by eye.

## The diagnosis: today's ten levels

Measured on the drawings of rows 1 to 10 (`art/sheets/TOR-T17-today.png`) [V]:

| What | Today | Real farmland (below) |
|---|---|---|
| Ground the plots cover | 12 to 24% of the world square; 25 to 44% even of the box round the plots | fields fill the open land between the roads and the woods, edge to edge |
| How plots meet | a nearest neighbour 2.1 to 4.4 m away (median); 1 to 15 pairs a level side by side across 3 m or less | fields share their long sides, split by a fence line, a tree line or a track |
| Roads | laid after the plots: a stub to each plot's front, 3 to 27 dead ends a level, 5 to 78 short runs | laid first, long and straight; farmsteads and fields line them |
| Where plots stand | random angle and distance in rings round the start, each turned to face the start | in rows along the road, all turned square to it |
| The ground between | open grass with dressing out to the world's edge | woods, tree lines and ponds fill what the fields leave |
| Plot size | fields about 7 by 3 to 10 by 5 m, smaller than a yard | fields the biggest thing in the picture |

So the complaint holds, and the cause is the placement, not the art: scattered small plots facing a centre, roads
grown afterwards to reach them, and empty grass round the cluster. TOR-T08's patch design asked for "visible space
between patches" (G5, read from a gestalt source about interfaces); that reads as islands from above.

## The places (TOR-T17-Q1)

UFO links read on Wikipedia by a helper that quoted each line (helper only):

- **Elmwood, Wisconsin:** "a village in Pierce County", 820 people in 2020; "hosts an annual UFO Days festival on
  the final weekend of July" (https://en.wikipedia.org/wiki/Elmwood,_Wisconsin). Festival since 1978: travel
  listings [S] (https://www.travelwisconsin.com/events/ufo-days).
- **Kelly, Kentucky:** "an unincorporated community in Christian County"; it hosts the Kelly "Little Green Men" Days
  festival (https://en.wikipedia.org/wiki/Kelly,_Kentucky); the encounter of 21 August 1955 at "the Sutton farmhouse
  located near the town of Kelly" (https://en.wikipedia.org/wiki/Kelly%E2%80%93Hopkinsville_encounter).
- **Roswell, New Mexico:** the International UFO Museum and Research Center, "in the downtown district", at 114 N.
  Main St, "focused largely on the 1947 Roswell incident"
  (https://en.wikipedia.org/wiki/International_UFO_Museum_and_Research_Center).
- **McMinnville, Oregon:** "an annual UFO enthusiast event", "established in 2000" for the 50th anniversary of the
  McMinnville UFO photographs of 1950 (https://en.wikipedia.org/wiki/McMenamins_Hotel_Oregon_UFO_Festival).

## What was measured

### Farms

- **Roads, Wisconsin** (OSM, Elmwood's 10 km square) [V]: 107 km of road outside the village, 1.1 km a km2; 60% of
  it within 10 degrees of north-south or east-west. Crossing to crossing: median 407 m, quartiles 124 and 1,529 m
  (the survey's mile is 1,609 m; KGS in `layout.md`). Drawn, the roads follow the mile grid on the uplands
  and wind along the valleys; woods (OSM land use) cover 36 km2 of the 100 [V], in the valleys.
- **Roads, Kentucky** (OSM, Kelly's 10 km square) [V]: 117 km, 1.2 km a km2, only 43% within 10 degrees of the
  compass lines (Kentucky has no survey grid; roads follow ridges and old routes). Crossing to crossing: median
  592 m, quartiles 240 and 1,407 m.
- **A Wisconsin farmstead** (satellite, 110th St north-west of Elmwood, zoom 18, 0.42 m a pixel) [V]: the yard
  runs about 80 m along the road and about 100 m back from it; the house stands about 53 m from the road, reached by
  one straight drive; a row of conifers shelters the yard's north and west sides; the field reaches the yard's edge
  and the road's edge with no gap. Across the road a second farmstead: its house about 32 to 40 m from the road, a
  long barn of about 34 m and sheds in a row behind, all square to the road. Along the same road (zoom 16) the
  farmsteads stand about 280 to 320 m apart, every one on the road, one at the road's corner.
- **Wisconsin fields** (satellite, zoom 16) [V]: contour strips 50 to 100 m wide curving round the hills on the
  uplands, filling the land between the road and the wooded ravines; grassed waterways and tracks cross them.
- **Kentucky fields** (satellite, zoom 15 to 17 round Kelly) [V]: irregular blocks of about 210 by 295 m to 500 by
  230 m, crop and pasture side by side, each edged by a tree line (hedgerow) it shares with the next; farm ponds of
  about 100 m; a farmstead at a crossing of two roads, its buildings in one cluster of about 60 by 40 m on the road.
- **Houses on rural roads** (OSM, Kentucky) [V]: 15 houses outside Kelly stand a median 29 m from the road (quartiles
  25 and 41 m), 80% of them within 10 degrees of square to it; neighbours a median 60 m apart.
- **Synty's demo scene** [V]: its farm is a strip about 600 by 130 m (the buildings', props' and vehicles' middle
  90%); crop blocks, orchards and yards packed side by side with almost no empty ground, edged by hedges and fences;
  68 buildings in several farmsteads along one road; open land and wind turbines only outside the strip. At the
  models' own scale, Synty's farm fields are about 20 to 40 m [I, read off the plot's 50 m bar].

### Villages

- **Elmwood** [V]: a grid of about 6 by 6 blocks where two valley highways meet. OSM: crossing to crossing a median
  111 m in the village (quartiles 91 and 114 m), 78% of the street length on the compass lines, 6.4 km of road a
  km2; 11 dead ends. Satellite (zoom 17, 0.85 m a pixel): north-south streets 84 to 121 m apart, east-west about
  91 m; houses about one every 20 m along a street, set back; a strip of larger buildings along Main Street (the
  highway), churches on corner lots. OSM's 16 house-size buildings in the village: a median 20.5 m from the street
  centre, 88% square to it. The grid ends at the fields and woods with no fringe.
- **Kelly** [V]: no grid. Houses strung along two parallel roads about 115 m apart with the railway between them,
  for about 800 m; side drives at right angles to the road; a church with its car park. OSM's 8 houses there: a
  median 31 m from the road, all square to it, a median 64 m apart. Farmsteads sit behind on long drives (one about
  300 m).

### Towns

- **Roswell** [V, satellite zoom 16, 2.0 m a pixel]: a regular grid; east-west streets about 97 to 100 m apart,
  north-south 110 to 116 m; alleys mid-block. The centre is the crossing of Main St and 2nd St (two highways): the
  larger buildings and car parks along Main for two or three blocks each side; small houses on the blocks round
  them; the railway on the east side with industry and yards along it.
- **McMinnville** [V, satellite zoom 16, 1.7 m a pixel]: a grid of small blocks; east-west streets about 62 m
  apart; the main street is 3rd St, its shops wall to wall for about 4 blocks; parks along the creeks, where the
  grid bends; curving streets and dead ends in the newer parts at the south-west; the railway on the east side with
  industry and grain buildings along it.
- **Roswell, OSM** (a 6 km square, 6,698 buildings mapped; the core a circle of 800 m round Main and 2nd) [V]:
  every core street on the compass lines (100%; 90% outside), 13.8 km of road a km2 in the core. Crossing to
  crossing a median 131 m in the core (quartiles 124 and 152 m), 124 m outside; the satellite read gave street
  spacings of 97 to 116 m [C: the measure counts the run between crossings along each street, the satellite read
  the spacing of parallel streets; chat 2 checks which]. House-size buildings (50 to 300 m2): their centres a
  median 24.6 m from the street in the core and 23.4 m outside, 97 to 99% square to it, the nearest neighbour a
  median 16.7 m in the core and 18.1 m outside (about one house every 17 to 18 m). Bigger buildings in the core:
  a median 658 m2, their centres about 30 m from the street. Main Street in the core is not wall to wall: 5% of
  frontage points 12 m from its centreline, 22% at 16 m and 37% at 25 m fall inside a building (car parks and
  set-back buildings between).
- **The block length conflict, settled (chat 2)** [V, OSM]: measured a second way, as the spacing of parallel
  streets through the core (each street of 150 m or more pooled to one position, gaps between neighbours), Roswell's
  east-west streets lie a median 124 m apart (quartiles 118 and 125) and its north-south streets 134 to 153 m apart
  (median 134; the railway's streets make the short gaps); crossing to crossing along the north-south streets gives
  124 m, along the east-west streets 135 m. So the blocks are about 124 by 135 to 153 m, and the OSM figure stands.
  The satellite reads of both towns ran short by about the same share (Roswell 97 to 100 m against 124, McMinnville
  62 m against 79, both about 0.8 times): the zoom's metres a pixel were likely taken on a screenshot scaled down
  from the pane [I]. Elmwood's satellite numbers were checked against the map's scale bar and agree with OSM there
  (84 to 121 m against OSM's 111 m).
- **McMinnville, OSM** (a 5.6 km square, 11,131 buildings mapped; the core a circle of 800 m round the crossing of 3rd
  St and Evans St, by Hotel Oregon) [V]: 84% of core street length on the compass lines (64% outside), 16.1 km of
  road a km2 in the core. Parallel spacing: east-west streets a median 79 m apart (quartiles 77 and 80), north-south
  streets 84 m (quartiles 69 and 91); crossing to crossing 79 m along the north-south streets and 91 m along the
  east-west ones. So the blocks are about 80 by 90 m. House-size buildings in the core: centres a median 20.0 m from
  the street (quartiles 17.6 and 22.9), 95% square to it, the nearest neighbour a median 17.0 m; outside the core
  22.1 m from the street, 82% square (the curving newer streets), 20.8 m apart. Bigger buildings in the core: a
  median 490 m2, centres 23.8 m from the street. 18 dead ends in the core, 11 in Roswell's.
- **The main street, block by block** (frontage points every 2 m each side, the share inside a building, in 90 m and
  124 m bins) [V, OSM]: McMinnville's 3rd St is built 74 to 82% of its length at 12 m from the centreline for six
  blocks (about 450 m round Evans St), 54 to 59% for one block at each end, then 2 to 42% (houses and car parks).
  Roswell's Main St is wider and set back: at 25 m from its centreline 79 to 83% built for two blocks (about 250 m
  north of 2nd St), 54 to 65% for two more, then 6 to 40%. So a main street is wall to wall for two to six blocks
  and then turns to houses within one block.
- **Clusters outside the towns** (3 or more buildings linked within 60 m, one of 250 m2 or more, outside the core)
  [V, OSM; most will be farmsteads, some will be other groups, I]: Roswell's square 56, McMinnville's 64; centres
  spread over a median 85 and 113 m; the nearest building a median 21 and 27 m from the road; the nearest other
  cluster a median 273 and 287 m away; their buildings square to the road (median turn 0 and 1 degree). These
  agree with farm rule 2's numbers on 120 clusters (farmsteads and other groups, which the measure does not tell
  apart) where the satellite read had three farmsteads.

## The rules on real places

1. **Roads first.** Long straight roads come first; on the Wisconsin uplands they follow a grid with crossings
   about 0.4 to 1.5 km apart, in Kentucky they wander, with crossings about 0.2 to 1.4 km apart. Everything else
   lines them. (Elmwood, Kelly; OSM.)
2. **Farmsteads on the road.** Each farmstead is one compact cluster on a road, about 60 to 100 m across, its
   nearest building about 15 to 40 m from the road and the house nearest the road on a straight drive, every
   building square to the road; windbreak trees on two sides; farmsteads about 300 m apart along the road; one sits
   at a crossing. (Elmwood, Kelly; satellite, with `layout.md` F1, F2, F4. In line with 120 building clusters, not all
   of them farmsteads, round Roswell and McMinnville in OSM: 85 and 113 m across, the nearest building 21 and 27 m
   from the road, 273 and 287 m to the next.)
3. **Fields fill the land.** Fields cover the open land edge to edge, share their long sides along a fence, a tree
   line or a track, and reach the road and the yard with no gap. Long strips or blocks, not squares. (Elmwood,
   Kelly, Synty's demo.)
4. **Woods take the rest.** Woods, tree lines and ponds fill the ground the fields leave (valleys, corners, along
   streams), so the ground has no empty grass. (Elmwood: 36% wood in OSM; Kelly; satellite.)
5. **A village is a small grid at a road crossing, or a string of houses along a road.** Elmwood: blocks about 90
   to 115 m, houses about every 20 m along a street, set back about 20 m, a main street of bigger buildings on the
   highway, churches on corners. Kelly: houses about 30 m off the road and about 60 m apart along it. (OSM and
   satellite.)
6. **The settled ground ends sharply.** The village grid stops at the fields; there is no fringe. (Elmwood.)
7. **A town is a grid of blocks about 80 by 90 m (McMinnville) to 124 by 135 to 153 m (Roswell) with its centre at
   a crossing of two main roads**, the main street wall to wall for two to six blocks and houses within one block
   past them, houses about every 17 m along a street with their centres about 20 to 25 m from its middle, all
   square to it; parks along a creek, industry along the railway on one side, curving streets and dead ends at the
   newer edge. (Roswell, McMinnville; OSM and satellite; T1 to T6 in `layout.md`.) "Industry by the railway",
   NOT FOUND in TOR-T08, is seen in both towns [V, satellite].

## The rules in game terms (chat 2)

Decided in TOR-T17's round: the scale (TOR-T17-Q3), M1 and M2 (Q4), M3 (Q5), M4, M5 and M7 (Q6), the town (Q7),
the sketch's look as the direction (Q8). The sketch is `art/sheets/TOR-T17-today-and-sketch.png`
(today's ten levels above the same ten laid out by these rules, one scale, drawn by `tools/map_research/sketch.py`
from the rows' patch lists; a drawing of the rules, not the game's code; its level 6 sets holdings 3 to 7 m apart,
closer than M2's 5 to 34 m).

### The scale

- **What the game has** [V, `src/sim/tuning.ts`]: footprints of 0.7, 1.6, 3.2, 6.0 and 10.0 m across by size class;
  the barn 10 m, a house 6 m, a shed or tractor 3.2 m. Worlds 48 to 144 m wide (`src/sim/levels.ts`). The first
  screen at step 1 shows 9 m to each side at the saucer, 20.9 m up and 14.6 m down; at step 5, 38 m, 88 m and 62 m
  (`sightBox` in `src/sim/sight.ts`, run here).
- **The real sizes** [V, measured above]: a long barn about 34 m, a house a median 15 to 18 m on its long side (OSM,
  the towns' outskirts); a farmstead 85 to 113 m across; farmsteads 270 to 300 m apart; fields 50 to 300 m; road
  crossings 0.2 to 1.5 km apart.
- **So:** the buildings stand at about a third to two fifths of real size against each other (TOR-T20 may move this),
  and the farmstead template (34 by 23 m with its margin) at about a third. Shrunk by the same third, fields would be
  17 to 100 m and farmsteads 90 to 100 m apart: two farmsteads would fill the biggest world. The rule: **buildings,
  yards and the farmstead keep one scale; fields shrink to about a sixth (8 to 12 m wide strips, up to 20 m deep,
  against Elmwood's 50 to 100 m strips); the empty distance between holdings shrinks most (5 to 34 m against 270 to
  300 m); a level shows one road crossing at most.** [I, from the numbers above.]

### The rules (M1 to M8, after real rules 1 to 7)

- **M1 Roads first** (real rule 1). A level's roads are laid before any patch, straight and edge to edge across the
  world: road A across the screen along the start's up edge (the saucer starts on its verge, as it starts at the
  start field's up edge today); worlds of about 90 m and more add road B up the screen, crossing road A (one crossing,
  where a holding or the hamlet stands, real rule 2); level 8's road B runs up from road A to the hamlet (a T, as at
  Kelly). No stubs: a road has no dead end inside the world except a drive, and a plot that fronts a road needs none.
  Today: 3 to 27 dead ends a level, roads grown to each plot afterwards (the diagnosis).
- **M2 Plots line the roads** (real rule 2). Every patch but the fields stands with its front on a road's verge, 0.5
  to 1 m back, square to the road. Patches of one holding (a yard and a house plot, a machine yard and a house plot,
  the farmstead and its trail) stand side by side with 0.5 m between, a fence line rather than a gap, the smaller
  patch toward the start. Holdings stand 5 to 34 m apart along the road, the gap filled by fields. A holding goes to
  the free frontage nearest the start that keeps each of its patches beyond its ring's inner edge (rules of play,
  R2). Today: patches at random angles in rings, each turned to face the start, 2 m of grass round each.
- **M3 Fields fill the land** (real rule 3). After the holdings, fields tile every road's frontage that is left, in
  strips at right angles to the road, 8 to 12 m wide and up to 20 m deep, then a second tier behind them; neighbours
  0.5 m apart along a fence line or a hedge. The row's own fields (its crops, farmers and buckets) are the ones
  nearest the start; the rest are painted fields with nothing to lift, so the growth budget and the goal counts stay
  the row's. In the sketch plots and fields cover 47 to 66% of the world against today's 12 to 24%.
- **M4 Woods take the rest** (real rule 4). Ground that no field or plot takes, behind the second tier and along the
  world's edge, is woods: groves of trees that stand apart on grass (TOR-T21-Q11, Q12; dense until then), view only, with a
  pond where a corner is big enough; a 1 m grass verge along each road. Past the edge the trees go on as far as the camera sees. The dressing's rule holds: no tree in front of (down the screen from) a plot or
  a thing.
- **M5 The farmstead across road A** (real rule 2). On a landmark level the farmstead stands up the screen centred on
  the start, its front on road A's verge, the house nearest the road; the trail's machine yard and yard stand beside
  it as one holding; a windbreak tree line runs along its back and its left side (the real windbreak's north and
  west), behind it on the screen, where it hides nothing.
- **M6 The hamlet is a string of houses** (real rule 5, Kelly). Level 8's house plots stand both sides of road B one
  after another, a garden's 3 m between them, fronts to the road. A small grid village (Elmwood) is left to the town.
- **M7 The edge is sharp** (real rule 6). No open grass between the last field or plot and the woods: bushes
  stand along the plots, and no spot of the woods lies over 2 m from a tree or a bush (measured: 1.63 at most, level 6).
- **M8 One orientation.** Roads and patches on the world's two axes, as today (80 to 99% of the houses measured stand
  within 10 degrees of square to their road).

### The rules of play kept (TOR-T06, TOR-T08, TOR-T10)

- **R1 The start:** on road A's verge at the start field's up edge; small things within 9 m (the start field, and the
  row's fields beside it).
- **R2 The rings:** each patch's centre at least its ring's inner distance from the start (8, 16, 24 m for yards,
  machine yards, house plots and greenhouse rows), so the next size is met as the saucer steps up; the patch put up
  the screen to teach a size, the farmstead and the hamlet are the exceptions they are today. Roads first pushes the
  outer holdings further out along the roads (in the sketch up to 75 m on levels 6 and 10, past today's widened
  rings), so placement rule 7's "half the budget within the rings' outer edge" (`layoutErrors`) must be checked
  on each rebuilt row.
- **R3 Too big, seen early:** the teaching patch across road A, its middle in the first screen (in the sketch at 8 to
  9 m up).
- **R4 The landmark:** the barn and the silo in sight from the start, within 20 degrees of straight up. Across road A
  the barn's centre lands about 20 m up while the first screen ends 20.9 m up: tight; TOR-T21 measures it with the
  sight test.
- **R5 The edge arrow** and **R6 the lane things** stay; the lane things run along the roads' verges, which are now
  longer than today's lanes, so TOR-T21 sets how far from the start they reach.

### Changed in TOR-T21's round (2026-12-11)

These win over the rules above where they differ (TOR-T21-Q1 to Q5).

- **M1, R1:** the saucer starts over the middle of road A on every level, not on its verge; the barn's centre is then
  18.5 m up, inside the first screen's 20.9 m (R4).
- **M2:** the line between two plots is a hedge of bushes, closed where hedges meet (TOR-T21-Q8); a fence is always a thing to lift.
- **M3:** the row's crops stand as a dense block at the strip's road end with corn behind them; the fields with nothing
  to lift are a mix of corn, wheat and bare furrows, no longer paint only. None of it can be lifted.
- **R6:** the lane things stand along both verges from the start to the last plot with things on each side (a holding's or one of the
  row's own fields), none beyond.

### The change list for TOR-T21

1. `src/sim/place.ts`: replace the ring scatter and `facing()` with M1's road skeleton and M2's frontage placement;
   a row names its roads (road B's place, or the hamlet's T) and groups its patches into holdings.
2. `src/sim/roads.ts`: the routed lanes give way to the skeleton; road A main, road B a branch; the router stays only
   if drives need it.
3. M3's field filler: the field template grows to a strip of 8 to 12 by up to 20 m, holding the row's crop counts;
   painted fields are ground paint only (`src/view/groundPaint.ts`, `fields.ts`).
4. M4 and M5 in the dressing (`src/view/dressing.ts`, `scenery.ts`, `thinning.ts`): woods that fill the rest, the
   windbreak, ponds, the verge; the frame bar on the iPhone 13 decides how dense the woods may be.
5. `PATCH_GAP` 2 m becomes 0.5 m inside a holding: the edge between two patches is a fence line or a hedge (Lynch's
   edges, G5), no longer open grass. TOR-T08's "visible space between patches" goes.
6. The lane things along the roads' verges near the start.
7. A test for each of M1 to M8 on a hand-made row (a pass case, and a fail case on today's placement); the sight
   tests stay.
8. The ten rows regrouped into holdings (`src/sim/levels.ts`), `tools/row_search.ts` and the bite batch rerun with
   `&noclock` as the ticket says.

### The town's patch design for TOR-T22

From real rule 7 (Roswell, McMinnville) at the Farm's scale; the kinds wait for TOR-T22's pick.

- **The grid:** streets laid first, straight, on the axes; blocks about 30 by 30 to 45 m inside the streets (80 by 90
  to 124 by 150 m real, at about a third); streets about 6 m, cars along the kerbs.
- **Lots:** houses one after another along each block face, about every 7 to 8 m (17 m real; a house is 6 m across),
  fronts to the street, all square to it, two rows back to back in a block.
- **The main street** runs up the screen from the start to the square: shops wall to wall on both sides for two or
  three blocks before the square, houses within one block past them, a car park between shops now and then (Roswell's
  Main St).
- **The square:** the landmark (city hall or the church) alone on its block at the crossing of the main street and
  the cross street, at the end of the main street's axis, up the screen from the start (T2; R4).
- **The start:** a park block at the town's edge, down the screen (TOR-T08-Q5, G2); a second park along a creek
  where the grid bends.
- **Industry by the railway:** sheds and warehouses along a railway at one side, if Mini City has the models (not
  read yet).
- **The edge:** curving streets and dead ends at the newer edge, then fields, ending sharply (real rule 6).
- **The ladder:** the park's bins and people, the street's benches and signs, the cars along the kerbs, the houses
  and shops, the landmark: the town's size ladder (`docs/design/rules.md` section 3) runs from the edge to the centre,
  as density rises toward the centre (T5).

## Known gaps

1. Buildings are thin in OSM round Elmwood and Kelly, so field sizes rest on a handful of fields read by eye; the
   farmstead numbers now also rest on 120 OSM building clusters round the towns, some of them not farmsteads (Towns).
2. The satellite reads of the towns ran about 0.8 times short of OSM (Towns); the farm reads at zoom 16 to 18 may
   carry the same error. The farm rules lean on OSM where it has the numbers.
3. Synty's demo field size is read off a plot, not measured from the scene's crop blocks.
4. Whether Mini City has a railway and industry models: TOR-T22.
5. How dense the woods may be is the frame bar's on the iPhone 13, and whether players read painted fields as
   ground is TOR-T21's phone round's (TOR-T17-Q5, Q6).
