# TOR-T21 The Farm's map rebuilt from the measured rules

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1) (the facts and the prepared round; the round, the
placement rules in code and a top-down sheet; the view and the ten rows with their rounds; the read of the diff and the
close).
**Depends on:** TOR-T17 (the rules), TOR-T20 (the sizes and what blocks). **Settles:** the Farm's ten levels laid
out by TOR-T17's rules, so they read as farms and a village, with the rules of play kept.
**Touches:** `src/sim/place.ts`, `src/sim/roads.ts`, their tests, the rows' patches in `src/sim/levels.ts`, the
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

Chat 1 wrote the corrected numbers into `map-rules.md` and checked the facts. No game code has changed and no question
has been asked: reading alone took the chat past its quiet zone.

**Read only:** `map-rules.md` from "The rules in game terms" to "The town's patch design"; `src/sim/place.ts` from
"Placement" (line 322); `tools/map_research/sketch.py` from `class Level` to `draw`; other files when you change them.

### 1. Ask this round first (grilling, `design-lenses`)

- **The crops in a big strip.** A field grows from about 12 by 6.5 m to a strip of 8 to 12 by up to 20 m, with the row's
  12 to 24 crops. (A) The crops stand as a dense block, as now, at the strip's road end; the rest is painted. (B) The
  strip is full of crops: about 60 a field at today's 1.48 m pitch, so more things to draw and faster growth. (C) The
  same crops spread thin: 2 to 4 times fewer under the beam. Recommended: A (pillar 1; small things stay within 9 m of
  the start, R1).
- **Where the saucer starts on landmark levels.** The first screen ends 20.9 m up. With road A 4 m wide, the barn's
  centre lands 20.5 m up if the saucer starts on the verge (M1 as written), 18.5 m if it starts over the road's middle;
  today 17.4. (A) Start over the road on every level; (B) on the verge. Recommended: A (pillar 2; R4; Schell ch. 21,
  landmarks). It changes M1 and R1, so `map-rules.md` gets a line.
- **The edge between plots.** M2 says a fence line or a hedge, but a fence is a thing to lift and level 3's goal.
  (A) View-only hedges of low bushes, real fences only where the row places them; (B) view-only fences too.
  Recommended: A (pillar 2: what looks liftable is). The Farm pack's own hedge is a 0.22 m garden row; the bush is
  `SM_Env_Grass_Bush_01` (78 triangles). The low plants fade out by step 5 (`thinning.ts`), so a hedge needs its own class.
- **How far the roadside things reach (R6).** Today one per 10 to 20 m of lane, none past 60 m from the start. (A) Along
  both verges from the start to the last holding, none beyond; (B) edge to edge. Recommended: A (pillar 1: no lone
  bucket by the woods).

The painted fields' and woods' look is not for this round: it is picked on a sheet.

### 2. Then build

- The change list's points 1, 2, 5, 6 and 7, with the rows regrouped so that all ten place, and the top-down sheet. The
  view (points 3 and 4) is chat 3's; until then painted fields can draw in the `field` channel, so `main` stays playable.
- **Plots need a `front`.** `turn.ts` (`facing`), `wear.ts` (`doors`), `groundPaint.ts` (`addFans`) and `dressing.ts`
  (signposts) find a plot's front by a lane's end inside it. With no stubs there is none, so `PatchRect` needs the side.
- **No change in `scene.ts` is needed, by reading:** it hands the whole `Layout` object to the ground, scenery and
  dressing functions, typed as `Pick<Layout, 'patches' | 'lanes'>`; a new optional field reaches them at run time. The
  ground has 8 mask channels, all in use.
- **Plot sizes at scale C**, margin included, width by depth (the sketch used smaller ones): yard 12.5 by 11.3, machine
  yard 16 to 19.6 by 11, house plot 19.1 by 13.9, greenhouse row 22 by 11 to 11.9, farmstead 32.2 to 36 by 23.
- **Level 8 is tight:** three house plots a side with M6's 3 m between them take 63.3 m of its 69 m half, so they start
  at most about 4.7 m from road A, or the world grows.
- **The fail cases:** freeze the old `layout()` of each hand-made row as a JSON fixture before replacing it.
- **Old plans for the sheet:** `node tools/map_research/layout_dump.ts <out.json>` at commit c76bc0d.
- `roads.test.ts`' ten-level test (every plot joined, lane things as before) tests the old lanes and goes with them.
- **The bots' times before the rebuild** are in the run log: compare with `node tools/noclock_probe.ts 20`. Longer flights
  over painted fields would show there; tell the user if they do.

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
