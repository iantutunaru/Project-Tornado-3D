# TOR-T20 Scale, sheds and bumping

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1: the round and the sheet filled it; the pick, the sizes in the game, then bumping and the read each take a chat); 5 (TOR-T20-Q11: the templates re-spaced) (the scale and the shed with their sheet; bumping with the bot and
its round; the read of the diff and the close).
**Depends on:** TOR-T16, TOR-T19 (the same sim files). **Settles:** the things' sizes against each other and the
saucer; a proper shed in the outhouse's place; buildings that block the saucer until it can lift them (TOR-Q26),
with the test bot steering round them.
**Touches:** `src/sim/` (not `place.ts`'s patches), `src/bot/`, `tools/synty_models.json`, `tools/synty_build.py`,
`src/view/models.ts`, `src/view/cues.ts`, `src/view/cueMeshes.ts`, `art/sheets/`, `docs/design/rules.md`,
`docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares `tools/` and the models bundle with
TOR-T14 and TOR-T22, so it never runs beside one of them.
**Skills:** `sim-patterns`, `bot-ai`, `unit-movement`, `design-lenses`, `guided-session`,
`mattpocock-skills:grilling`.

## Goal

The user (the planning chat, 2026-12-10): "replace current outhouses with proper shed + props inside them, as
outhouses as big as houses is not realistic", and: "rescale everything + if your UFO is not big enough and you try
to pass through a silo which is taller than you, then you bump into it, so it's more realistic".

1. **Scale.** A table of every kind's size in the game beside its real size, and the saucer's at each step; the
   user picks how far the game moves toward real proportions, on a sheet at game size.
2. **The shed.** A shed model in the outhouse's place, with props, on the same sheet. Whether the props are
   dressing or things the beam takes (the backlog's "barrels and hay bales as liftable kinds", TOR-T12-Q34) is a
   question of the round.
3. **Bumping.** A building the saucer cannot lift yet stops it and the saucer slides along it; small things never
   block; a blocking thing looks solid before the saucer touches it. Which kinds block, and from which step the
   saucer passes over them, is the round's question. The test bot steers round what blocks.

## Facts checked when this ticket was written (2026-12-10)

- The shed is Synty's `SM_Bld_Outhouse_01` (`tools/synty_models.json:67`); its candidates list already names
  `SM_Bld_Garage_01`, `SM_Bld_Shelter_01` and `SM_Prop_Chicken_Coop_01` (`:71`).
- Footprint radius by size class: 0.35, 0.8, 1.6, 3.0, 5.0 m; the beam's radius by step: 1.0, 1.8, 3.2, 5.5, 8.0 m
  (`src/sim/tuning.ts`). How a model is scaled to its footprint is not read yet: find it in `tools/synty_build.py`
  and `src/view/models.ts` first.
- Player 1 said the silo on the last level was taller than the saucer (TOR-T04-Q32).
- Nothing blocks the saucer today; the vision lists hazards as out of scope. A blocked way is an obstacle, not a
  hazard: it must never shrink or push the saucer.
- TOR-T16's research (`docs/research/genre-feel.md`, question 3 and the change list for TOR-T20): Hole.io's hole
  is never stopped (too-big things only wobble and block other things); blocking is Katamari's way (bigger things
  are hurdles). No hole game marks a too-big thing before contact.

## Done when

1. The scale table and the sheet are seen and picked; the kinds stand at the picked sizes in the game.
2. The shed's pick stands in the game; `npm run kinds` builds it and `tools/bundle_check.ts` passes.
3. Bumping has tests: a pass case (a step 1 saucer is stopped by a house and slides along it; a crop does not
   stop it) and a fail case (the same test fails on the sim before this ticket).
4. The test bot wins levels 1 to 10 with `&noclock` and is never stuck against a building for more than a second
   in 200 seeds a level.
5. The user has flown it on the PC and the iPhone 13; the frame bar holds. `npm test`, `tsc`, the play check and
   the read of the diff are done.

## User steps

A question round, the sheet's pick, one PC and phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T20-Q1 | **The sheet compares four scales** (the user: "agreed"): A today (one size a class); B each kind its own size, halfway between today's and its real proportion inside its class, the ladder kept (nothing bigger than the smallest thing of the class above); C the same at full real proportion inside each class; D real proportions everywhere (houses and barns at real size, the beam, saucer, camera and speed at the steps that need it grown, other house or barn models where the ladder needs them, every level laid out anew). The saucer is drawn at each step beside the things. The chat leaned to C. Measured first: any size above today's breaks today's layouts (the largest class sizes under C: levels 2, 4 and 9 cannot place their goals; D: levels 2, 3, 4, 6, 8, 9). Pillar 2; Schell ch. 12, "Objects"; Rogers lvl 11, "Form follows function". |
| TOR-T20-Q2 | **Who fixes the layouts the new sizes break is decided after the sheet's pick** (the user: "layout is fixed after sizes are picked, decided after choice"). **Then: this ticket fixes them** (the user: "A", chat 2): measured at scale C, every goal still places, but levels 5, 6, 9 and 10 fall under placement rule 7 (5: 414 points below step 4 against 504; 9: 446 against 504; 6 and 10: about 1,500 besides the landmark against 1,656); their rows in `levels.ts` are searched (`tools/row_search.ts`: density, goal counts, seeds) to meet rule 7, the patch templates unchanged; the bite batch's bands are judged once, after bumping. Pillar 3; Rogers lvl 11; Schell ch. 12. Not taken: a new ticket (the tests red until then), easing rule 7. |
| TOR-T20-Q3 | **The shed's candidates go on the sheet with props inside; Shelter_01 recommended**, open side to the camera, beside Chicken_Coop_01, Garage_01 and the outhouse (the user: "agreed"). Pillar 2; Rogers lvl 11. |
| TOR-T20-Q4 | **The shed's props are dressing**, lifted with it as the barn's hay; liftable barrels and bales stay in the backlog (the user: "decoration"). Pillar 2; Fullerton ch. 5, "Deconstructing Set". |
| TOR-T20-Q5 | **Buildings block: shed, house, greenhouse, barn, silo**; machines, people and props never (the user: "A"). Pillar 2; Schell ch. 12, "Objects"; Fullerton ch. 3, "Rules". Not taken: machines too; only houses and up. |
| TOR-T20-Q6 | **A building blocks until the saucer can lift it** (its class above the step); the lift tint marks what can be taken, so an untinted building is a wall (the user: "A"). Pillar 2; Sellers ch. 4, "Internal State". Not taken: by roof height against the saucer's (heights hard to judge from the camera); one step before the lift. |
| TOR-T20-Q7 | **The saucer stops at the walls**: each building a box turned as it stands, the saucer's disc against it, sliding along (the user: "B"); the sim learns each building's turn, today the view's alone (`src/view/turn.ts`). Pillar 2; Schell #62 Transparency, ch. 15. Not taken: the footprint circle (stops up to a metre short of a long wall). |
| TOR-T20-Q8 | **The cue before contact is flown in the bumping round: nothing added (no warm tint, the wobble on contact) against a soft dark ring on the ground round each building that blocks now**; the user picks there (the user: "agreed"). Pillar 2; Sellers ch. 8, "Providing Feedback", against Schell #63 Feedback, ch. 15. |
| TOR-T20-Q9 | **Scale C: each kind at its full real proportion inside its class, the ladder kept** (the user, on the sheet's PNGs `art/sheets/TOR-T20-*.png`: "C"). Shed 2.1 m, house 4.6 m, farmer 1.8 m; the tractor 1.3 m beside the farmer, said at the pick. The radii by kind are `src/sim/tuning.ts` `kindRadius`. Pillar 2; Rogers lvl 11, "Form follows function"; Schell ch. 12, "Objects". Not taken: B (the house barely taller than today's), D (the ladder broken, every level laid out anew), A. |
| TOR-T20-Q10 | **The shed is the Shelter with its props** (the user: "A"), the only candidate whose props show from the game camera. Pillar 2; Rogers lvl 11. Not taken: the chicken coop, the garage (its roof hides its props), the outhouse. |
| TOR-T20-Q11 | **This ticket re-spaces the patch templates for scale C** (the user: "A", chat 2): the templates' fixed spots were spaced for one size a class, so at C things overlap and `place.ts` drops them (sheds on level 6 22 to 10, level 10 18 to 8; fences on level 6 46 to 30, every other fence of a line; every house plot's shed; the farmstead's house hides level 6's barn wall, TOR-T10-Q13). Each template keeps its shape, its spacing worked out from the kinds' radii; the rows of TOR-T20-Q2 are checked again after. Size 4 to 5 chats. Pillar 2; Rogers lvl 11; Schell ch. 12. Not taken: leaving it to TOR-T21 (holes in fence lines until then), TOR-T21 first. |

## Handoff

Chat 2 (2026-12-10) showed the sheet, logged the picks (TOR-T20-Q9 scale C, Q10 the Shelter, Q2 and Q11: this ticket
fixes the layouts and re-spaces the templates) and put scale C into the sim (commit `00a8fcd`). It stopped at the
quiet zone with the templates not yet re-spaced. The run log's chat 2 has the measurements.

**Where it stands:** each kind has its own footprint radius (`src/sim/tuning.ts` `kindRadius`, read by `radiusOf`);
the sim, `place.ts`, the view (`scene.ts`), `tools/bundle_check.ts` and `tools/synty_build.py` read it; `objRadius`
is gone. The pull keeps TOR-T19-Q10's longest rise as a ceiling (`Pull.share`, 5/8: a kind of its class's mean size
rises as before; the fence at step 2, the house at step 4 and the barn reach 0.5 s). Levels 5, 6, 9 and 10 have more
patches for rule 7 (`levels.ts`, commented). The game's bundle is not rebuilt yet: it still draws the outhouse at the
class sizes, so the game shows models off their sim sizes until `npm run kinds`.

**Left, in order:**
1. **Re-space the templates (TOR-T20-Q11)** in `src/sim/place.ts`: each template gets `s` (the kinds' radii; six
   take it as `_s` for now), every fixed spot worked out from it so `src/sim/templates.test.ts` passes, then remove
   its `todo`. Its first fails on today's templates: crops at `MIN_CROP` 1.15 m (needs 0.78 + 0.4 + 0.6 jitter),
   fences at 2.1 m in every line (needs 3.02), the yard's corner fences, the machine yard's sheds 4 m apart, the house
   plot's shed 5.2 m from the house (needs 6.27), the farmstead's left shed against the house. Each template keeps
   its shape; a fence line keeps its look with fewer panels (gap to panel about 0.3 before and after). Decide crops'
   spacing by the same rule (the test is strict at the worst jitter, which today's spacing never met even at the class
   sizes). Then count each kind per level (a scratch probe on `layout`) against the planned items, and rule 7 again
   (the rows of TOR-T20-Q2 may need their patch counts back down).
2. **The shed pick (TOR-T20-Q10)** in `tools/synty_models.json`: `SM_Bld_Shelter_01` with the Shelter's props from
   `art/sheets/TOR-T20-sheet-models.json`; `npm run kinds`, `npx tsx tools/bundle_check.ts` (or as its README line
   says); a look at the game on the dev server. `read_sim_sizes` now parses `kindRadius` (shown to read all 13 kinds;
   not yet run through a full build).
3. **Bumping** (TOR-T20-Q5 to Q8), the bot steering round, the PC and phone round: step 5 of chat 1's list, unchanged.
4. The read of the diff from `fb71424` (the code profile), the close.

**Gotchas:**
- The pull and bot tests now use the scarecrow (0.81 m) as "a class 2 thing of its class's size"; the crate is 0.54 m
  and rises in 0.12 s at step 2.
- TOR-T21 (the farm map rebuild) owns `place.ts`'s templates and the rows' patches; Q11 brings the re-spacing here,
  so tell TOR-T21's next chat what changed (a note in the tickets index at the close).
- `src/view/scene.ts` was changed (six `objRadius` reads to `sim.radius(i)`), outside the ticket's Touches line.
- The template test's fail case scales every radius by 1.25 against plans drawn at the real sizes.

**Start line:** **Model:** Opus, high effort.
`Read docs/tickets/TOR-T20-scale-sheds-bumping.md and do it.`

## Run log

### Chat 1 (2026-12-10, under the coordinator)

- Model and effort checked against the header: Opus, high.
- Facts checked against today's code (after TOR-T19): footprints and beams as the ticket says; the build fits each kind
  to its class's radius in `finish()` (`tools/synty_build.py`), scale = class radius over the model's real radius (half
  its diagonal from above). Real against game sizes from `art/synty-converted/farm_kinds.json`: the table in the round
  (house at 0.35 of real, barn and silo 0.82, classes 1 to 3 near real). The saucer: disc radius half the beam (0.5 to
  4.0 m), flying at 3.2, 4.2, 6, 9, 13 m (`src/view/scene.ts`).
- Layout probe (scratch, `place()` with class radii raised): at the largest size each class takes under C (0.42, 1.17,
  2.45, 4.05, 5.03) levels 2, 4 and 9 cannot place their goals and 5, 6, 8, 10 fall under their point budgets; at real
  sizes (0.42, 1.25, 3.25, 6.3, 7.7) levels 2, 3, 4, 6, 8, 9 fail. An upper bound: per-kind sizes shrink some kinds.
- Question round: TOR-T20-Q1 to Q8; Q2 waits on the pick (read back to the user in one line).
- The Shelter (Blender bounds 4.94 x 3.6 m, 3.61 m tall) is closed at the back only; its roof slopes to the back.
- `npx tsc --noEmit` clean with the sheet's TypeScript. No helpers ran. Peak context about 270k (the quiet zone,
  260k, reached at the sheet's last fix); the pick moves to chat 2.

### Chat 2 (2026-12-10, under the coordinator)

- The `shed` panel looked at up close: the Shelter's props show under the front of its roof. The six panels shot to
  `art/sheets/TOR-T20-*.png` (`shot.mjs`, 390 x 844 at 3x) and shown; the user picked C and the Shelter (Q9, Q10).
- C's radii computed from the sheet bundle's realRadius by the sheet's `inClass` rule (t = 1): farmer 0.42, crop
  0.39, bucket 0.26, fence 1.16 (capped at the tractor's 1.163), crate 0.54, scarecrow 0.81, tractor 1.16, cart 1.94,
  shed 1.82, house 4.05, greenhouse 2.22, barn 5.03, silo 4.97.
- Layouts at C (scratch probe, `layout` and `levelLayout` on levels 1 to 10): every goal still places (chat 1's probe
  had given each class its largest size); rule 7 failed on 5 (414 points below step 4 against 504), 9 (446 against
  504), 6 and 10 (1,495 and 1,513 besides the landmark against 1,656). Things per level 6 to 11% fewer. Q2 answered A.
- Rows searched (scratch: one or two patches +1, other seeds): level 5 machine yards 2 to 4 (554 points), level 6
  house plots 9 to 10 and machine yards 4 to 6 (1,734), level 9 machine yards 2 to 3 (560), level 10 greenhouse rows 1
  to 2 and machine yards 4 to 5 (1,766). The level rule test passes.
- Then the wall test (TOR-T10-Q13) failed on level 6 (the house hides the barn's wall by 0.26 m), and per-kind counts
  at A against C showed the templates dropping things: sheds level 5 8 to 3, level 6 22 to 10, level 10 18 to 8; fences
  level 3 19 to 11, level 6 46 to 30. Put to the user as Q11, answered A.
- The farmstead's house moved off the barn by the sizes (7.56 m at C); the wall test passes.
- A house's share of its beam at step 4 (4.05 on 5.5) passed the barn's at step 5, so a house would have risen 0.69 s;
  the rise is capped at TOR-T19-Q10's 0.5 s with the old yardstick (`Pull.share`), so a kind of its class's mean size
  rises as picked. Not put as a question; a thing to watch in the round.
- Checks: 12 tests failed at C before the fixes, 0 after (152 pass, 1 todo); tsc clean. `templates.test.ts`' main
  test fails on today's templates (crops, fences, sheds; it is a todo until chat 3) and its fail case passes.
- Peak about 290k; stopped in the quiet zone.
