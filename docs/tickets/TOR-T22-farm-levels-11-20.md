# TOR-T22 Levels 11 to 20: ten more rural levels

**Model:** Opus, high effort. **Size:** 4 chats, set in chat 2 once the rounds were answered (chat 1 the facts, 2 the rounds and the build, 3 the sheet and its pick, 4 the phone round, the read and the close); first 2 [I], then 3 (the round, the ten rows and a sheet of them from above; the phone
round, the read of the diff and the close). The same work on rows 1 to 10 ran past its first size twice (TOR-T10,
TOR-T21), so the first chat writes the Size again once its round is answered.
**Depends on:** TOR-T21 (the placement code, the row's `roads` and holdings). **Settles:** the demo's 20 levels, all farm
and rural land (TOR-Q49).
**Touches:** rows 11 to 20 in `src/sim/levels.ts`, `src/sim/farmMap.ts`, `src/sim/place.ts` and `src/sim/mapRules.ts` with their tests,
`src/sim/kinds.ts`, `src/sim/tuning.ts` (the windmill's size), `tools/synty_models.json`, `tools/synty_build.py` and `tools/bundle_check.ts` (its "shorten"), the layout's view files outside `src/view/scene.ts`, the
comment and the fallback for levels past 10 in `src/meta/economy.ts`, `tools/row_search.ts`,
`tools/noclock_probe.ts` (it stops at level 10), `src/sim/sim.test.ts`, `src/view/groundPaint.ts` and `look.ts` (only for a new patch type), `art/sheets/`, `docs/design/rules.md` (section 5),
`docs/sessions/`, this file, its row in `docs/tickets/README.md`. It never runs beside TOR-T14 (`tools/`, the models
bundle), TOR-T25 or TOR-T30 (`src/meta/`).
**Skills:** `design-lenses`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Ten more levels of farm country, made from what levels 1 to 10 already have: the models, the size ladder, the ground,
the dressing, TOR-T21's roads, plots and fields. The user's reason is time and resources (TOR-Q49), so a new art set is
out; what a level may add is this ticket's question round.

## For the question round

- **What keeps levels 11 to 20 fresh** on one setting (Schell #69 Interest Curve, ch. 16): other land (a village along
  a road, an orchard, woods, a pond farm), harder goal mixes, a time of day per level (the backlog), a model of the Farm
  pack not used yet. Each with its cost in chats.
- **The roles of the ten** in the difficulty's sawtooth (TOR-T06-Q2), and their landmarks.

## Facts checked against the code (2026-12-11, chat 1, on 117d34a)

- `src/sim/levels.ts` holds rows 1 to 10; `LevelRow.setting` allows `'city'`, which no row uses.
- The page and the save read `LEVELS.length` (`src/main.ts`), so ten more rows need no change there.
- `src/meta/economy.ts`: "Levels 11 to 20 repeat level 10 until the city's rows exist" (`PACE_LEFT`, the pace behind the expected
  upgrades). The race's win chances (`src/meta/raceTable.ts`) also repeat level 10's past it; both are TOR-T30's to refit.
- What the game draws, one model a kind but the farmer's three: the Shelter, Farmhouse 01, Greenhouse 01, Barn 03 and two
  Silo 01 side by side (`pick` in `tools/synty_models.json`). Garage, outhouse, coop, water tower, the other barns and silos are only
  `candidates` for a sheet: not in the game.
- A kind may have several models: `src/view/scene.ts` takes them in turn by the thing's number, not by level.
- Checked on every row of the table, so on new ones too: the map's rules and lane things (`place.test.ts`); the goal's count, the growth
  budget, a landmark or a new kind in the first screen, the landmark's front clear (`sim.test.ts`); the view's plans.
  `tools/noclock_probe.ts` takes `LEVELS.slice(0, 10)`: it must be widened, or Done when 3 reads nothing of rows 11 to 20.
- One thing only stands up the screen (a patch, the farmstead or the hamlet), so a row cannot hold two farmsteads.
- A new patch type touches `levels.ts`, `RING_IN` (`farmMap.ts`), `TEMPLATE` (`place.ts`), and in the view `CHANNELS`
  (`groundPaint.ts`) and `look.ts`. What grows on an empty field is `FILLERS` (`farmMap.ts`), drawn by `src/view/fillers.ts`.
- The light is read once, when the page loads (`scene.ts`, the constructor), and the baked shadows take its sun: a time of day per
  level changes `src/view/scene.ts`, which this run keeps out of this ticket, and TOR-T23 works there next.
- The rules of play hold here too: goals in sight, the landmark up the screen, small things near the start (TOR-T06,
  TOR-T08, TOR-T10), and TOR-T21-Q1 to Q6. A row whose holding would run big to small, or whose windbreak would land on a road or
  past the edge, is refused ("no room for").
- A goal's picture is taken from the loaded model (`src/view/kindPictures.ts`), so a new kind needs no drawn picture and no change
  in `src/ui/`; nothing in `src/audio/` names a building's kind (chat 2, a search for barn and silo).
- The windmill (`SM_Prop_Windmill_01`) and the water tower stand on smaller ground than the farmhouse: half diagonals of 3.06 and 1.96 m
  against the house's 4.05 and the barn's 5.03 (`kindRadius`). A size 5 landmark of the barn's footprint is the windmill at about 1.6
  times (19 m high, before a lowering like the silo's) or the water tower at about 2.6 times (chat 2).
- The pack has grown fruit trees: apple 1,044 triangles, cherry 2,250, orange 845, 3 to 4.3 m high (`art/sheets/TOR-T22-round1.png`, one scale).
- The clocks of rows 11 to 20 are fitted in TOR-T30.

## Done when

1. Rows 11 to 20 are in the table, and each passes the same placement, overlap and sight tests as rows 1 to 10 (the
   pass case); a row broken on purpose in a scratch copy fails them (the fail case).
2. A sheet shows the ten from above beside levels 1 to 10, and the user has picked.
3. The test bots win levels 11 to 20 with `&noclock`; the frame bar holds on the iPhone 13 on the heaviest of them.
4. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round, the sheet's pick, one phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T22-Q1 | **The land (the user, round 1, 2026-12-11):** new maps from today's patches (a village along one road, a greenhouse estate, woods with few farms) and orchards: rows of fruit trees the beam cannot lift, a fourth thing that grows on empty fields. The look is picked on the sheet. |
| TOR-T22-Q2 | **One new landmark, the windmill,** at about 1.6 times its model's size, first met as level 15's goal; the user sees it in the game before it stays (its frame is thin from above). |
| TOR-T22-Q3 | **A golden hour on some levels, built in or after TOR-T23,** which works in `src/view/scene.ts`; not in this ticket. The light must not hide what can be lifted. |
| TOR-T22-Q4 | **Two waves:** 11 relief, 12 to 14 build-up, 15 peak, 16 relief, 17 to 19 build-up, 20 peak, the finale. Level 10 is a peak, no longer the finale. |
| TOR-T22-Q5 | **At most two kinds a goal, with bigger counts; level 20 asks for the barn and the silos,** on more farms than level 10. |
| TOR-T22-Q6 | **The ten (the user, round 2, 2026-12-11; drafts in `art/sheets/TOR-T22-draft-maps.png`):** 11 small orchard farm, 14 farmers and 5 scarecrows; 12 tractor country on two side roads, 6 tractors and 4 carts; 13 a village with a farm road each side, 5 houses; 14 a greenhouse estate, 6 greenhouses and 10 crates; 15 the windmill farm, the windmill; 16 the pumpkin harvest, the smallest map, 60 crops and 14 fences; 17 a few farms in deep woods, 4 houses and 8 sheds; 18 a bigger village, houses along both roads, 7 houses and 20 farmers; 19 a big estate on two side roads, 7 greenhouses and 7 tractors; 20 the biggest map, the barn and the silos. Counts may move once the bots play them. |
| TOR-T22-Q7 | **Each level of 11 to 20 grows its own mix on its empty fields:** 11 and 18 mostly orchards, 12 mostly bare, 15 and 16 mostly wheat, 14 and 19 mostly corn, 13 and 20 the full mix. Levels 1 to 10 keep theirs. |
| TOR-T22-Q8 | **Level 17 alone breaks M3's 45%:** woods right up to the roads, fields only beside the farms; if the bots get lost there, the farms move closer. |
| TOR-T22-Q9 | **The scarecrows stand in the fields (the user, chat 2, on level 11's first screen: "scarecrows look weird in the middle of stoned area instead of the field? maybe pick something else?"):** on levels 11 to 20 among the pumpkins, none on a stony yard; level 11 keeps them as a goal. Whether levels 2 to 10 follow is open. |

## Handoff

**Done (chat 2):** rounds 1 and 2 (TOR-T22-Q1 to Q8) and rows 11 to 20 in `src/sim/levels.ts` with what they need: orchards
(`planOrchards`, `src/view/fillers.ts`), a level's own crops (`grows`), deep woods (`woods`), the windmill (a kind, its yard in
`place.ts`, its model in the bundle), `rules.md` section 5. How each was checked is in the run log.

**Next (chat 3): the sheet and its pick.**

1. Copy `art/sheets/TOR-T21-maps.py` to `TOR-T22-maps.py`: levels 1 to 20 from `tools/map_research/layout_dump.ts`, each row of the
   sheet one ten. It has no orchard fill and no windmill yet: add both (`GROUND`, `fill` colours and lines, `BOX`, `COL`, the legend).
   `draw.py` in the coordinator's notes folder (`TOR-T22/`) draws two rows of five from a dump. Replace `TOR-T22-draft-maps.png`, whose
   levels 15, 17, 18 and 20 and all field colours are out of date, or say so in its caption.
2. Beside the maps, phone-size shots of the game itself (390 by 664, `?test&level=N&noclock`): the first screens of 11 to 20, an
   orchard from above (level 18) and level 17's woods. **Nobody has looked at level 17 in the game yet.**
3. Put the sheet to the user with these questions:
   - The land of the ten: keep, or which to change.
   - **The windmill stays or goes** (Q2 asks the user to see it in the game first). It stands whole in level 15's first screen.
   - **The scarecrows of levels 2 to 10** still stand on the stony yards (Q9 moved those of 11 to 20 into the fields). Moving them too
     takes `scarecrow: [0, 1]` on those rows' fields and `[0, 0]` on their yards; it changes those layouts, so their clocks, which
     TOR-T30 fits again anyway. ➡️ Move them, before TOR-T30 runs.

**Then (chat 4):** the comment and the fallback for levels past 10 in `src/meta/economy.ts`, unless the coordinator leaves it to TOR-T30; the
phone's frame round on the heaviest level (20 has the most things; 18 the most orchards for its size), the play check, the read
of the diff, the close.

**Open, not decided:**

- The windmill's walls are its whole outline, 6.2 by 7.9 m (`kindBox`), while its legs stand 3.5 m apart: the saucer bumps
  against air beside them. `tools/bundle_check.ts` asks for the outline; to feel in the phone round.
- The bots won 11 to 20 on 3 seeds a skill only; run `node tools/noclock_probe.ts 20` before Done when 3 is ticked.

**Gotchas:** every other checkout needs the new bundle: `npm run kinds` (25 s), or copy `art/synty-converted/farm_kinds.glb`
and `.json` from the main checkout, or the game stops at load with "no model for windmill". A new kind goes at the end of `KINDS`.
To save context do not read `scenery.ts`, `woods.ts` or `scene.ts` in full.

**Start line:**

```
**Model:** Opus, high effort.
Read docs/tickets/TOR-T22-farm-levels-11-20.md and do it.
```

## Run log

### Chat 1 (2026-12-11, under the coordinator)

- Model and effort checked against the header: Opus, high.
- The ticket's facts checked against the code and rewritten; the round prepared with the Skills line's four skills loaded.
- Sizes by `tools/tri_count.py` in headless Blender; its cases: `SM_Generic_Tree_01` gives its known 598, a missing file an error
  row. Also read: Farmhouse 02 7,347 triangles against the game's 14,828; Barn 02 10,206 and Barn 01 13,133 against Barn 03's 8,156.
- No code changed, so no tests ran; no helpers ran. Stopped in the quiet zone (263k by the hook) before the round: too much was read whole
  at the start (TOR-T21's file, `rules.md`, the decisions), which the hand-over's reading list avoids. Size 2 to 3.
- **Rewritten on 2026-12-11** by the coordinator from the town's ticket (TOR-Q28 to TOR-Q49); the town's text is in git
  at `b555a25`, `docs/tickets/TOR-T22-town.md`.
- **Chat 2 (2026-12-11):** two rounds asked and answered (Q1 to Q8), then the build.
  - Rows: the map's rules, the lanes, the goal's counts, the growth budget, the first screen and the landmark's front hold on all twenty
    (`npm test`, 300 of 300; `tsc` clean). Shown to fail: level 15 under its growth budget (1,445 points of 1,656) and level 20's farmhouse
    in front of the barn were both refused before they were put right; the landmark test now reads every landmark of a goal, not
    the first only.
  - Levels 1 to 10: their layouts and crops are the same before and after (two dumps compared; a thing moved 1 cm is found).
  - Crops: the favourite grows on 62 to 74% of a level's empty fields (levels 11, 12, 14, 15, 16, 18, 19); at the first weights level 14
    had 39%, so a favourite may now have like neighbours. Level 17 covers 25% of its land.
  - The windmill: at the barn's distance the goal bar would cut it about 2.5 m up in the first screen (worked out from the camera, a 9 by 16 screen), so it stands by
    the road; its tower is pressed from 18.9 to 12 m with the wheel round ("shorten", `tools/synty_build.py`). Bundle 8.68 to 9.03 MB,
    `bundle_check` passes with 14 kinds. Seen in the game at 390 by 664: whole in the first screen, its goal picture made by itself.
  - Orchards: one sort a field, 4 m apart, a third with fruit (336 and 1,044 triangles for apple, 229 and 845 for orange).
  - Scarecrows (Q9): a field may hold one in place of the four crops it would touch; the test finds none off a field on 11 to 20,
    and finds some on the first ten's yards. Seen in the game on level 11, with an orchard in the first screen.
  - Bots with no clock: 9 wins of 9 on each of levels 11 to 20 (3 seeds, three skills); the longest 50.8 s, the low bot on level 17, before Q9; after it 9 of 9 again, times not noted.
