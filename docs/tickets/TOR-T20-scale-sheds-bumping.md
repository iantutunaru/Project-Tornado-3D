# TOR-T20 Scale, sheds and bumping

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1: the round and the sheet filled it; the pick, the sizes in the game, then bumping and the read each take a chat) (the scale and the shed with their sheet; bumping with the bot and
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
| TOR-T20-Q2 | **Who fixes the layouts the new sizes break is decided after the sheet's pick** (the user: "layout is fixed after sizes are picked, decided after choice"). |
| TOR-T20-Q3 | **The shed's candidates go on the sheet with props inside; Shelter_01 recommended**, open side to the camera, beside Chicken_Coop_01, Garage_01 and the outhouse (the user: "agreed"). Pillar 2; Rogers lvl 11. |
| TOR-T20-Q4 | **The shed's props are dressing**, lifted with it as the barn's hay; liftable barrels and bales stay in the backlog (the user: "decoration"). Pillar 2; Fullerton ch. 5, "Deconstructing Set". |
| TOR-T20-Q5 | **Buildings block: shed, house, greenhouse, barn, silo**; machines, people and props never (the user: "A"). Pillar 2; Schell ch. 12, "Objects"; Fullerton ch. 3, "Rules". Not taken: machines too; only houses and up. |
| TOR-T20-Q6 | **A building blocks until the saucer can lift it** (its class above the step); the lift tint marks what can be taken, so an untinted building is a wall (the user: "A"). Pillar 2; Sellers ch. 4, "Internal State". Not taken: by roof height against the saucer's (heights hard to judge from the camera); one step before the lift. |
| TOR-T20-Q7 | **The saucer stops at the walls**: each building a box turned as it stands, the saucer's disc against it, sliding along (the user: "B"); the sim learns each building's turn, today the view's alone (`src/view/turn.ts`). Pillar 2; Schell #62 Transparency, ch. 15. Not taken: the footprint circle (stops up to a metre short of a long wall). |
| TOR-T20-Q8 | **The cue before contact is flown in the bumping round: nothing added (no warm tint, the wobble on contact) against a soft dark ring on the ground round each building that blocks now**; the user picks there (the user: "agreed"). Pillar 2; Sellers ch. 8, "Providing Feedback", against Schell #63 Feedback, ch. 15. |

## Handoff

Chat 1 (2026-12-10) ran the question round (TOR-T20-Q1 to Q8, above) and built the sheet; it stopped at the quiet zone
before the pick. Nothing of the game changed yet.

**The sheet:** `art/sheets/TOR-T20-sheet.html?panel=court4-ab | court4-cd | court2-ab | court2-cd | line | shed` on the dev
server (`npm run dev`, port 5180, viewport 390 x 844). Its models come from `art/sheets/TOR-T20-sheet-models.json`, built
as a game set (the graded atlas, the baked shade) into the git-ignored `art/synty-converted/TOR-T20-sheet.glb`:
`python tools/synty_build.py --set game --config art/sheets/TOR-T20-sheet-models.json --out art/synty-converted/TOR-T20-sheet.glb`
(about 4 s). The court panels draw one small farmstead per option, each the phone's full width with the game camera
at that option's step 2 or step 4 view radius, so things are at game size; `line` puts the kinds side by side; `shed`
shows the four candidates with props at scale C. Option A is the game as it is (the outhouse); B, C and D draw the
Shelter. The sizes are computed on the page (`inClass`, `options()` in `TOR-T20-sheet.ts`).

**Left, in order:**
1. Look at the `shed` panel up close: the Shelter's props were moved to the front half after the last look (the roof
   hides the back half from the game camera's 58 degrees; only the floor within about 2.25 m of the open front shows)
   and have not been seen since the rebuild. Then shoot the six panels to `art/sheets/TOR-T20-<panel>.png`
   (`browser-game-kit` skill's shot script).
2. The pick: show the user the PNGs; the scale (A to D) and the shed (A to D on the shed panel). Log as TOR-T20-Q9, Q10.
3. Then TOR-T20-Q2 (who fixes the layouts the new sizes break), with the drops measured for the picked sizes. Method
   (chat 1's scratch probe): run `place()` from `src/sim/place.ts` on levels 1 to 10 with the sizes and count each
   goal kind against the goal's `n`; `place` throws where a goal cannot be placed. Per-kind sizes need the sim to read a
   radius per kind first (today `tuning.objRadius[cls - 1]`, used by `sim.ts` reach, pull and wobble and by `place.ts`).
4. Build the pick: radius per kind in the sim (data in `src/sim/`), `tools/synty_build.py`'s `read_sim_sizes` fitting
   each kind to its own radius, the shed pick (with the Shelter's props from the sheet's config) in
   `tools/synty_models.json`; `npm run kinds` and `tools/bundle_check.ts`; tests.
5. Bumping (TOR-T20-Q5 to Q7): buildings block until liftable; a box per building turned as it stands (the turn is
   `src/view/turn.ts`'s today, view only: the sim must learn it), the saucer's disc (radius half the beam, `scene.ts`)
   against it, sliding along; the pass and fail tests of Done when 3; the bot steers round (Done when 4); the cue
   flown A against B (Q8); the PC and phone round.

**Gotchas:**
- Scale C keeps each class's size, so class 3 sits at 0.6 of real with the Shelter in it: the tractor is 1.3 m tall
  beside a 1.8 m farmer. Say so at the pick; the line and court2 panels show it.
- Scale D grows the beam, view and saucer at steps 3, 4 and 5 by 1.68, 1.82 and 1.54 (each step's class's real mean
  over today's size), and needs every level laid out anew; its silo's footprint (6.1 m) is under the house's (6.3 m).
- Today's outhouse is drawn 3.36 m tall, the house 3.40 m: the user's complaint in numbers.
- A prop of a kind's pick must lie inside the building's footprint circle, or the build stops (the Shelter's front
  corners sit on its circle, 3.05 m).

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
