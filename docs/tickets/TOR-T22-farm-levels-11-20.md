# TOR-T22 Levels 11 to 20: ten more rural levels

**Model:** Opus, high effort. **Size:** 6 chats (chat 5: round 1 asked for the windmill's smaller wall, whose round opens chat 6); 5 (chat 3: its sheet was ready past the quiet zone, so the pick opens chat 4); 4, set in chat 2 once the rounds were answered (chat 1 the facts, 2 the rounds and the build, 3 the sheet and its pick, 4 the phone round, the read and the close); first 2 [I], then 3 (the round, the ten rows and a sheet of them from above; the phone
round, the read of the diff and the close). The same work on rows 1 to 10 ran past its first size twice (TOR-T10,
TOR-T21), so the first chat writes the Size again once its round is answered.
**Depends on:** TOR-T21 (the placement code, the row's `roads` and holdings). **Settles:** the demo's 20 levels, all farm
and rural land (TOR-Q49).
**Touches:** rows 11 to 20 in `src/sim/levels.ts`, `src/sim/farmMap.ts`, `src/sim/place.ts` and `src/sim/mapRules.ts` with their tests,
`src/sim/kinds.ts`, `src/sim/tuning.ts` (the windmill's size), `tools/synty_models.json`, `tools/synty_build.py` and `tools/bundle_check.ts` (its "shorten"), the layout's view files outside `src/view/scene.ts`, the
comment and the fallback for levels past 10 in `src/meta/economy.ts`, `tools/row_search.ts`,
`tools/noclock_probe.ts` (it stops at level 10), `src/sim/sim.test.ts`, `src/view/groundPaint.ts` and `look.ts` (only for a new patch type), `art/sheets/`, `docs/design/rules.md` (section 5),
`docs/sessions/`, this file, its row in `docs/tickets/README.md`; agreed by the coordinator in chat 3: the windmill in `docs/design/rules.md` section 3 and item 7
of `docs/tickets/TOR-T23-saucer-feel.md`; in chat 3 also `src/view/cast.ts` and `models.ts` (the windmill's shadow); in chat 5, for its wall, `src/sim/sim.ts`, `src/bot/around.ts`, `src/view/seeThrough.ts` and their tests. It never runs beside TOR-T14 (`tools/`, the models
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
| TOR-T22-Q6 | **The ten (the user, round 2, 2026-12-11; as built in `art/sheets/TOR-T22-maps.png`; the drafts the user saw are in git at `bd2afc4`):** 11 small orchard farm, 14 farmers and 5 scarecrows; 12 tractor country on two side roads, 6 tractors and 4 carts; 13 a village with a farm road each side, 5 houses; 14 a greenhouse estate, 6 greenhouses and 10 crates; 15 the windmill farm, the windmill; 16 the pumpkin harvest, the smallest map, 60 crops and 14 fences; 17 a few farms in deep woods, 4 houses and 8 sheds; 18 a bigger village, houses along both roads, 7 houses and 20 farmers; 19 a big estate on two side roads, 7 greenhouses and 7 tractors; 20 the biggest map, the barn and the silos. Counts may move once the bots play them. |
| TOR-T22-Q7 | **Each level of 11 to 20 grows its own mix on its empty fields:** 11 and 18 mostly orchards, 12 mostly bare, 15 and 16 mostly wheat, 14 and 19 mostly corn, 13 and 20 the full mix. Levels 1 to 10 keep theirs. |
| TOR-T22-Q8 | **Level 17 alone breaks M3's 45%:** woods right up to the roads, fields only beside the farms; if the bots get lost there, the farms move closer. |
| TOR-T22-Q9 | **The scarecrows stand in the fields (the user, chat 2, on level 11's first screen: "scarecrows look weird in the middle of stoned area instead of the field? maybe pick something else?"):** on levels 11 to 20 among the pumpkins, none on a stony yard; level 11 keeps them as a goal. Whether levels 2 to 10 follow: Q12. |
| TOR-T22-Q10 | **All ten levels stay as built (the user, the pick, chat 4, 2026-12-11, on both sheets).** |
| TOR-T22-Q11 | **The windmill stays (the user, the pick, chat 4).** Whether its wall is too wide for its legs is felt in the phone round. |
| TOR-T22-Q12 | **The scarecrows of levels 2 to 10 stand in the pumpkin fields too (the user, the pick, chat 4).** The maps TOR-T21's rounds passed keep every plot and every other thing's place but the 2 to 4 crops a scarecrow stands on; the farmers there face another way. |
| TOR-T22-Q13 | **The windmill stops the saucer at its legs (the user, round 1, chat 5: "windmill needs a smaller hitbox, especially in the back").** The wall was the box round the whole model, whose tower stands at the front: 4.1 m of open ground behind the legs, 1.4 m at each side. Now the box round the legs, 3.4 by 3.4 m (`kindLegs`). Felt in round 2. |
| TOR-T22-Q14 | **The two smallest saucers are seen through the windmill,** as through a tree: at the legs' back they fly under the wheel, which hid them (chat 5, the assistant's, a part of Q13; the user judges it in round 2, R2). Bigger ones show over it, and size 5 sees it whole. |

## Handoff

**Done:** rows 11 to 20, the pick, the read of chats 1 to 4 (the run log); round 1 on the phone, seven of eight rows passed (`docs/sessions/TOR-T22-r1.md`,
Results); the windmill's smaller wall (Q13, Q14) built, read and checked; round 2's checklist written and checked (chat 5).

**Next (chat 6):**

1. **Hand round 2 to the user,** `docs/sessions/TOR-T22-r2.md` (about 4 minutes). The phone is this ticket's until the coordinator says otherwise. Build HEAD (`npx vite
   build`), serve it (`npx vite preview --mode https --host --port 4444 --strictPort`; the PC's address from `ipconfig`, 192.168.10.18 on 2026-12-11), send
   the file and its "Where to start" and rows word for word, opening with "The server is up at ...".
2. **In the same message one question, by the grilling skill:** does the frame bar (Done when 3) count as met? On level 20 it holds in play in both
   browsers; with the biggest saucer flying over the whole map it is 57.3 over the slowest 30 s against 58, worst second 54, and the user called
   that flight "fine". Recommended: count it as met and add level 20's flight to TOR-T32's facts, which then cuts what costs the frames. The other way: TOR-T32
   moves up to come next (TOR-Q51 moved it only for TOR-T23 or TOR-T14). No lens bites: a measurement.
3. **The results** into the file's "Results". On `fix it` for R3's thin line (the tail's end through the size 4 saucer): let size 4 stop at the whole
   outline again, since it flies at the wheel's and the tail's height (`boxOf`, by size); then a read of that change. The windmill's wall has had 2 rounds of its 3.
4. **The close:** rule 6 of `docs/tickets/README.md`: the row, TOR-T30's row if it becomes ready, this file to `closed/` and the paths to it, `usage.py table --write` from the main
   checkout, the Durations line in `AGENTS.md`. The full check is the coordinator's. Tell it the phone is free for TOR-T03.

**Open, not decided:** the low bot is slow at times on level 19 (its longest win 88 s, level 20's 91 s, against medians of 28 and 36 s), for TOR-T30's fit;
the role table in `rules.md` section 5 lists levels to 10 only, for TOR-T30 too. The windmill has a shader program of its own now, which may be
compiled in play when level 15 follows level 14 (the warm-up runs once, at the page's load); every link of round 2 opens level 15 itself, so this is not measured: for TOR-T32.

**Gotchas:** never open a round's link with its `round=` on the PC: it writes a file among the phone's. Another checkout needs the new bundle: `npm run kinds` (25 s), or
copy `art/synty-converted/farm_kinds.glb` and `.json` from the main checkout.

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
- **Chat 3 (2026-12-11):** the look at the ten levels, two fixes, the sheets.
  - Each level seen in the game at its start and in wide tiles over its whole map (62 shots, `tools/stage_shots.mjs`, nothing logged
    by the page): goals stand out by their rings and light columns, in level 17's woods too; the landmarks of 15 and 20 stand free; nothing
    seen floating or overlapping.
  - Fixed: level 13's right-hand road had fields only, so four holdings more (a machine yard and a yard on each side road); the map's rules hold,
    no other level's layout changed (two dumps compared).
  - Fixed: the windmill threw a solid black wedge, one hull round its tower, wheel and tail; it now has a hull a piece (`CAST_PIECES`,
    `src/view/cast.ts`). Its test fails on the same model as one hull. Seen in the game before and after.
  - Bots with no clock, 20 seeds a skill: 20 of 20 for all three skills on each of the 20 levels (`tools/noclock_probe.ts 20`, after the fixes).
  - `npm test` 301 of 301, `tsc` clean. `TOR-T22-draft-maps.png` removed, the new map sheet in its place. No helpers ran.
  - Stopped in the quiet zone (263k by the hook) before the pick was asked. Size 4 to 5.
- **Chat 4 (2026-12-11):** the pick (Q10 to Q12), the scarecrows, the phone round.
  - Q12 first by the rows (`scarecrow` on the fields' `with`): every random draw after it shifted, so plots moved and counts changed on levels 2 and 4 to
    10 (level 6: 5 carts to 10). Dropped. Built instead as `crowsToFields` (`src/sim/place.ts`), which runs last: 18 scarecrows moved, 58
    crops gone, every plot and every other thing at its place (two dumps compared; a farmer moved 1 cm is found); 123 farmers face another way, since a thing's
    turn goes by its number.
  - The test now reads all twenty levels; its fail case, level 2 with three yards asking and no field, finds three.
  - Bots with no clock: 9 of 9 on each of the 20 levels (3 seeds). `src/sim` 82 of 82, `src/meta` 7 of 7, `tsc` clean; the play check 48 of 48.
  - All 18 moved scarecrows seen in the game among the pumpkins, none on a yard (14 here, all 18 by the round check).
  - The read of the diff (`checker`, 163k tokens, `117d34a..944a0ba`): 10 findings and one question. Fixed in 5a84a9b: the corn and the furrows behind a
    scarecrow (13 fields on 8 levels with a bare stripe of 3.4 to 4.6 m; the new test fails on the old code), a start field's own scarecrow that the
    move could have taken (no level today), the orchard test's tree too small and without a fail case, "shorten" with no test, five lines in `rules.md`,
    `tools/README.md` and comments. Passed on: the role table (TOR-T30). Dropped: the import circle of `fillers.ts` and `woods.ts`
    (used inside functions only, the build runs), a corn field counted as a plot with things by the orchards (kept, the comment says so).
    The question, a gap in the windmill's shadow: none, seen close up.
  - Round check (`round-checker`, 190k tokens in two runs): 6 and 2 findings, all wording.
  - Stopped in the quiet zone (261k by the hook) with the phone round ready.
- **Chat 5 (2026-12-11):** round 1 on the phone, the windmill's wall, round 2 written.
  - Round 1: seven rows pass, R4 asks for a smaller wall. Level 20 in play: Safari 58.1 to 58.7 a try, Chrome 58.8 to 59.2; the biggest saucer flying over it 57.3.
  - The wall (Q13): the model cut at 19 heights, its tower at the front, 4.1 m of open ground behind it. `kindLegs` holds the legs' box and how far it stands before the
    middle; `boxOf` hands it to the sim and the bot; `bundle_check` measures the legs below 3.2 m. Seen on shots first: at the legs' back the small saucers vanish
    under the wheel, hence Q14.
  - Checked: the new tests fail on the old code; 215 of the sim's, the bot's, the view's and the bundle check's pass, `tsc` clean; the play check 48 of 48, on the fixed build too; bots with no clock 20
    of 20 on each of the 20 levels, all three skills; the real level 15 flown at sizes 1 to 4 from four sides, each stop on the legs.
  - The read of the diff (`checker`, 150k tokens, `8404f61..d6c7675`): 4 findings and 3 it could not tell. Fixed: the windmill's legs cut out of its goal picture (seen cut, then
    whole: `unseen`, `src/view/seeThrough.ts`), the untrue lines in comments and docs. Kept, now in the rule's text: the yellow wobble that starts well before the stop
    behind the legs. Left to the user's eye in round 2: the worn ground, which still follows the whole model. Passed on: the shader program (Handoff, Open).
  - Round check 1 (`round-checker`, 150k tokens): the same picture and four of wording, all settled. Check 2, on the reworded rows: no findings (7k tokens more).
  - Stopped in the quiet zone (260k by the hook), with round 2 checked and not yet handed over; peak about 310k.
