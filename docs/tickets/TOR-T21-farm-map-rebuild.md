# TOR-T21 The Farm's map rebuilt from the measured rules

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1); 5 (chat 2); 6 (chat 4) (the facts and the prepared round; the round, the
placement rules in code and a top-down sheet; the ten rows and the pick; the look in the game; the view and its phone
round; the read of the diff and the close).
**Depends on:** TOR-T17 (the rules), TOR-T20 (the sizes and what blocks). **Settles:** the Farm's ten levels laid
out by TOR-T17's rules, so they read as farms and a village, with the rules of play kept.
**Touches:** `src/sim/farmMap.ts`, `tools/synty_build.py` and `tools/synty_models.json` (the fence, TOR-T21-Q6), `src/sim/place.ts`, `src/sim/roads.ts`, their tests, the rows' patches in `src/sim/levels.ts`, the
view's files that read the layout (`src/view/groundPaint.ts`, `fields.ts`, `wear.ts`, `dressing.ts`, `scenery.ts`,
`spots.ts`, `thinning.ts`, `models.ts`), `src/sim/turn.ts` (moved from the view by TOR-T20), `tools/layout_print.ts`, `tools/row_search.ts`, `art/sheets/`,
`tools/map_research/`, `tools/stage_shots.mjs`, `tools/README.md`, `docs/research/map-rules.md`, `docs/design/rules.md` (section 5 only, TOR-Q46), `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It stays out of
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
| TOR-T21-Q7 | **The ten new maps stand as drawn** on `art/sheets/TOR-T21-maps-1to5.png` and `art/sheets/TOR-T21-maps-6to10.png`, the wide woods on levels 6, 8 and 10 included (2026-12-11, chat 4; the user to the coordinator: "maps are approved", read back so). Done when 2 is met. |
| TOR-T21-Q8 | **The hedge is our own bush (B), and a bush closes every place where hedges meet** (2026-12-11, chat 5; the user in the chat: "B size step 3 + fill in intersections", read back as B as in the sheet's size step 3 picture; sheet `art/sheets/TOR-T21-hedge.png`). A faceted bush of 20 triangles made in code. It changes Q3's model only. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: A, the pack's `SM_Env_Grass_Bush_01`, whose leaf cards draw as dark specks from the game's camera. |

## Handoff

The user approved the ten maps (TOR-T21-Q7), and the new map was looked at in the game: levels 1, 6 and 8 log no error,
roads and plots are painted, the lane things and poles stand on the verges, the signpost at the crossing. **Next: the view
(nothing of it is built), then its phone round.** Then, in the last chat: the read, the close.

**Read only:** this hand-over; `PatchRect` and `Layout` in `src/sim/place.ts`; M4, M5, M7 and "Changed in TOR-T21's round" in
`map-rules.md`; `fields.ts`, `dressing.ts`, `scenery.ts` and `thinning.ts` whole; from `groundPaint.ts` `furrowGlsl` and
`PATTERN_OF`; from `models.ts` `sceneryModels`; from `scene.ts` only `buildScenery` (to read, not to change). Chat 4 read every view
file, `scene.ts` and `main.ts` whole and was in its quiet zone before it built anything.

### What to build, in this order

1. **Corn** on each `fill` of kind `corn`: our own plant, 20 triangles, its shape in `lowcorn()` of `art/sheets/TOR-T21-corn.py` (rows
   1.48 m apart, plants 1 m). **Wheat** on kind `wheat`: `SM_Generic_Ground_Flat_Wheat_01` (555 triangles, 20.7 by 19.2 m), cut to the strip
   (`bisect_plane` in the same script). **Furrows** on `bare` and under the corn: `furrowMask` draws them from crops only. The look
   picked: D in `art/sheets/TOR-T21-fillers.png`.
2. **Hedges** in the 0.5 m between plots (Q3), from `SM_Env_Grass_Bush_01` (78 triangles, already in the bundle).
3. **Woods** on the ground no plot or road takes, the **windbreak** (`Layout.windbreak`), **ponds** in big corners, no open grass between
   the last plot and the woods: M4, M5 and M7, each with its test (a pass case, and a fail case).
4. **The road through the world's wall:** the roads run edge to edge and end at the wall today.

### How it can go in without `scene.ts` (read in the code, not tried)

- `buildScenery` hands the whole layout (`fill` and `windbreak` with it) to `planScenery`, `planGreen`, `planEdge` and `planFixed`, and
  turns every prop they return into meshes by model name. Its type is `patches` and `lanes` only: take `windbreak` as optional.
- A model made in code goes into the map that `sceneryModels` (`models.ts`) returns, its material through `materialFor`. The light the game
  draws, L1s, ignores vertex colours, so the corn's green and yellow are two parts.
- The thinning goes by model name, and the bush fades to nothing by step 5: give the hedge a name of its own in that map. Woods need
  a class of their own too: `THIN.tree` keeps 70% of the trees and draws 40% of those at step 5.
- What `planGreen` and `planEdge` return sways under the beam; what `planScenery` returns sways only if one of those two returned the same model.
- A prop has one scale for all axes, so wheat cut to its strip needs a geometry of its own. `scene.ts` disposes the meshes of the
  last level, not their geometry: free a cut one on the mesh's `dispose` event, or each level keeps one.
- The wheat mat is not in the bundle: a scenery row in `tools/synty_models.json` with `"game": true`, then `npm run kinds`.
- The ground plane ends at the world's edge, so a road past the wall needs a strip of its own.

### What to look at

- `node tools/stage_shots.mjs <folder> http://localhost:5180 l6:6:0:0:1` with `tor-dev` running: shots at any point and step, with
  triangles, calls and logged errors. Before the view, at 390 by 693: level 6 step 1 526k triangles and 54 calls, step 3 (x 20) 588k and 78, step 5
  676k and 135; level 10 step 1 474k and 55, step 5 606k and 130; level 8 step 1 283k and 42, step 5 449k and 119.
