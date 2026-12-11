# TOR-T21 The Farm's map rebuilt from the measured rules

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1); 5 (chat 2); 6 (chat 4); 7 (chat 5); 8 (chat 6); 9 (chat 7) (the facts and the prepared round; the round, the
placement rules in code and a top-down sheet; the ten rows and the pick; the look in the game; the view; the road
and the wall; the phone round; the read of the diff and the close).
**Depends on:** TOR-T17 (the rules), TOR-T20 (the sizes and what blocks). **Settles:** the Farm's ten levels laid
out by TOR-T17's rules, so they read as farms and a village, with the rules of play kept.
**Touches:** `src/sim/farmMap.ts`, `tools/synty_build.py` and `tools/synty_models.json` (the fence, TOR-T21-Q6), `src/sim/place.ts`, `src/sim/roads.ts`, their tests, the rows' patches in `src/sim/levels.ts`, the
view's files that read the layout (`src/view/groundPaint.ts`, `ground.ts`, `fields.ts`, `fillers.ts`, `hedges.ts`, `woods.ts`, `wall.ts`, `wear.ts`, `dressing.ts`, `scenery.ts`,
`spots.ts`, `thinning.ts`, `seeThrough.ts` with its test, `models.ts`), `src/view/scene.ts` (one line: the saucer's place for `seeThrough.ts`, chat 7), `src/sim/turn.ts` (moved from the view by TOR-T20), `tools/layout_print.ts`, `tools/row_search.ts`, `art/sheets/`,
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
| TOR-T21-Q9 | **The wall at the world's edge is our own, B: rounded stones made in code** (2026-12-11, chat 6; sheet `art/sheets/TOR-T21-wall.png`; the user first wrote "w_none looks good" of a working shot of today's wall, was told that it is A and what it costs, and picked B). 529 triangles a piece against 2,674; level 6's worst view 822k, not 954k. It changes TOR-T12-Q7's model, not its look: a low dark stone wall. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: A, the pack's wall; C, squared blocks (130 triangles). |

## Handoff

The view is built, the pack's wall is out of the bundle (c617a9a), and the first round check's faults are fixed (`src/view/seeThrough.ts`,
`offFarm` in `scenery.ts`, the grass to the wall in `groundPaint.ts`). **Next: the phone round's answers**, to
`docs/sessions/TOR-T21-r1.md`. Then the read of the diff and the close.

**Read only:** this hand-over; the checklist; `docs/sessions.md`; the `guided-session` skill. A view file only when a fault is found.

### What to do, in this order

1. **Round 1 came back** (chat 8; `docs/sessions/TOR-T21-r1.md`, "Results"): the look past the wall failed, the frame rate misses the bar at
   the biggest size (54 to 57), the map reads flat without shadows, R5 was never opened. The question round on it is with the user.
2. **Its results.** The files land in `docs/sessions/events/` and `frames/` as `..._tor-t21-r1-<letter>_...`; the kit's `fps_read.py` on
   rows a and h (the bot on level 6, Safari and Chrome) and c (the biggest saucer, 35 s standing at the worst view, then flown by hand);
   bar: 58 average over 30 s, no second under 50, the first try of a load left out. `tools/jitter_read.ts` for long frames and touches.
3. If the frame bar fails, try in this order: the trees' `discard` (`seeThrough.ts`; it stops the phone from skipping hidden pixels: limit it
   to the trees near the saucer); the woods' single trees (92k triangles on level 6, `PASSES` in `woods.ts`); the backdrop
   past the wall (222k in chat 5).
4. The read of the diff (from the commit before 8337110), its fixes, then the close.

**Servers for the round:** `npx vite build`, `tor-preview` (4180), and by hand `npx vite preview --mode https --host --port 4444
--strictPort` (`tor-preview-https` in `.claude/launch.json` says 4443, TOR-T26's port). Before a new build look at `git log`: the
coordinator may have merged TOR-T26 (sound) into `main`, and a round under way keeps its build.

### Triangles now, at 390 by 693 (chat 5's in brackets; only the worst view measured again after chat 7's fixes)

| View | Triangles | Calls |
|---|---|---|
| level 6, start, step 1 | 543k (543k) | 62 |
| level 6, start, step 3 | 658k (690k) | 103 |
| level 6, start, step 5 | 776k (870k) | 192 |
| level 6 at (-20, 30), step 5, the worst found | 812k (977k) | 211 |
| level 10, start, step 5 | 762k (841k) | 181 |
| level 5 / level 8, start, step 5 | 476k / 601k (621k / 687k) | 173 / 184 |

### Not checked

- Looks the second round check left open, all small: past the wall on level 10's north road, and on level 7's west road, a clump of trees
  covers a part of the road's side (`planWoods` keeps trees off a road, not from in front of it); a crown just behind the saucer is cut
  open too (`seeThrough.ts`). A tree under the beam is thinned, so its sway (TOR-T12-Q40) can hardly be seen.
- The frame rate, on the phone (the round reads it). The ground's shader also covers 150 m past the edge (`ROAD_PAST`): its cost at the
  edge of a map is in row c's flight. `planGreen` takes 60 ms on this PC on levels 6 and 10: look at the load (`playable`).
- The full check (`npm test`) was not run in chats 6 and 7; `tsc`, the view's and the tools' tests were.

### Gotchas

- How the road goes on: the ground's plane is grown in its own vertex shader (`groundPaint.ts`, `gGrow`), and the roads' masks are
  clamped, so the edge's pixels go on outward (`PAST`, `pastGlsl`). No strip of its own, and nothing in `scene.ts`.
- `npm run kinds` was run in the main checkout (last in chat 7): any other checkout's bundle has no wheat and no fence posts, and still the pack's wall, until it runs there. A
  missing model is skipped without a word.
- What is flat on the ground keeps no depth (`flatCover`), or it hides the saucer's shadow and growth ring.
- Stay out of `main.ts`, `src/ui/` and `src/audio/`, and out of `scene.ts` where it can be avoided (chat 7 put one line there: the
  saucer's place for the trees' shader).
- At the close: drop `tools/lanes_under.ts` (it measures roads under plots, which cannot happen any more). One run of the high bot
  took 90.8 s on level 9 (90th percentile 15.7): not looked into; `tools/stuck_probe.ts`.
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
