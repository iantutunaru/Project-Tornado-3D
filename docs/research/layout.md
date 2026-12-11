# Layout: how farms, towns and suburbs are laid out, how games turn that into levels, and the patch design

Measured on real places since: `docs/research/map-rules.md` (TOR-T17), which finds this design's scattered patches
with open ground between them read as a blob from above. The game is laid out by its rules since TOR-T21: where the two
differ, `map-rules.md` wins (below: the `field` and `lane` rows of the patch library, placement rules 2 and 5).

TOR-T08 (`docs/tickets/closed/TOR-T08-layout-research.md`), 2026-12-07; the patch design below as decided in its
round (TOR-T08-Q1 to Q6). Labels (the shared rules, "Research"): **[V]** verified (the page, PDF or book was opened
and the claim read there), **[S]** search snippet only, **[I]** inference, **[C]** sources conflict, NOT FOUND.

## Done means

A finite list of 18 questions (below), each answered from at least two sources or marked NOT FOUND, with a
known-gaps list at the end. An item outside the list is looked into only if a plausible result would change the
patch design (the impact rule).

## The questions

**Farms.** F1 the farmstead's parts and their arrangement; F2 distances inside it and its size; F3 fields, their
shapes, sizes and place; F4 lanes, fences and windbreaks; F5 the silo against the barn, and the landmark; F6 North
American against European farmyards, where it would change a patch.

**Towns and suburbs.** T1 streets and blocks; T2 the centre and its landmark; T3 districts; T4 lot sizes; T5 how
density falls from centre to edge; T6 suburb layout.