- **Corn may hide things:** on a field down the screen from the road the corn is nearer the camera than the crops, with 1.4 m open between
  (`AISLE` in `place.ts`). Look at step 1.
- Two fields side by side run together into one brown area: the paint's soft edge closes the 0.5 m between them. See whether the hedges settle it.
- White flat flowers gather in the gaps between plots, where the hedges go. Levels 1 and 3 have no ground cover.
- Then the phone round (`guided-session`): the frame rate on the heaviest level, and whether a player tries to lift the corn.

### Gotchas

- `npm run kinds` was run in the main checkout only: any other checkout's bundle has no fence posts (and no wheat) until it runs there.
- Stay out of `scene.ts`, `main.ts` and `src/ui/`.
- `tools/lanes_under.ts` measures roads under plots, which cannot happen any more: drop it at the close.
- One run of the high bot took 90.8 s on level 9 (its 90th percentile is 15.7): not looked into; `tools/stuck_probe.ts`.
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

### Chat 3 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high. No question asked: the pick goes to the next chat, this one was past its quiet
  zone when the sheets were ready.
- Built: `roads` and `holdings` in the row (any number of either; a row may also hold a hamlet with them), the ten rows
  from chat 2's draft. The draft had lost a yard on level 5 and two house plots on level 6: both are back, since level 6
  fell short of its budget without them (1,622 points, 1,656 asked).
- Q4 as built: the lane things reach as far as the last plot with things on each road, the row's own fields included,
  since level 1 has no holding. A cart stands on the road, being wider than the verge.
- Changed with it: the scarecrow stands inside its yard (it stood up to 1.5 m outside, in what is now the neighbour's
  plot); a fence row stays inside its plot (`turn.ts`); signposts and poles stand on the verge; the branches' fans and
  the lane router are gone, with their tests.
- Tests: the 204 in `src/` pass, `tsc` is clean. `tsc` failed on one line of `farmMap.test.ts` in commit 6ac5406, whose
  message says clean; the next commit fixes it. Each new check finds its broken case: a plot moved a metre, a thing put in
  the corn, a lane thing moved past the last plot, corn on every field, rows with a patch in no holding. The full check was
  not run.
- `node tools/noclock_probe.ts 20`: 600 of 600 runs won. Median seconds, low / mid / high: L1 7.7 / 6.1 / 5.5; L2 11.2 /
  10.9 / 6.4; L3 14.9 / 12.4 / 10.7; L4 22.2 / 14.1 / 11.1; L5 33.5 / 24.8 / 17.3; L6 39.3 / 28.6 / 24.9; L7 25.1 / 16.1 /
  12.9; L8 32.8 / 22.5 / 19.9; L9 29.5 / 18.4 / 14.0; L10 31.6 / 25.4 / 22.9. Of the 30 medians two are longer than chat
  1's, by 0.1 s (L1 low) and 0.4 s (L3 mid).
- Plots and fields cover 58 to 81% of the world, from the dumped layouts.
- The sheets: `art/sheets/TOR-T21-maps.py` on `layout_dump.ts`'s output, the old layouts from the code at c76bc0d.
- No helpers ran.

### Chat 4 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high. The user's approval of the maps logged (TOR-T21-Q7).
- The look in the game (the hand-over's step 2), on `tor-dev` at 390 by 693: levels 1, 6 and 8 at step 1, 6 at steps 3 and 5, 8 at step 5, and
  10 at steps 1 and 5; nothing logged as a warning or an error; the triangles and calls are in the hand-over.
- `tools/stage_shots.mjs` made for it. Its cases: levels 6 and 10 pass; a copy whose page logs an error, and a level 99, each exit 1.
- The view was not started: the chat stood at 263k (the hook's count) once the code and the sheets were read, past its
  quiet zone, where the coordinator's brief says to hand over and stop. Size 5 to 6 for that.
- No game code changed, so no tests ran. No helpers ran.
