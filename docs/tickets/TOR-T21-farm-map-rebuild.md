# TOR-T21 The Farm's map rebuilt from the measured rules

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1); 5 (chat 2); 6 (chat 4); 7 (chat 5); 8 (chat 6); 9 (chat 7); 11 (chat 8, TOR-T21-Q10); 12 (chat 10) (the facts and the prepared round; the round, the
placement rules in code and a top-down sheet; the ten rows and the pick; the look in the game; the view; the road
and the wall; the phone round; the woods, the edge and the shadows on a sheet; the pick built; phone round 2; the read of the diff and the close).
**Depends on:** TOR-T17 (the rules), TOR-T20 (the sizes and what blocks). **Settles:** the Farm's ten levels laid
out by TOR-T17's rules, so they read as farms and a village, with the rules of play kept.
**Touches:** `src/sim/farmMap.ts`, `tools/synty_build.py` and `tools/synty_models.json` (the fence, TOR-T21-Q6), `src/sim/place.ts`, `src/sim/roads.ts`, their tests, the rows' patches in `src/sim/levels.ts`, the
view's files that read the layout (`src/view/groundPaint.ts`, `ground.ts`, `fields.ts`, `fillers.ts`, `hedges.ts`, `woods.ts`, `wall.ts`, `wear.ts`, `dressing.ts`, `scenery.ts`,
`spots.ts`, `thinning.ts`, `seeThrough.ts` with its test, `models.ts`, and since chat 9 `crowns.ts` and `cast.ts`), `src/view/scene.ts` (one line: the saucer's place for `seeThrough.ts`, chat 7; the shadows, TOR-T21-Q10), `src/view/light.ts` (the shadows), `src/sim/turn.ts` (moved from the view by TOR-T20), `tools/layout_print.ts`, `tools/row_search.ts`, `art/sheets/`,
`tools/map_research/`, `tools/stage_shots.mjs`, `tools/README.md`, `docs/research/map-rules.md`, `docs/design/rules.md` (section 5 only, TOR-Q46), `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It stays out of
the rest of `src/view/scene.ts`; if a change there cannot be avoided, it never runs beside TOR-T14, TOR-T15 or TOR-T23.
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
6. The level has baked shadows, picked on a sheet (TOR-T21-Q10); past the wall the land is darker and the trees reach as far as the camera sees (Q11).

## User steps

Two question rounds, the maps' sheet and the shadows' sheet, two phone rounds.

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
| TOR-T21-Q9 | **The wall at the world's edge is our own, B: rounded stones made in code** (2026-12-11, chat 6; sheet `art/sheets/TOR-T21-wall.png`; the user first wrote "w_none looks good" of a working shot of today's wall, was told that it is A and what it costs, and picked B). 529 triangles a piece against 2,674; level 6's worst view 822k, not 954k. It changes TOR-T12-Q7's model, not its look: a low dark stone wall. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: A, the pack's wall; C, squared blocks (130 triangles). |
| TOR-T21-Q10 | **The level gets baked shadows, in this ticket; size 9 to 11** (2026-12-11, chat 8, the user after phone round 1: "we will need to add some prebaked shadow as the level reads flat at the moment"; "Q1 - A"). Each shadow has the thing's own shape and falls to one side, not the round blob that looked alike under a fence and a tractor (TOR-T12-Q92). The user picks on one sheet of three: what never moves (trees, hedges, wall); that and the buildings and vehicles; everything. It replaces TOR-T15-Q1's "shadow under the saucer alone"; the saucer keeps its disc (TOR-T15-Q4). Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: a ticket of its own; the backlog. |
| TOR-T21-Q11 | **The woods are sparser, past the wall and inside the map** (2026-12-11, chat 8, the user: "the woods behind town should be sparser, but extend more into background so there are no gaps behind woords"; "A + the ones inside the map too, so we can get an FPS boost"). Past the wall they reach as far as the camera sees. All of the land past the wall gets a darker tint ("so player knows where playable area ends"), the road with it (R4 read so, not corrected); how dark is picked on Q10's sheet. It loosens M4's and M7's dense woods (`map-rules.md`). Pillar 2; Schell #62 Transparency, ch. 15. Not taken: only past the wall. |
| TOR-T21-Q12 | **The woods: A, sparser** (2026-12-11, chat 10, the user: "Q1 - A"; sheet `art/sheets/TOR-T21-land-woods.jpg`), with our own clump of trees (`crowns.ts`, at most 150 triangles), which the round named as part of the pick. Level 6's worst view 812k to 684k triangles. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: B, sparser still (646k), which reads as a park. |
| TOR-T21-Q13 | **The land past the wall is drawn at 45% of the brightness inside: C** (2026-12-11, chat 10, the user: "Q2 - C"; sheet `art/sheets/TOR-T21-land-past.jpg`); ground, road, verge and trees alike. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: 75%; 60% (the recommendation, for the trees' shapes). |
| TOR-T21-Q14 | **Everything throws a shadow: C** (2026-12-11, chat 10, the user: "Q3 - C"; sheet `art/sheets/TOR-T21-land-shadows.jpg`): what never moves, the buildings and vehicles, and every thing the beam lifts. Told with it and taken so: the wheat catches none, a fence's is a solid slab. 26k triangles and 13 calls more. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: what never moves alone; that and the buildings and vehicles. |
| TOR-T21-Q15 | **The frame rate gets a ticket of its own before publishing, and this ticket closes without a fix** (2026-12-11, chat 11, the user after phone round 2: "all looks good, but sometimes it doesn't feel very smooth, so perhaps a separate ticket for performance before publication should be done"; read back to the user so). The bar holds in play on level 6 in both browsers (59.2 to 59.8 a try); the biggest saucer standing still misses it (`docs/sessions/TOR-T21-r2.md`, Results). Pillar 2 is not touched; no lens bites: a technical question. |

## Handoff

Phone round 2 is answered: every row passes, and the bar holds in play (`docs/sessions/TOR-T21-r2.md`, Results). **Left: the read of the diff and the
close (chat 12). No more rounds, unless the read changes what the user sees.**

**Read only:** this hand-over; the tickets README's rule 6 (the close); the code profile's "A fresh reader reads each change".

### 1. The read of the diff

- The diff: from the commit before 8337110 to HEAD, this ticket's files only (the Touches line); leave out `docs/sessions/events/` and `frames/`. The
  `checker` agent gets it as a file in the scratch folder, with this ticket. It is big: a part for `src/sim` and `tools`, a part for `src/view` if one reader
  cannot hold it.
- First drop `tools/lanes_under.ts` (a scratch tool), so the reader sees what stays.
- `&see=0` and `&cast=0` **stay** (`Look.see` and `Look.cast` in `light.ts`): the performance ticket measures with them.

### 2. The performance ticket (TOR-T21-Q15), written at the close

The user wants it done before publishing. The next free id is TOR-T32 (look again). It goes into the tickets index as a new row: tell the coordinator.
Where it stands in the order is the user's to say; the recommendation is after the last ticket that changes the view (TOR-T22, T03, T23, T14, T27) and
before TOR-T28, whose release check then measures its result. What it starts from:

- **Aim:** the bar (an average of 58 over 30 s, no second under 50) also with the biggest saucer standing still in the worst view, level 6 (-20, 30), step 5,
  and no stutter the user can point to.
- **Measured on the iPhone there:** trees whole (`&see=0`) 56.4; no shadows (`&cast=0`) 56.6; 44% fewer pixels (`&ratio=1.5`) 59.1. So the pixels
  cost the most. The look as it ships was never measured standing: the user flew from second 2.
- **First suspects:** the ground's shader (every pixel of the screen), the trees' `discard`, the moving shadows' blending; then the things' meshes, drawn whole
  on screen or not (`scene.ts`; the scenery is in chunks already). A pixel ratio between 1.5 and 2 is the cheap way out, at a less sharp picture: the user's pick
  on the phone.
- **At each start of a level** one frame of 73 to 104 ms.
- The stand needs a link that ignores touches. Skills: `frame-budget`, `browser-game-kit`, `guided-session`.

### 3. The close

Done when 1 to 6 (4: the bot wins and the bar in play, R1 and R10; 6: Q12 to Q14 built, R2 and R8 passed); the full rule 6: `usage.py table --write`, the Durations line,
the index's row, the file to `closed/` and the paths to it, TOR-T22 `ready`. `AGENTS.md`'s "Where things are" does not name `&see=`, `&cast=`: one line there.

### Not known

- What the trees' thinning and the shadows each cost on the phone (the plain stand is missing).
- Left as it is, told to the user: a thin wedge of shade in the corner between a house's two wings; the trees past the wall do not thin out under the biggest
  saucer's ring; the wheat catches no shadow; a fence's is a solid slab. The user named none of them.

### Gotchas

- Nothing runs: 4180 and 4444 are stopped. TOR-T26 may be merged into `main` by then (`src/ui/`, `main.ts`): leave its commits out of the diff.
- `scene.ts` must not be changed beside TOR-T14, TOR-T15 or TOR-T23. Stay out of `main.ts`, `src/ui/`, `src/audio/`.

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

### Chat 5 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high. The view built in three parts, each committed once checked.
- **Corn, wheat, furrows** (71b8b6e): the rows now run back from the road through the crops and on under the corn, as on the sheet the user
  picked (D), in place of TOR-T12-Q63's rows along the road. The wheat mat hid the saucer's shadow and growth ring, seen in a shot and
  fixed (`flatCover`). `npm run kinds` run for the wheat: PASS.
- **Hedges** (98dad1a): the pack's bush drew as dark specks, so a bush of our own was made and both put on `art/sheets/TOR-T21-hedge.png`;
  the user picked B and asked for the crossings to be closed (TOR-T21-Q8, done in e05332d).
- **Woods, windbreak, ponds** (e05332d): the old groves, rocks and lone bushes went with the open ground. The open-grass check passes on all
  ten levels and fails with the clumps alone. A first mix of single trees was heavier (level 6 at step 5: 885k against 870k).
- Checks: `tsc`; the view's 68 tests; shots of levels 1, 3, 5, 6, 8 and 10 with `tools/stage_shots.mjs`, nothing logged.
- Stopped in the quiet zone (262k by the hook) before the road through the wall and the round; size 6 to 7 for that. No helpers ran.

### Chat 6 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high. Two parts built, each committed once checked.
- **The road through the wall** (77abd96): the hand-over asked for a flat strip of its own; the ground's own paint carried past the edge
  does it with no seam and no new mesh. The wall opens 0.5 m beside each road, and the trees past the edge neither stand on the
  road nor hide it; a clump too wide for the road's side becomes a small one. At first the road ended in sight at 100 m, seen in a
  shot; it now goes 150 m.
- **The wall** (Q9): two own walls and today's on `art/sheets/TOR-T21-wall.png`; a first rounded one was too light and zigzagged,
  and was redone before the sheet.
- Checks: `tsc`; the view's 74 tests. Their fail cases: the backdrop planned with no roads puts wall and trees in the way on all ten
  levels; a road that ends 6 m inside leaves nothing at the edge; a piece with a metre taken out shows its hole. Shots of levels 1, 5,
  6, 8 and 10 with `tools/stage_shots.mjs`, nothing logged.
- Stopped in the quiet zone (261k by the hook) before the phone round; size 7 to 8 for that. No helpers ran.

### Chat 7 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high.
- **The pack's wall out of the bundle** (c617a9a): `farm_kinds.glb` 9,744,792 to 9,406,668 bytes; `bundle_check`, `tsc` and the view's
  and tools' 115 tests pass; the worst view's triangles as in chat 6.
- **The round prepared** (`docs/sessions/TOR-T21-r1.md`): the play check's 48 pass; the sway and a retry, unseen until now, were seen in a
  scripted walk with touch input (its scripts are scratch). The bot now wins level 6 in 30.2 s and level 10 in 24.0 s, so the frame
  rows fly level 6.
- **Round check 1** (`round-checker`, 196k tokens): 6 found, all true, 6 settled: three faults in the game, fixed here, and three lines of
  the checklist; its last lines say which. The one worth keeping: a wood hid the small saucer whole, which no shot before had shown.
- Not taken for the hidden saucer: lower trees (the woods would read as bushes, and cost more triangles for the same ground).
- Stopped in the quiet zone (275k by the hook) before the second check and the round; size 8 to 9 for that.

### Chat 8 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high. The build made again from f4077e4 (no source changed since 173443c), both servers up.
- **Round check 2** (`round-checker`, 318k tokens), on what chat 7's fixes touched: 6 found, all true; 2 settled in the checklist (the trees
  leave R6: thinned under the beam, their bending can hardly be seen), 4 small looks left open (the checklist's last lines).
- The round handed to the user.
- **Round 1's results** (the checklist): six rows pass, R3 fails on the look past the wall (the trees end, the ground is bare, nothing says
  where play ends), R1 and R3 miss the frame bar, R5 was not opened; the user asks for baked shadows. Put to the user as a question round.
- **The user's answers logged** (TOR-T21-Q10, Q11). Stopped in the quiet zone (265k by the hook) with nothing built: the sheet would be a new
  question. Size 9 to 11.

### Chat 9 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high.
- **The trees past the wall:** our own clump (`crowns.ts`) on a band as deep as the camera sees (`seenPast`: 137 m up the screen, about 54 to the
  sides, 75 down). **The woods inside** in two sparser densities. **The land past the wall** darker by a share, road, verge and trees with it.
- **The shadows** (`cast.ts`): what never moves is drawn once a level into a picture the ground reads; what is lifted throws its model's rough
  hull (at most 92 triangles), flattened in the vertex shader. Three's shadow map was not needed as a stand-in. First strength 0.42 could not be
  seen at phone size (measured: the ground at 0.79 of its brightness); 0.6 now.
- **Measured** (`tools/stage_shots.mjs`, 390 by 693, the dev server, nothing logged by any page), before and with `woods=1&past=0.6&cast=3`:
  level 6 (-20, 30) step 5 812k, 211 calls to 711k, 204; (0, 0) step 3 655k to 597k; level 10 (0, 0) step 5 759k, 181 to 637k, 186; level 1 (0, 0)
  step 3 113k to 114k.
- Tests: `cast.test.ts`, `crowns.test.ts`, the woods' rules on the sparser densities; fail cases in them: a hull turned inside out, round 1's band
  that ends at 34 m. The view's tests 86 of 86, `tsc` clean.
- **The sheet** `art/sheets/TOR-T21-land-*.jpg`; its first saving lost the barn's red (256 colours), the second matches the shot (0 pixels off
  by 25 or more; the first 200).
- Stopped in the quiet zone (260k by the hook) with the sheet ready: the pick is a new question, so it opens chat 10. Size stays 11.

### Chat 10 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high.
- **The pick round** (`design-lenses`, the grilling skill; three pictures): woods A, past the wall C (45%, against the recommended 60%), shadows C.
- **The picks are the look:** the sheet's switches and the options not taken are gone, with `FARM_TREES`, `TreeSet`, the pack's clumps and four of its
  single trees (bundle 9,406,668 to 9,121,868 bytes, 4.39 MB gzipped; `bundle_check` passes). New for round 2: `&see=0`; `&cast=0` stays.
- M7 needs no limit of its own: with the bushes counted no spot of the woods lies over 1.63 m from a plant (level 6), under the old limit of 2 m; to a
  tree alone up to 8.4 m (level 4). The test keeps its fail case (an eighth of the plants). `map-rules.md` M4 and M7 say so.
- **Checked:** the new default against the sheet's shots of the picks, at most 0.01% of the pixels off by more than 8 (fail case: the 60% shot, 18%); on
  the production build, level 2 after **Retry** and after **Next level** against a fresh load, 0.01% (fail case: level 1, 80%), 16 or 17 textures
  held each time; play check 48 of 48; the view's and the tools' tests 127 of 127; `tsc` clean. Level 6's worst view found, (-20, 30) step 5:
  710,520 triangles, 204 calls; level 10 (-40, 40) 648,664; levels 1, 3, 4, 8 and 10 looked at, nothing logged.
- The frame's drawing timed on the PC: not usable (the hand-over's "Not known").
- Stopped in the quiet zone (273k by the hook): the round is a new question, so it opens chat 11. Size 11 to 12.

### Chat 11 (2026-12-11, under the coordinator)

- Model and effort checked: Opus, high.
- **Phone round 2 prepared:** 11 rows, 9 links (`docs/sessions/TOR-T21-r2.md`). Two round checks (256,552 and 195,096 tokens): 6 and 2 found, all true;
  two fixed in the game, five in the list, one left open and told.
- **Fixed (5bccc97):** a building's shadow leaves out its yard's things (`castHull`; the new test fails on the old code); the still shadows' picture is sharp to 18 m past the
  wall, not 6 (`CAST_RIM`), about 14% coarser inside the farm by arithmetic, not seen in pairs of shots.
- **Checked on that build:** play check 48 of 48, the view's tests 87 of 87, `tsc` clean, 9 links ready (fail case: a port with no server).
- **The round:** every row passed. The bar holds in play in both browsers; standing still at the biggest size it does not, and the pixels are what costs
  (Results). The strokes in the frames files showed that R2's stand did not happen, so the look as it ships has no standing number.
- The user asked for a performance ticket before publishing (TOR-T21-Q15); its facts are in the hand-over.
- Stopped in the quiet zone (261k by the hook): the read and the close are chat 12.
