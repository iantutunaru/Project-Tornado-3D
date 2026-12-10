# TOR-T21 The Farm's map rebuilt from the measured rules

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1); 5 (chat 2) (the facts and the prepared round; the round, the
placement rules in code and a top-down sheet; the view and the ten rows with their rounds; the read of the diff and the
close).
**Depends on:** TOR-T17 (the rules), TOR-T20 (the sizes and what blocks). **Settles:** the Farm's ten levels laid
out by TOR-T17's rules, so they read as farms and a village, with the rules of play kept.
**Touches:** `src/sim/farmMap.ts`, `tools/synty_build.py` and `tools/synty_models.json` (the fence, TOR-T21-Q6), `src/sim/place.ts`, `src/sim/roads.ts`, their tests, the rows' patches in `src/sim/levels.ts`, the
view's files that read the layout (`src/view/groundPaint.ts`, `fields.ts`, `wear.ts`, `dressing.ts`, `scenery.ts`,
`spots.ts`, `thinning.ts`), `src/sim/turn.ts` (moved from the view by TOR-T20), `tools/layout_print.ts`, `tools/row_search.ts`, `art/sheets/`,
`tools/map_research/`, `docs/research/map-rules.md`, `docs/design/rules.md` (section 5 only, TOR-Q46), `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It stays out of
`src/view/scene.ts`; if a change there cannot be avoided, it never runs beside TOR-T14, TOR-T15 or TOR-T23.
**Skills:** `design-lenses`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Rebuild how the Farm's levels are laid out from `docs/research/map-rules.md` (TOR-T17, TOR-Q30), keeping what
play needs: goals in sight on the teaching levels, the landmark up the screen in the first screen, small things
near the start, the edge arrow (TOR-T06, TOR-T08, TOR-T10).

## Facts checked when this ticket was written (2026-12-10)

- `docs/research/map-rules.md` holds the corrected farm figures since chat 1 (TOR-Q38).
- A level is a table row of patches (`src/sim/levels.ts`, `PatchSpec`: `field`, `fencedField`, `yard`,
  `machineYard`, `housePlot`, `greenhouseRow`, `farmstead`) placed by `src/sim/place.ts` (676 lines) with lanes
  from `src/sim/roads.ts` (317 lines).
- A row whose lanes cannot hold its lane things fails in `levelLayout` (TOR-T12 chat 27).
- The rules to build are `docs/research/map-rules.md`, "The rules in game terms", as decided in TOR-T17-Q3 to Q8;
  its round watches whether a player tries to lift a painted field (TOR-T17-Q5).
- The clocks are refitted once, in TOR-T30: this ticket's rounds fly with `&noclock`, and its Done when asks only
  that the bots can win.
- From TOR-T20's close: the patch sizes and spacings in `docs/research/layout.md` (its `objRadius`, 'What the code
  allows' and 'The Farm's patch library') are from before scale C; the sizes are `kindRadius` in `src/sim/tuning.ts`
  and each template in `src/sim/place.ts` works its spots out from them (`apart`, `corner`; `templates.test.ts` finds
  overlaps). Buildings block: a gap narrower than the saucer's disc is closed, also between a wall and the world's edge.

## Done when

1. The placement rules from TOR-T17 are in code, each with a test on a hand-made row (a pass case, and a fail
   case on the old placement).
2. A sheet shows the ten levels from above, old beside new, and the user has picked (a look is decided on
   something seen).
3. Each level still meets its rules of play (the sight tests pass; the landmark levels show the landmark in the
   first screen).
4. The test bots win levels 1 to 10 with `&noclock`; the frame bar holds on the iPhone 13 on the heaviest level.
5. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round, the sheet's pick, one phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T21-Q1 | **A field's crops stand as a dense block at the strip's road end, and a filler the beam cannot lift covers the rest** (2026-12-11, chat 2; sheet `art/sheets/TOR-T21-round1.png`). The user took the block and asked for a cheap filler ("Corn perhaps?") in place of bare paint; read back as that, and not corrected. Pillar 1; Schell #63 Feedback, ch. 15. Not taken: the strip full of crops (about 4 times the crops, growth refitted); the same crops spread thin. |
| TOR-T21-Q2 | **The saucer starts over the middle of road A, on every level** (the user: "A"). The barn's centre stands 18.5 m up, not 20.5, in a first screen that ends 20.9 m up. It changes M1 and R1 in `map-rules.md`. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: the near verge. |
| TOR-T21-Q3 | **Plots are parted by a low hedge of bushes the beam cannot lift; every fence the player sees is a real one** (the user: "A if available"; it is: `SM_Env_Grass_Bush_01`, 78 triangles, already in the game). Pillar 2; Sellers ch. 4, "Internal State". Not taken: view-only fences. |
| TOR-T21-Q4 | **The roadside things stand along both verges from the start to the last holding on each side, none beyond** (the user: "A"); the counts stay the row's. Pillar 1; Schell #69 Interest Curve, ch. 16. Not taken: edge to edge. |
| TOR-T21-Q5 | **The filler: corn behind the pumpkins, and the fields with nothing to lift a mix of corn, wheat and bare furrows** (the user: "D"; sheet `art/sheets/TOR-T21-fillers.png`). The corn is our own 20-triangle plant made in code; the wheat is the Farm pack's flat wheat mat. Estimated, not measured: about 40,000 triangles on the biggest levels. The phone round watches the frame rate and whether a player tries to lift the corn. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: bare paint; wheat everywhere; corn everywhere (about 100,000 triangles); the pack's own corn (404 triangles a plant). |
| TOR-T21-Q6 | **The fence gets its posts now, in this ticket** (the user saw them missing; "A"): the pack's panel has rails only, its post is a model of its own (`SM_Prop_Fence_Painted_Pole_01`). Two posts a panel, inside the panel's footprint, so `kindRadius` and the spacing stay. Pillar 2; Sellers ch. 4, "Internal State". Not taken: the backlog. |

## Handoff

Chat 2 asked the round (TOR-T21-Q1 to Q6, above), gave the fence its posts and wrote the map's placement as a module of
its own. **The game still plays the old layouts:** `place.ts` does not use the module yet.

**Read only:** `src/sim/farmMap.ts`; `src/sim/place.ts` from "Placement"; the `field` and `fencedField` templates; the
list "Changed in TOR-T21's round" in `map-rules.md`; `art/sheets/TOR-T21-map-draft.png`; other files when you change them.

### What stands

- `src/sim/farmMap.ts`: `farmMap(spec, rng)` takes lots (a plot's type, footprint and role) and gives the roads, the
  plots with their fronts (`fx`, `fz`) and the windbreak's rectangles. A plot with `lot` -1 is a field with nothing to
  lift. Road A runs along z 0 under the start (Q2).
- `src/sim/farmMap.test.ts`: M1, M2, M3, M5, M6 and R2, each with its fail case; for the M rules it is the old placement,
  frozen in `src/sim/fixtures/farm-map-old.json`.
- `tools/map_research/farm_map_try.ts`: the ten levels' holdings as a draft (`DRAFT`), at the templates' real sizes. All
  ten place; the sheet above shows them. Level 6 places with 7 house plots of its own, today 9: check its budget.

### 1. Wire it (this ticket's next chat)

- **Rows** (`levels.ts`): a row names its `roads` and its holdings, from `DRAFT`, with the `with` ranges and counts it has
  now. Then `farm_map_try.ts` goes, and `tools/row_search.ts` (it scales `patches`) follows the new shape.
- **`place.ts`:** plans first, then lots from them (the plan's size plus the 1 m margin each side), `farmMap`, then the
  things as now. The ring scatter, `facing()` and `PATCH_GAP` go.
- **Field templates (Q1):** a strip is 8 to 12 m wide with its margin, the lots ask for 9.5. At a crop's 1.48 m pitch
  that is 6 crops a row, so 12 to 24 crops are 2 to 4 rows (`fields.ts` `cropRows` reads 2 to 4). The block stands at the
  road end; farmers and buckets stay by it; `toWorld` measures from the plan's depth, so set that to the strip's. Keep
  where the filler goes on the plot (Q5: corn behind the crops; corn, wheat or bare on the empty fields).
- **`PatchRect` gains the front.** These find it today by a lane's end inside the plot, and there is none now: `turn.ts`
  (`facing`), `wear.ts` (`doors`), `groundPaint.ts` (`addFans`, no longer needed), `dressing.ts` (signposts). Until
  chat 4 the empty fields can go into `patches` as `field`, so the ground paints them and plants keep off.
- **Lane things (Q4):** both verges, from the start to the last holding on each side; the cart is 1.94 m in radius, so it
  stands on the road.
- **Then** `routeLanes` and its tests go (`roads.ts` keeps `Lane`, `LaneClass`, `Rect`); `layoutErrors` (rule 7) and the
  sight tests on each level; `rules.md` section 5; `node tools/noclock_probe.ts 20` against the times in the run log, and
  tell the user if flights got much longer.
- **The sheet for Done when 2:** old beside new, with the things drawn. Old plans: `layout_dump.ts` at commit c76bc0d.

### 2. The view, its own chat after the pick

Corn (our own plant, 20 triangles; its shape is `lowcorn()` in `art/sheets/TOR-T21-corn.py`), the pack's wheat mat
(`SM_Generic_Ground_Flat_Wheat_01`, cut to the strip), hedges (Q3; the bush fades by step 5 in `thinning.ts`, so a hedge
needs its own class), woods, windbreak and ponds (M4, M5, M7, with their tests), the road through the world's wall. Then
the phone round: the frame rate on the heaviest level, and whether a player tries to lift the corn.

### Gotchas

- `npm run kinds` was run in the main checkout only. Any other checkout's bundle has no fence posts until it runs there.
- Stay out of `scene.ts`, `main.ts` and `src/ui/`. By reading, `scene.ts` passes the whole layout on, so new optional
  fields reach the view at run time.
- The read of the diff comes before the close, from the commit before 8337110.

**Model:** Opus, high effort.

`Read docs/tickets/TOR-T21-farm-map-rebuild.md and do it.`

## Run log

### Chat 1 (2026-12-11, under the coordinator)

- Model and effort checked against the header: Opus, high.
- `map-rules.md`: the numbers of the tickets index's note "The farms' OSM numbers" written in by a script that stops
  unless each old passage occurs exactly once; afterwards none of ten old figures is left in the file. They were copied
  from the note, not measured again. The towns' quartiles, the 120 "clusters" wording and the sketch's level 6 gaps too.
- Facts measured on today's code: plot sizes over 199 seeds a type (`planOf`); the first screen (`sightBox(9)`: 20.9 m
  up, 14.6 down); the landmark at 17.4 m up on level 6 and 17.5 on level 10. The barn's distances in the round are sums
  from the template (the barn 15 m behind the farmstead's front, 1 m margin, 0.5 m setback), not a built layout.
- The bots before the rebuild (`tools/noclock_probe.ts 20`, 20 seeds, no clock, expected upgrades): 600 of 600 runs won.
  Median seconds to win, low / mid / high: L1 7.6 / 6.6 / 5.7; L2 14.9 / 12.9 / 10.2; L3 15.4 / 12.0 / 11.1; L4 24.0 /
  16.1 / 13.4; L5 41.4 / 28.5 / 24.2; L6 40.7 / 30.5 / 28.7; L7 28.1 / 21.9 / 17.5; L8 39.2 / 24.8 / 20.6; L9 35.6 /
  21.5 / 18.5; L10 38.7 / 27.0 / 23.9.
- No helpers ran, no code changed, so no tests ran. Context 271k when the chat stopped to write this (the hook's count).

### Chat 2 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high. The round asked on two sheets; the second after the user asked for a filler.
- Costs read with `tools/tri_count.py`: the pack's corn 404 triangles (`_01_M`), the flat wheat mat 555 for 20.7 by 19.2 m,
  the bush 78, the fence panel 104, its post 60. The level totals in TOR-T21-Q5 are estimates from the sketch's fields.
- The fence: `npm run kinds`, `bundle_check` PASS, only the fence changed (104 to 224 triangles, 1.00 to 1.54 m high). The
  fail case: a post 1.6 m out stops the build, 17.5% over the footprint. Not looked at in the game.
- `farmMap.test.ts`: 9 of 9 pass; each M check finds nothing on the new map and something on the frozen old one; the
  overlap check finds a plot moved 1 m; R2's finds a house placed with no ring. `tsc` clean. The full check was not run.
- The draft of the ten levels: plots and fields cover 58 to 81% of the world by `farm_map_try.ts`.
- No helpers ran. Context 326k at the hand-over (the hook's count).