**Games.** G1 Katamari: small to big, grouping, the start, gates; G2 hole games' city maps; G3 other grow games;
G4 leading the player (trails, a landmark seen from the start, sightlines); G5 reading a layout at a glance from
above; G6 procedural placement from hand-made pieces (for TOR-T10's build).

## How the sources were read

Three helpers read the web, the PDFs and the books (Schell, Rogers), one question group each; PDFs and book text
were extracted to a scratch folder, never the repo. This chat then checked their quotes word for word against the
extracted PDF text (a script that ignores line breaks and curly quotes; a made-up phrase came back NOT FOUND, so
the script can fail): 25 of 26 farm quotes found (the farmstead's "five percent" of the farm was not; its acres
were) and 18 of 18 town quotes; then 6 of 6 book quotes by search in the extracted books, 3 of 3 in Bridson's
paper, and 16 web quotes through a second fetch: 15 found, 1 not on the page cited (marked below). [V] means a helper opened the source and read the claim; the checked ones are those above.
"Helper only" marks a claim no one else checked.

Sources, cited by short name below:

- **MN**: Minnesota Historic Farms Study (Gemini Research for the Minnesota Department of Transportation, 2005), a
  historic context study that gathers farm advice from 1894 to 1951; chapters "Farmsteads" (MN-FG,
  https://www.mndot.org/culturalresources/docs/crunit/elementsfg.pdf), "Power and Service" (MN-PS,
  .../elementsps.pdf), "Trees and Windbreaks" (MN-TW, .../elementstw.pdf). Pages are the study's own (6.xxx).
- **SD**: Farm Barns of South Dakota, National Register multiple property form,
  https://history.sd.gov/preservation/docs/FarmBarnsSouthDakotaMPS.pdf
- **IL**: farmstead planning slides (University of Illinois Extension, 2016),
  https://blogs.cornell.edu/capitalareaagandhortprogram/files/2024/01/farmstead-planning-presentation-ed02d0ceacfe32ca.pdf
- **UMN 142**: University of Minnesota Special Bulletin 142, rev. 1936,
  https://conservancy.umn.edu/server/api/core/bitstreams/302a3ff4-72aa-4417-8816-01495ddf5225/content
- **WI**: Wisconsin DNR, "Windbreaks that Work!" (2003), https://forestry.extension.wisc.edu/files/2017/09/FR-70.pdf
- **ISU**: Iowa State Extension windbreak planning,
  https://naturalresources.extension.iastate.edu/forestry/planning/windbreaks.html
- **SE**: Historic England, South East Farmsteads Character Statement,
  https://www.southdowns.gov.uk/wp-content/uploads/2018/05/TSF-35-South-East-Farmsteads-Character-Statement.pdf
- **PD**: Peak District Farmsteads Character Statement (2017),
  https://www.peakdistrict.gov.uk/__data/assets/pdf_file/0023/75416/PDNP_Farmsteads_Character_Statement_v2.pdf
- **NA**: Nationalatlas Bundesrepublik Deutschland, "Bauernhaustypen", vol. 5 p. 48,
  https://archiv.nationalatlas.de/wp-content/art_pdf/Band5_48-49_archiv.pdf
- **KGS**: Kansas Geological Survey, Public Information Circular 20 (2002),
  https://kgs.ku.edu/sites/kgs/files/files/PICpdfs/PIC20PublicLandSurveySystem.pdf
- **SC**: SmartCode v9.2 (the transect code), from https://transect.org/codes.html
- **LOI**: the Laws of the Indies (1573), English translation,
  https://www.huduser.gov/portal/sites/default/files/pdf/The-Laws-of-the-Indies.pdf
- **SIK**: Siksna, "The effects of block size and form in North American and Australian city centres", Urban
  Morphology (1997), https://journal.urbanform.org/index.php/jum/article/download/4048/3359/13169
- **UDC**: Urban Design Compendium 1 (English Partnerships),
  https://www.ipswich.gov.uk/sites/ipswich/files/m-files/ncd37_-_urban_design_compendium_1_-_urban_design_principles.pdf
- **BOE**: Boerefijn, "Designing the medieval new town", Urban Morphology 4(2) (2000),
  https://journal.urbanform.org/index.php/jum/article/download/3871/3200/13152
- **SCH**: Schmiedeler, "Transitions in the forms of Midwestern county seats" (2007),
  https://journal.urbanform.org/index.php/jum/article/download/3937/3253/11549
- **BUR**: Burgess, "The Growth of the City" (1925), https://www.gutenberg.org/cache/epub/73285/pg73285.txt
- **COH**: Cohen, Demographic Research 44(49) (2021), quoting Clark 1951,
  https://www.demographic-research.org/volumes/vol44/49/44-49.pdf
- **BOEING**: Boeing, "Off the Grid... and Back Again?" (2020), https://arxiv.org/pdf/2010.04771
- **TCLF**: The Cultural Landscape Foundation, FHA-approved neighbourhoods,
  https://tclf.org/category/designed-landscape-types/fha-approved-neighborhood
- **PA**: Pennsylvania suburbs field guide, subdivisions,
  https://www.phmc.state.pa.us/portal/communities/pa-suburbs/field-guide/subdivision.html
- **Schell**, **Rogers**: as in `docs/research/level-design.md` (private reading copies).
- **Steam thread**: a players' thread on Katamari Damacy REROLL,
  https://steamcommunity.com/app/848350/discussions/0/3825286048545330259
- **TTP**: a Hole.io 100% guide, https://www.touchtapplay.com/how-to-get-100-percent-in-hole-io-guide-and-tips/
- **Weenies**: "A taxonomy of weenies" (on Ghost of Tsushima's landmarks),
  https://gamedeveloper.com/design/a-taxonomy-of-weenies-the-landmarks-that-define-i-ghost-of-tsushima-i-
- **Mario/Mickey**: "What Mario learned from Mickey Mouse, part 3", citing Hench, *Designing Disney*, p. 50,
  https://gamedeveloper.com/design/what-mario-learned-from-mickey-mouse---part-3-decision-making-and-weenies
- **Reeve**: "Realism and legibility in open world level design" (Lynch's elements applied to games),
  https://gamedeveloper.com/design/realism-and-legibility-in-open-world-level-design
- **Kazemi**: Spelunky's generator explained, https://www.tinysubversions.com/spelunkyGen/index.html
- **Dead Cells**: its lead designer on its hybrid level design,
  https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/
- **Bridson**: "Fast Poisson disk sampling in arbitrary dimensions" (2007),
  https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf
- **Compton**: "So you want to build a generator",
  https://galaxykate0.tumblr.com/post/139774965871/so-you-want-to-build-a-generator

## The answers

### Farms

**F1. The farmstead.** It "includes the home, the farm buildings, and the yards, paddocks, garden, orchard,
windbreak" (MN-FG 6.176, quoting a 1951 text) [V]. The farmyard is "the central common area enclosed by barns,
implement sheds, and farmhouse"; work buildings stand on one side of it, house and domestic area on the opposite
side (MN-FG 6.187) [V]. The advice of 1894 to 1951: main buildings "grouped around a farm yard or work area
accessible from the main driveway", the house near one side, set back from the road and apart from the work
buildings, dairy barn and silo grouped together, hogs farthest from the house (MN-FG 6.179) [V]. Planners draw
zones as 100 to 200 ft rings: home "close to road", then the machine shop, then grain and small stock, then the main
livestock (IL, slides 14 and 15) [V]. Three plan types in the Midwest: all buildings in one orientation (the most
common), a courtyard with house and barn on two sides of a square, and free-form on a slope (MN-FG 6.176, quoting
Noble and Wilhelm) [V]; in Minnesota a loose "open court" was more common (MN-FG 6.180) [V].
**Answer:** house nearest the road, on one side of a shared work yard; barn and sheds across and along the yard;
garden beside the house; grain, stock and the rest further out. Two or more sources: yes (MN, IL, SD).

**F2. Distances and size.** House set back 80 to 200 ft from the road (MN-FG 6.179) [V]; "100 to 150 feet"
(UMN 142, p. 2; OCR reads "1 SO") [V, helper only]. Outbuildings at least 150 to 200 ft from the house (MN-FG
6.179) [V]; a 1937 circular gives 140 to 200 ft house to barn [S]. A farmstead is about eight acres on a 160 acre
farm (MN-FG 6.177) [V], four to ten acres by type (same page) [V]. A Wisconsin dairy barn is 34 ft wide (SD p. 44)
[V], about 10 m: our barn's 10 m footprint (`tuning.ts` `objRadius` 5) is close to real size, so the compression is
in the distances. A building spacing for fire: NOT FOUND.
**Answer:** real house to road 25 to 60 m, house to barn 45 to 60 m, a farmstead 130 to 200 m across [I, from the
feet and acres]; in our levels the gaps shrink about 3 to 4 times while the buildings stay near real size [I].

**F3. Fields.** The survey grid makes square miles of 640 acres, quarters of 160 (KGS p. 1) [V]. Fields "two to
three times as long as they were wide were considered a workable compromise" (MN-FG 6.208) [V]; model plans cut a
160 acre farm into five 20 acre fields plus smaller ones near the farmstead, and "farmers tried to arrange fields
that touched the farmstead" (same page) [V]; the smaller parcels lay near the stock yards (MN-FG 6.211) [V].
Field sizes today: NOT FOUND.
**Answer:** rectangles 2 to 3 times as long as wide, the big ones beyond the farmstead, small ones beside it. One
source for the shape rule (MN, gathering several period texts); KGS backs the grid.

**F4. Lanes, fences, windbreaks.** Narrow lanes "led between buildings, from farmstead out to fields and pastures"
(MN-PS 6.405) [V]; the drive comes to the house from one side and branches to the farmyard (MN-PS 6.407) [V]; one
drive on a small or middle farm, 16 ft for machines (IL, slide 12) [V]. Fences keep stock out of gardens and fields
and inside yards and pastures (MN-FG 6.193) [V]; the barnyard "takes the form of a paddock, corral, or feedlot" (SD
p. 40) [V]. Windbreaks on the north and west sides (MN-TW 6.529; WI p. 1; ISU) [V], "almost never necessary" on more
than two sides (MN-TW) [V], at least 65 ft from what they shelter (WI) [V].
**Answer:** one drive from the road past the house into the yard; lanes from the yard out to the fields; fences
around yards, pens and gardens; trees on two sides only. Two or more sources: yes.

**F5. Silo and barn, the landmark.** Silos stood outside the barn, joined by a chute, most often at its gable end
(MN-PS 6.447 to 448, quoting Noble's survey) [V]; they are "often found near farm barns" and 18 to 60 ft tall (SD
p. 40) [V]. Barn and silo as the farm's image: "The tall round silos that flank red barns in the familiar images"
(Places Journal, https://placesjournal.org/article/american-barn-agricultural-history-and-cultural-symbol/) [V,
helper only]. How far a silo is seen: NOT FOUND.
**Answer:** the silo stands against the barn's gable end; the pair is the farm's mark.

**F6. American against European.** In South East England "Courtyard plans are the most common forms of farmstead
layout": U-plans, full courtyards, loose courtyards, dispersed plans (SE p. 13) [V]; in the Peak District linear
plans are 40%, courtyards 37% (PD p. 21) [V]. In Germany the three-sided farm, house, stable and barn at right
angles in a U, is "sehr weit verbreitet" (NA p. 48) [V]. The Midwest farmstead is open, its buildings detached
around a yard (F1).
**Answer:** two templates fit: the compact U-yard (Europe) and the open court (Midwest). Either keeps the house
on one side of the yard and the barn across it.

### Towns and suburbs

**T1. Streets and blocks.** The grid was "the primary mode of geometric spatial ordering in US cities"
(BOEING p. 4) [V]; medieval new towns were grids too, with "one of the square blocks in the centre ... left open"
for the market (BOE p. 56) [V]. Block sizes: 55, 82 and 110 m in one medieval town (BOE) [V]; 80 to 90 m, 60 to 80
m in centres (UDC 3.7.2) [V]; "Small square blocks, of about 60-80m, perform better" (SIK) [V]; the transect caps
block perimeters smaller toward the centre (SC Table 14c) [V, table garbled in the text, helper only]. A town
street is 50 ft between lot lines with 26 ft of road (SC Table 4C) [V, helper only].
**Answer:** a grid of blocks about 60 to 110 m, smallest in the core.

**T2. The centre and its landmark.** The Midwest county seat puts the courthouse on a square ringed by the main
shops; the other small town type is a main street (SCH p. 129) [V]. The 1573 laws put the plaza at the centre, 3 to
2 in proportion, the church on "a complete block so as to avoid having other buildings nearby", raised and "seen
from all sides" (LOI 112, 113, 119, 124) [V]. The transect code places civic buildings "at the axial termination of
a significant Thoroughfare" or on a civic space (SC 3.5.4e) [V]; landmarks are best where major streets converge
(UDC 3.6.1) [V].
**Answer:** the landmark stands alone on its block at the square, a little raised, taller than its neighbours, at
the end of the main street.

**T3. Districts.** Burgess's rings: the business core, a zone of transition, workers' homes, homes, commuters'
suburbs (BUR p. 50) [V]; small towns have a square, a main street or a railway depot as the core (SCH p. 129) [V].
The transect code wants the main civic space within 800 ft of the centre and a playground within 800 ft of every
home (SC 3.5.3) [V, helper only]. Industry by the railway in small towns: NOT FOUND.
**Answer:** shops and civic buildings at the centre, homes around them, suburbs at the edge, small greens spread
through the homes.

**T4. Lot sizes.** Shop lots are narrow and deep: 9.2 by 27.5 m in a medieval town (BOE) [V]; "Lots 15-20m wide
and 30-40m deep" as good centre modules (SIK) [V, helper only]; town lots "46 feet wide and 92 feet deep" (LOI 104)
[V, helper only]; suburban lots 72 to 120 ft wide (SC, T3) [V, helper only] and a 1952 minimum of 70 ft (APA PAS
Report 37, https://www.planning.org/pas/reports/report37.htm) [V, helper only].
**Answer:** shop lots about one shop wide and three deep, wall to wall; house lots about twice as wide; suburban
lots about three times or more [I, from the figures].

**T5. Density from centre to edge.** Clark: density falls "off progressively as we proceed to the outer suburbs"
in an exponential decline, the central business zone holding few residents (COH pp. 1168 to 1169) [V]. The
transect: buildings of 1 to 2 storeys at T3, up to 5 at T5, with setbacks from 24 ft down to 2 ft and lot coverage
from 60% to 90% (SC, the zone pages) [V].
**Answer:** toward the centre, buildings get taller, closer together and nearer the street.

**T6. Suburb layout.** "Long curvilinear blocks avoided four-way intersections in favor of cul-de-sacs" with
uniform setbacks (TCLF) [V, helper only]; the FHA's curving plans, long blocks, uniform setbacks, open yards and
parks (PA) [V, helper only]; street patterns moved from grids to "loops and lollipops" from the 1960s (BOEING p. 5)
[V].
**Answer:** curving loops and dead ends, houses at even setbacks on wide open lots.

### Games

**G1. Katamari.** The game starts with "thumbtacks and ants" and works up to buildings and clouds
(https://en.wikipedia.org/wiki/Katamari_Damacy) [V]; walkthroughs name each stage's areas by place (living room,
garden, street; https://www.supercheats.com/playstation2/walkthroughs/katamaridamacy-walkthrough01.txt) [V, helper
only]. Growth opens "areas that were formerly blocked" (Wikipedia) [V]; players describe size gates ("Get to the
45cm gate as fast as you can"), a fence to the street beyond which "there are much larger objects", and big things
set near the start to come back for (Steam thread) [V]. The designer filled the space on purpose: empty "I would
feel empty or lonely" (https://www.gamedeveloper.com/game-platforms/gdc-keita-takahashi---the-complete-gdc-lecture)
[V, helper only]. A developer's own map of object placement: NOT FOUND.
**Answer:** each place holds things that belong there; the start is among the smallest; bigger places lie behind
something the player outgrows; a few too-big things near the start are met early and lifted later.

**G2. Hole games.** A 100% guide: "spawn next to a park, eat everything, head to the 2nd park", first the posts,
mailboxes and hydrants round the park, then "picnic tables in the park, trees, and a bench", then the buildings
round it (TTP) [V]; another guide from the same site: cars along the streets, the intersections in the middle
(https://www.touchtapplay.com/hole-io-cheats-tips-strategy-guide/) [V, helper only]. Both are player guides; a
designer's statement: NOT FOUND.
**Answer:** a park of small things at the start, street things round it, cars on the roads, bigger buildings
toward the centre; a second park repeats the small start elsewhere.

**G3. Other grow games.** Tasty Planet, Feeding Frenzy, Hungry Shark: snippets only on growth, no stated layout
rule: NOT FOUND.

**G4. Leading the player.** Disneyland's castle draws the eye on entering, and good levels let the player's eyes
pull them through (Schell ch. 18, "Indirect Control Method #4: Visual Design") [V]; landmarks are what players
remember (Schell ch. 21, "A Word about Landmarks") [V]. Rogers: scatter weenies along the route, leading from one
to the next, and lay pickups as breadcrumbs to lead through the level (Rogers lvl 9) [V]. A study of one open world
splits landmarks into tall "flags" and ground "breadcrumbs", and draws the player "Every 30 seconds or less"
(Weenies) [V]. Weenies "must be visible at the correct place and time", and a Mario level shows "each main set
piece being visible from the beginning of the level" (Mario/Mickey) [V].
**Answer:** the landmark is seen from the start; a ground trail leads to it; something new pulls at least every
30 seconds. Two or more sources: yes.

**G5. Reading a layout from above.** Rogers: divide open worlds into clearly marked zones, as Disneyland's lands,
each different down to its bins (Rogers lvl 9) [V]. Lynch's elements in games: "Edges create boundaries between
districts", districts share a character, landmarks pin a location (Reeve) [V, helper only]. Gestalt: things close
together, or enclosed together, read as one group
(https://gamedeveloper.com/design/game-design-and-gestalt-laws, about interfaces) [V, helper only]. A talk on
top-down level readability: NOT FOUND.
**Answer:** each patch is a district: its own kinds, close together, an edge (fence, lane) round it, and visible
space between patches.

**G6. Procedural placement from hand-made pieces.** Spelunky: a 4 by 4 grid of rooms, the path laid first, side
rooms filled after, each room picked from hand-made templates with chance tiles (Kazemi) [V]; "8 to 16 templates"
per room type was not on the page cited [V for the rest, that figure unchecked]. Dead Cells: "The overall world
layout is fixed and designed by hand", hand-made room tiles placed by a generator that follows a graph per biome;
fully procedural levels had "no feeling of consistency or immersion" (Dead Cells) [V]. Poisson-disc scatter keeps a
minimum gap, about 30 tries per point (Bridson) [V]. Compton: "Perceptual uniqueness is the real metric"; most
output can be background that lets a few characterful pieces stand out (Compton) [V].
**Answer:** hand-made frame and patch templates; the generator picks and places them by rules; variety inside a
patch from slots and a gap-keeping scatter.

## What the code allows (measured or read here)

- **The growth budget** (`tuning.ts`, `sim.ts` lines 211 to 218): stepping from 1 to 5 takes 8 + 32 + 128 + 384 =
  552 meter points, about 8 lifts of class 1, then 8 of class 2, 8 of class 3 and 6 of class 4 at the least.
  Today's level 4 places about 1,300 points besides the barn, 2.3 times the budget [I, from its counts].
- **Footprints** (`objRadius` with `place.ts` `GAP` 0.4 m): things of class 1 to 5 sit 1.1, 2.0, 3.6, 6.4 and
  10.4 m apart centre to centre at the tightest.
- **What the first screen shows** (computed from `src/view/scene.ts`: FOV 50, pitch 58, the view radius framed
  across the narrow side; scratch script, not yet measured on the page): the camera sees about 2.8 times further up
  the screen than sideways. At step 1, 9 m to each side, 25.5 m up and 14 m down on an iPhone 13 in Safari with its
  bars (390 by 664 assumed), 32 m up on the full screen (390 by 844); at the top edge about 12.7 m to each side.
  At step 5, 38 m sideways and about 108 m up. The camera never turns, so up the screen is always world minus z.
  [I: computed; TOR-T10 measures it with the page's `toPage` hook before a test leans on it.] This explains part of
  TOR-T06's landmark searches: a barn 56 m out is in view at step 5 only if it lies up the screen.
- **The bot's seat** is a 9 to 38 m circle (`bot.ts` line 95), the narrow side only: it does not see the extra
  ground up the screen, so a landmark a person sees up the screen is reached by the bot through the edge arrow
  (TOR-T06-Q9) [I, from the code].

## The patch design

For TOR-T10. Numbers are starting guesses: the bite batch and the row search set the counts and world sizes
against the bands (rules.md section 5). The design has three parts: the patch library, the placement rules, and
each level's patches.

### The Farm's patch library

Each patch is a small place that belongs together (G1, G5), made from the kinds in `src/sim/kinds.ts`. All
buildings in a patch share one orientation (F1, the most common Midwest type), and every patch has a front, the
side that faces its lane.

| Patch | Real model | Holds | Footprint | Arrangement |
|---|---|---|---|---|
| `field` | a crop field (F3) | 12 to 24 crops; 1 to 3 farmers; 0 to 2 buckets | about 7 by 3 to 10 by 5 m | crops in 2 to 4 straight rows, the field 2 to 3 times as long as wide; farmers inside or at its edge; buckets at the edge on the lane side |
| `fenced field` | a field with its fence (F4) | a `field` plus 4 to 8 fences | about 10 by 6 m | fences in a straight line along one or two long sides, a gap left on the lane side |
| `yard` | a pen or small work yard (F1, F4) | 3 to 6 crates; 4 to 8 fences; 1 to 2 buckets; 0 to 2 farmers | about 8 by 8 m | fences round three sides (a U, open to the lane); crates stacked in a block inside; a scarecrow may stand at its corner |
| `machine yard` | sheds and machines (F1 zone 2) | 2 to 3 sheds; 1 to 2 tractors; 0 to 2 carts; 0 to 3 crates | about 14 by 9 m | sheds side by side in a row facing the lane; tractors and carts parked in front of them |
| `house plot` | the farmhouse with its garden (F1) | 1 house; a garden of 6 to 12 crops; 1 shed (the hen house); 2 to 4 fences; 0 to 1 farmer; 0 to 2 buckets | about 16 by 10 m | the house nearest the lane, the garden beside it with fences round it, the shed behind |
| `greenhouse row` | a market garden | 2 to 3 greenhouses; 6 to 12 crops; 1 to 2 farmers; 0 to 1 cart | about 22 by 9 m | greenhouses side by side, crops in rows between them |
| `farmstead` | the open court (F1, F5; TOR-T08-Q2) | the barn (the landmark); the silo at the barn's gable end, on level 10; a house across the yard; 1 to 2 sheds along the yard's sides; in the yard 3 to 5 crates, a cart or tractor, 1 to 2 farmers | about 30 by 24 m | the yard in the middle; the house on the side nearest the lane, the barn across from it, about 14 to 18 m apart (F2's 45 to 60 m shrunk about 3.5 times); sheds on the other two sides |
| `lane` | the drive and field lanes (F4) | breadcrumbs: buckets and farmers, a cart now and then, each level's count by kind in its row (`laneThings`, TOR-T12-Q39, Q48) | a strip 3 m wide | roads at right angles round the patches, one to every patch's front, all joined at the start; main road where three or more patches are reached through it, branches elsewhere (TOR-T12-Q37, Q38, Q46); things spread evenly along them outside the patches. Replaces TOR-T08's straight lanes between patches' fronts, 22 to 57% of whose length lay under a patch |

Ground under each patch (soil under fields, gravel under yards, a lane strip) would make the districts read from
above (G5; Rogers lvl 9): the grey box gets a flat tint per patch type, its colours picked on TOR-T10's sheet
beside the arrow's (TOR-T08-Q4).

### Placement rules

1. **A row lists patches, not kinds.** A level row names its patches (type, how many, which ring, which hold goal
   things) and keeps its seed, so one row is still one level and the same row gives the same layout (rules.md
   section 5). The code's shape is TOR-T10's (`sim-patterns`).
2. **Rings by size.** A patch's ring comes from its biggest liftable kind (the landmark aside). Distances from the
   start to the patch's centre: ring 1 (`field`, `fenced field`) 0 to 14 m; ring 2 (`yard`) 8 to 22 m; ring 3
   (`machine yard`) 16 to 34 m; ring 4 (`house plot`, `greenhouse row`) 24 to 48 m. Each ring starts inside the
   view of the step before (9, 13, 19, 28 m), so the next size is in sight as the player steps up (G1, G4).
3. **The start is in a field.** The saucer starts at the edge of a `field` (or a `fenced field`), never inside a
   building's footprint; on levels 1 to 3 and on each level that brings a new kind, goal things stand inside the
   9 m circle round the start (TOR-T06-Q6) or, for things too big at first, up the screen within the first screen
   (rule 6's measure). The "first screen" for a test is the 9 m circle, which every screen shape shows.
4. **Too big, seen early.** On a level that teaches a new size step, one patch of the next size stands up the
   screen in the first screen, so the player meets it too big and comes back for it (G1; TOR-T06-Q12's level 2).
5. **Patches are districts.** At least 2 m of open ground between two patches' footprints (G5); nothing loose
   between them except grass and what a lane carries (TOR-T08-Q3; scenery from the packs may dress the grass in
   the art pass). Lanes run at right angles round the patches, never under one while a way round exists; a 2 m gap
   is room for a road (TOR-T12-Q38, Q47). Inside a patch the layout is the template's rows and lines with a small jitter (up to 0.3 m, as
   `place.ts` has now); loose things in a patch (farmers, buckets) by a gap-keeping scatter (Bridson).
6. **The landmark and its trail** (TOR-T06-Q4; G4). The `farmstead` stands up the screen from the start, within
   20 degrees of straight up, close enough that the barn shows in the first screen (about 25 m on the iPhone 13 in
   Safari, computed; TOR-T08-Q1). A `lane` runs from the start field to the farmstead's yard, and the
   patches along it climb the ladder: a field at the start, a yard, a machine yard, the farmstead's house and sheds,
   then the barn. The patches the player needs to grow from step 3 to 5 (more machine yards, house plots) lie beside
   and beyond the farmstead, so the player meets the barn too big and grows round it (G1).
7. **Enough to grow.** A landmark level places at least about twice the growth budget (552 points) besides the
   landmark, at least half of it within the rings' outer edge; other levels place enough of the goal's step to
   reach it with spare (`validateRow` checks counts against the goal now; TOR-T10 adds the budget check).
8. **The world's edge.** Patches keep inside the world's square with 1 m to spare, as `place.ts` does now; the
   world's half width is the row's, set so the outermost ring fits.

### The Farm's ten levels as patches

Rules.md section 5's list (TOR-T06-Q12). Counts are starting guesses for TOR-T10's row search.

| Level | Goal | Patches (rings by rule 2) | First screen | Notes |
|---|---|---|---|---|
| 1 | 5 farmers | 4 `field` with 2 to 3 farmers each, lanes between | the start field with 3 farmers inside 9 m | only class 1 things |
| 2 | 6 crates | 4 `field`, 3 `yard` | a `yard` up the screen, its crates too big at first | teaches step 2 by rule 4 |
| 3 | crops and fences | 4 `fenced field`, 2 `field`, 1 `yard` | the start field is a fenced field | both goal kinds in one patch type |
| 4 | 3 tractors | 4 `field`, 3 `yard`, 2 `fenced field`, 2 `machine yard` | a machine yard up the screen, its tractors too big at first | the new kinds of step 3 come in one patch type |
| 5 | 3 houses | 5 `field`, 3 `yard`, 2 `machine yard`, 4 `house plot` | a house plot up the screen, too big at first | greenhouses wait for level 9 (TOR-T08-Q6) |
| 6 | the barn | the trail (rule 6): start field, yard, machine yard, `farmstead` without the silo; beside and beyond it 4 `house plot`, 2 `machine yard`; 4 `field`, 3 `yard` | the barn up the screen | peak 1 |
| 7 | farmers and sheds | 5 `field` with 3 farmers each, 3 `machine yard`, 2 `yard`; a smaller world | farmers in the start field | relief: both goal kinds close to the start |
| 8 | houses and carts | a lane hamlet: 5 `house plot` along one lane with carts on it, 2 `machine yard`, 4 `field`, 3 `yard` | none needed (no new kind) | steps 3 and 4 together |
| 9 | greenhouses | 3 `greenhouse row` far apart on long lanes, 2 `machine yard`, 1 `house plot`, 4 `field`, 2 `yard`; a wide world, low density | one greenhouse up the screen (a new kind) | the twist: small farms far apart |
| 10 | the silo | the trail to a `farmstead` with barn and silo; 3 `house plot`, 1 `greenhouse row`, 3 `machine yard`; 5 `field`, 3 `yard` | the barn and silo up the screen | peak 2, the finale: the whole farm; the silo's first level (TOR-T08-Q6) |

### A first draft for the city (levels 11 to 20)

From T1 to T6 and G2, on the city's size ladder (rules.md section 3: bins and people; benches and signs; cars;
small shops and houses; city hall or the church). Which city pack, and so the exact kinds, waits for pick round 1;
this is a direction, not rows.

| Patch | Real model | Holds | Arrangement |
|---|---|---|---|
| `park` | a small green (T3; G2's start) | bins, people, benches; signs at its edge | paths across, benches along them, an edge of signs and posts |
| `parking lot` | the lot by a park or shops (G2) | cars in rows, bins, people | cars in two facing rows |
| `street` | a street between blocks (T1) | cars parked along both kerbs, signs, bins | a strip about 1 block long |
| `house block` | a block of town houses (T4) | houses on lots about twice a shop's width, bins and a car at each | houses in a row facing the street, gaps between |
| `suburb loop` | a curving street of wide lots (T6) | houses on wide lots at an even setback, a car at each | houses along a curve, more space between them |
| `main street` | the shop row (T2, T4) | shops wall to wall, signs, benches, parked cars | shops side by side facing the street, both sides |
| `square` | the square with the landmark (T2) | city hall or the church alone on its block, benches, people | the landmark centred, a little raised, at the end of the main street |

**The city's direction:** the start is a `park` at the town's edge (G2); streets and parking lots hold the cars;
house blocks and suburb loops lie round the town; the main street leads in to the `square`, where the landmark
stands alone at the end of the street's axis (T2), so density rises toward the centre (T5) while the player climbs
the size ladder. A city landmark level's trail is the main street itself. A city level starts at the edge
(TOR-T08-Q5).

## Known gaps

1. Building spacing for fire on a farm, modern field sizes, and how far a silo is seen: NOT FOUND (F2, F3, F5).
2. The farm answers lean on one compiled study (MN), which gathers many period texts; its claims were paired with a
   second source where one was found (IL, SD, UMN 142, WI, ISU).
3. Lynch's *The Image of the City*, the FHA's own bulletins, Clark's paper and Perry's neighbourhood unit were not
   opened; their ideas came through secondary sources (T2, T5, T6).
4. Industry by the railway in small towns: NOT FOUND (T3).
5. Katamari's object placement: no developer source; the gates and grouping come from player guides and threads
   (G1). Hole games: player guides only (G2). Other grow games: NOT FOUND (G3).
6. A talk on reading a top-down layout: NOT FOUND; the gestalt source is about interfaces (G5).
7. Spelunky's "8 to 16 templates" figure was not on the page cited (G6).
8. What the first screen shows is computed from the camera code with an assumed Safari viewport, not measured on
   the page (the code section above).
9. Helper-only claims (read by a helper, not checked here) are marked "helper only".
