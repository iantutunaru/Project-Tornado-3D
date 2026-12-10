# Map rules: why the levels read as a blob, and placement rules measured on real places

TOR-T17 (`docs/tickets/TOR-T17-map-research.md`), 2026-12-10; chat 1 of the research. The places and the method are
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

- **Today's levels:** each Farm row's `layout()` (`src/sim/place.ts`) drawn from above and measured by a scratch
  script: patches by type, lanes, things by size class (`art/sheets/TOR-T17-today.png`).
- **Satellite view (A):** Google Maps in the app's browser pane, read by eye at a known zoom; metres a pixel =
  156,543 x cos(latitude) / 2^zoom, checked against the map's scale bar (zoom 14 at Elmwood: 6.8 m a pixel; the
  500 m bar spans about 74 pixels).
- **OpenStreetMap (B):** Geofabrik's state extracts of 2026-12-09 read with pyosmium for roads, buildings and land
  use in a 10 km square round each place, then measured by a scratch script: road length and density, the share of
  road within 10 degrees of north-south or east-west, the length between crossings (nodes shared by three or more
  road ends), buildings' footprints, the distance from a building's centre to the nearest road, and its turn
  against that road. overpass-api.de refuses this machine (a permanent ban, not worked round); two mirrors answered
  with errors.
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

- **Roads, Wisconsin** (OSM, Elmwood's 10 km square) [V]: 183 km of road outside the village, 1.9 km a km2; 66% of
  it within 10 degrees of north-south or east-west. Crossing to crossing: median 785 m, a quarter of the runs over
  1,529 m (the survey's mile is 1,609 m; KGS in `layout.md`). Drawn, the roads follow the mile grid on the uplands
  and wind along the valleys; woods (OSM land use) cover 56 km2 of the 100 [V], in the valleys.
- **Roads, Kentucky** (OSM, Kelly's 10 km square) [V]: 204 km, 2.1 km a km2, only 44% within 10 degrees of the
  compass lines (Kentucky has no survey grid; roads follow ridges and old routes). Crossing to crossing: median
  557 m, quartiles 198 and 1,407 m.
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
  crossing a median 131 m in the core (quartiles 124 and 149 m), 120 m outside; the satellite read gave street
  spacings of 97 to 116 m [C: the measure counts the run between crossings along each street, the satellite read
  the spacing of parallel streets; chat 2 checks which]. House-size buildings (50 to 300 m2): their centres a
  median 24.6 m from the street in the core and 23.4 m outside, 97 to 99% square to it, the nearest neighbour a
  median 16.7 m in the core and 18.1 m outside (about one house every 17 to 18 m). Bigger buildings in the core:
  a median 658 m2, their centres about 30 m from the street. Main Street in the core is not wall to wall: 5% of
  frontage points 12 m from its centreline, 22% at 16 m and 37% at 25 m fall inside a building (car parks and
  set-back buildings between).
- Not yet measured from OSM: McMinnville (chat 2).

## The rules so far (real places; turned into game terms in chat 2)

1. **Roads first.** Long straight roads come first; on the Wisconsin uplands they follow a grid with crossings
   about 0.8 to 1.6 km apart, in Kentucky they wander, with crossings about 0.2 to 1.4 km apart. Everything else
   lines them. (Elmwood, Kelly; OSM.)
2. **Farmsteads on the road.** Each farmstead is one compact cluster on a road, about 60 to 100 m across, its
   nearest building about 15 to 40 m from the road and the house nearest the road on a straight drive, every
   building square to the road; windbreak trees on two sides; farmsteads about 300 m apart along the road; one sits
   at a crossing. (Elmwood, Kelly; satellite, with `layout.md` F1, F2, F4.)
3. **Fields fill the land.** Fields cover the open land edge to edge, share their long sides along a fence, a tree
   line or a track, and reach the road and the yard with no gap. Long strips or blocks, not squares. (Elmwood,
   Kelly, Synty's demo.)
4. **Woods take the rest.** Woods, tree lines and ponds fill the ground the fields leave (valleys, corners, along
   streams), so the ground has no empty grass. (Elmwood: 56% wood in OSM; Kelly; satellite.)
5. **A village is a small grid at a road crossing, or a string of houses along a road.** Elmwood: blocks about 90
   to 115 m, houses about every 20 m along a street, set back about 20 m, a main street of bigger buildings on the
   highway, churches on corners. Kelly: houses about 30 m off the road and about 60 m apart along it. (OSM and
   satellite.)
6. **The settled ground ends sharply.** The village grid stops at the fields; there is no fringe. (Elmwood.)
7. **A town is a grid of blocks about 60 to 115 m with its centre at a crossing of two main roads**, the main
   street's shops wall to wall for a few blocks, houses round them, parks along a creek, industry along the
   railway on one side, curving streets at the newer edge. (Roswell, McMinnville; satellite; T1 to T6 in
   `layout.md`.) "Industry by the railway", NOT FOUND in TOR-T08, is seen in both towns [V, satellite].

## Known gaps

1. McMinnville's OSM measurements (block lengths, shop frontage, house spacing): not run yet (chat 2); Roswell's
   block length conflicts between OSM and the satellite read (Towns).
2. Buildings are thin in OSM round Elmwood and Kelly, so farmstead and house numbers rest on a few satellite reads
   and OSM's 8 to 16 houses a place; field sizes are read by eye on a handful of fields.
3. The rules in game terms, the change list for TOR-T21, the town's patch design and the sketch sheet: chat 2.
4. Synty's demo field size is read off a plot, not measured from the scene's crop blocks.
