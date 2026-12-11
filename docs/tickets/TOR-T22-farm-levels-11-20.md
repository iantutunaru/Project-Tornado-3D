# TOR-T22 Levels 11 to 20: ten more rural levels

**Model:** Opus, high effort. **Size:** 2 chats [I]; 3 (chat 1 held only the facts and the prepared round) (the round, the ten rows and a sheet of them from above; the phone
round, the read of the diff and the close). The same work on rows 1 to 10 ran past its first size twice (TOR-T10,
TOR-T21), so the first chat writes the Size again once its round is answered.
**Depends on:** TOR-T21 (the placement code, the row's `roads` and holdings). **Settles:** the demo's 20 levels, all farm
and rural land (TOR-Q49).
**Touches:** rows 11 to 20 in `src/sim/levels.ts`, `src/sim/farmMap.ts`, `src/sim/place.ts` and `src/sim/mapRules.ts` with their tests,
`src/sim/kinds.ts`, `tools/synty_models.json` (only if the round adds a model), the layout's view files outside `src/view/scene.ts`, the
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

## Handoff

**Done (chat 1):** the facts above; the round below, prepared, not asked (the chat was past its quiet zone). No code changed.

**Next (chat 2):** set out the round, log the answers as `TOR-T22-Qn`, write the Size again; then the list of ten as a second
short round, the rows, and the sheet of them from above. To save context read only this ticket, `levels.ts`, `farmMap.ts` and
`place.ts`'s `validateRow` and `layout`; not TOR-T21's file or `synty_models.json`. The sheet: `art/sheets/TOR-T21-maps.py` on
`tools/map_research/layout_dump.ts`'s output.

**Round 1, ready to ask** (grilling format; `design-lenses`, pace branch):

1. **The land of levels 11 to 20.** Today's maps differ little from above: farms along one or two roads. A: new maps from today's patches
   only: a village (houses on both sides of one road, a farm road each side of it), a greenhouse estate, woods with few farms. B: A and an
   orchard, rows of fruit trees the beam cannot lift, as a fourth thing that grows on empty fields. Cost: A none past the Size,
   B about half a chat [I], its look on the sheet. ➡️ B: a new look in most levels, no new rule to learn. (Pillar 2; Sellers ch. 7,
   "Habituation and Utility"; Schell #69 Interest Curve, ch. 16.)
2. **One new thing to lift.** A: none. B: a new landmark, the pack's windmill (3.8 by 4.8 m, 11.5 m high, 1,075 triangles) or water tower
   (2.7 by 2.9 m, 8.4 m, 1,786), first met on the block's first peak. C: a harvester (5.0 by 8.4 m, 12,059 triangles, so costly in
   numbers). Cost of B or C: about 1 chat [I] (a kind, its size and walls, the models' bundle, its goal picture), and `src/ui/` was not
   checked for it. ➡️ B, the windmill: levels 6 and 10 have shown both landmarks, and a third gives the second half its own goal.
   (Pillar 4; Schell #70 Inherent Interest, ch. 16; `level-design.md` question 4: one new thing a level at most, alone, then combined.)
3. **A time of day per level.** A: noon everywhere, as now. B: a golden hour on some levels, in this ticket. C: the same in or after
   TOR-T23, which already works in `scene.ts`. Cost under half a chat [I] and a sheet at phone size. ➡️ C: it is the strongest change of
   look, but B would put two tickets in one file. Caution: the light must not hide what can be lifted (pillar 2). (Sellers ch. 7,
   "Habituation and Utility"; Schell #66 Channels and Dimensions, ch. 15.)
4. **The roles.** A: two blocks: 11 relief, 12 to 14 build-up, 15 peak, 16 relief, 17 to 19 build-up, 20 peak, the finale. B: one long
   climb to 20. ➡️ A: each peak is followed at once by a relief level, as TOR-T06-Q2 asks; `rules.md` then calls level 10 a peak, no
   longer the finale. (Pillar 3; Schell ch. 10, "Focus", tense and release.)
5. **Harder goals.** A: two kinds at most, as now, with bigger counts. B: three kinds on one or two levels. C: both landmarks on level 20.
   The order slip is one row of 50 px fitted for two goals (TOR-T24-Q4); whether a third fits at 390 px is not measured, and a change
   there is `src/ui/`. ➡️ A with C on level 20: a finale above level 10's, with two goals on the slip. (Pillar 3; Schell #69, ch. 16.)

**Round 2, after these answers:** the ten levels, one line each: land, goal, landmark, role.

**Tried in scratch rows** (each through `levelLayout` and the map's rules): a village of a 4, 5 or 6 house hamlet with farm roads at
42 to 46 m either side, half 72 to 80, passes, as does one with one side road; with roads at 34 m and half 64 it is refused ("no room
for a housePlot"). Barn and silo as one goal on level 10's row places, but misses the growth budget (1,555 points, 1,656
asked), so level 20 needs more farms than level 10.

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
