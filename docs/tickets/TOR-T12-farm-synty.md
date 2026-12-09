# TOR-T12 The Farm in Synty models: the kinds as models, the look, the goal and lift markers

**Model:** Opus, high effort. **Size:** 4 chats, one per pick round and one for the phone round (TOR-T12-Q1, Q8):
(1) the conversion, the models in the game under plain light, sheet 1 (models, scale, scenery, the city pack);
(2) the look on sheet 2 (lighting set-ups from TOR-T13, the palette); (3) the goal marker and the lift cue on
sheet 3, on the picked look; (4) the phone round, the fresh read, the close.
**Depends on:** TOR-T10 (closed: the ten Farm rows, the patches, the ground tints). Chat 2 also on TOR-T13 (the
lighting set-ups for sheet 2). **Settles:** the Farm's 13 kinds drawn as Synty models at the sim's footprints, the
world's look (pick round 1's world half, TOR-Q19), the city pack, the goal marker and the lift cue, and the frame
bar met on the iPhone 13 with the real art.
**Touches:** `tools/` (the conversion and its checks, a line each in `tools/README.md`), `art/synty-converted/`
(git-ignored), `art/sheets/`, `src/view/` (`look.ts`, `scene.ts`, the model loading), `src/ui/` (the goal chips, if
the marker changes them), `vite.config.ts`, `package.json`, `tools/play_check.json`, `docs/sessions/`,
`art/references/README.md`, `docs/design/backlog.md`, this file, its row in `docs/tickets/README.md`. Not touched:
`src/sim/`, `src/bot/`, `src/race/`, `src/meta/` (the balance stays as fitted, TOR-T12-Q4).
**Skills:** `frame-budget`, `browser-game-kit`, `design-lenses`, `mattpocock-skills:grilling` for a question round.

Why now: the user's GPU is busy for 3 to 4 hours with the set-up of the hero's AI 3D chain (2026-12-09), so the
Synty work goes before TOR-T03. The question round ran on 2026-12-09 in a chat on Fable (TOR-T12-Q1 to Q10 below);
chat 1 opens no round on those points.

## Goal

Replace the grey box's coloured boxes and cylinders (`src/view/look.ts`) with Synty models, one model a kind
(three for the farmer), each scaled to its size class's footprint, so nothing in the sim, the bot, the clocks or
the race changes. Then pick the world's look with the user on three sheets at phone size, and meet the frame bar on
the phone with the real art.

## Facts checked when this ticket was written (2026-12-09)

- **The game draws no model today.** `src/view/` holds no GLB loading; `art/synty-converted/farm_patch.glb` is
  the spikes' file (TOR-T01). `vite.config.ts` already has `assetsInclude: ['**/*.glb']` and
  `assetsInlineLimit: 0`.
- **The kinds** (`src/sim/kinds.ts`): farmer, crop, bucket (class 1); fence, crate, scarecrow (2); tractor, cart,
  shed (3); house, greenhouse (4); barn, silo (5). **Footprint radii** by class: 0.35, 0.8, 1.6, 3.0, 5.0 m; the
  beam's: 1.0, 1.8, 3.2, 5.5, 8.0 m; the view's: 9, 13, 19, 28, 38 m (`src/sim/tuning.ts`).
- **Things a level** (`node tools/layout_print.ts`): 69 on level 1 to 386 on level 6; farmers 10 (level 1) to 38
  (level 9).
- **The Farm pack**, `E:\GameDev Assets\Models\FBX\POLYGON\POLYGON_Farm_SourceFiles_v6`: 500 FBX files. Candidates
  by name: farmer `SK_Chr_Farmer_Male`, `_Male_Old`, `_Female`, `SK_Chr_FarmGirl`, `SK_Chr_FarmBoy`; crop the
  `SM_Prop_Pumpkin_*`, `Cabbage`, `Lettuce`, `Plant_Corn`, `Sunflower` families; bucket `SM_Prop_Tool_Bucket`,
  `Watering_Can`; fence `SM_Prop_Fence_Wood`, `_Painted`, `_Fancy`, `_Wire`; crate `SM_Prop_Crate`,
  `PalletCrate`, `Box_*`; scarecrow `SM_Prop_Scarecrow`, `SK_Chr_Scarecrow`; tractor `SM_Veh_Tractor`,
  `TractorOld`, `Harvester`; cart `SM_Prop_Wheelbarrow`, `SM_Veh_Attach_Trailer_*`; shed `SM_Bld_Garage`,
  `Shelter`, `Outhouse`, `SM_Prop_Chicken_Coop`; house `SM_Bld_Farmhouse` (2); greenhouse `SM_Bld_Greenhouse`,
  `_Large`; barn `SM_Bld_Barn` (3); silo `SM_Bld_Silo` (2), `Silo_Small`, `WaterTower`. Furrows and rows:
  `SM_Env_Dirt_Rows*`, `SM_Env_Vege_Rows`.
- **A farmer** (`SK_Chr_Farmer_Male_01.fbx`, read in headless Blender 4.5): 1,473 triangles, 55 bones, one track
  of frames 1.8 to 67.4; whether that track moves or holds a pose is not read. The scarecrow character: 2,906
  triangles.
- **Real sizes against the footprints: unknown.** The script reads each candidate's bounds; the ratios go on
  sheet 1 (TOR-T12-Q4).
- **Scenery:** `POLYGON_NatureBiomes_MeadowForest_SourceFiles_v3`, 185 FBX files (22 rocks, 19 grass, 9 trees,
  wildflowers, bushes, stone walls, a sky dome), with its own material lists (`MaterialList_PNB_Core.txt`,
  `MaterialList_PNB_Meadow_Forest.txt`), so a second colour sheet beside the Farm's; its cost on the phone is not
  measured. `POLYGON_NatureBiomes_AlpineMountain_SourceFiles_v3` (132 files: pines, snow, ice) stays out.
- **The city packs** for sheet 1 (TOR-T02-Q14): `POLYGON_City_SourceFiles_v6` and `POLYGON_Mini_City_SourceFiles_v2`,
  with `POLYGON_City_Characters_SourceFiles_v3` and `POLYGON_Mini_City_Characters_SourceFiles_v3`.
- **The conversion's base:** `tools/farm_patch.py` imports an FBX in headless Blender, joins its parts, applies
  the pack's 0.01 scale and 90 degree turn, and gives each slot its material from the pack's material list (the
  FBX files' own texture paths point nowhere). Two Farm files are ASCII and do not import: `SM_Veh_Pickup_01`,
  `SM_Chr_Attach_ScarecrowHat_01` (`AGENTS.md`, Gotchas).
- **Alpha clip** (the tickets index's Notes): leaves and fences ask for `blend_method = "CLIP"`, which Blender
  4.5's exporter may not write as `MASK`; read each material's `alphaMode` from the GLB.
- **Methods for the art**, in the order to try them: `docs/research/mobile-3d.md`, "Methods for the art ticket"
  (liftable things one `InstancedMesh` a mesh as the grey box does; static scenery joined per chunk; Lambert on
  the atlas; no live shadow of every caster; pixel ratio 2; meshopt and KTX2 only if the load bar asks). The
  patch of TOR-T01, 303,478 triangles in about 488 draws, met the frame bar on the phone with no shadows.
- **The GPU while the user's run is on:** 1,089 of 8,188 MiB in use at 2026-12-09's one reading. Sheets are shot
  with Chrome's software renderer (TOR-T12-Q2); how much video memory a hardware shot would take is not measured.
  Chat 1 asks whether the run still goes before it uses the GPU.
- **Synty files never go into git or a generative tool** (`AGENTS.md`, Safety; TOR-Q13). The assistant may open
  them and look at renders and screenshots to check its work.

## Done when

1. **Start facts:** the facts above that name code or files checked again; every candidate's bounds read, and
   the ratio of its real footprint to its class's footprint in a table.
2. **The conversion:** a script builds the kinds' models (and the scenery) into `art/synty-converted/`, and
   fails with no file written when a model, a material-list entry or a texture is missing. Pass: the Farm pack.
   Fail: a scratch copy of the model list that names a model the pack does not hold.
3. **The bundle's check:** a script reads the built file: every kind has its model, each model's footprint is
   within the tolerance of its class's radius, every material's `alphaMode` is the one asked for. Pass: the built
   file. Fail: a scratch bundle with one kind left out, and one with a model at twice its radius.
4. **The models in the game:** `src/view/look.ts`'s table gives way to the models; `npm test` and the page's
   play check pass; `git diff` shows no change under `src/sim/`, `src/bot/`, `src/race/` and `src/meta/`.
5. **Sheet 1** (chat 1; at phone size, shot by the software renderer): 2 to 4 candidates a kind with a
   recommendation, the three farmers, the scale ratios, fields with and without furrow rows, ground cover inside
   the world and the backdrop past its edge, and a small block of each city pack beside the Farm. The user picks;
   the picks are logged.
6. **Sheet 2** (chat 2): the look in the game: TOR-T13's lighting set-ups with the palette as it comes (A),
   recoloured toward the references (B) (TOR-T02-Q15), and look C (TOR-T12-Q10): new ground, wall and roof
   textures from text prompts only, put on by script. C needs the image tool, so the GPU free, and a script that
   gives the painted parts new UVs (the models' UVs point into the pack's colour swatches, TOR-T02-Q15); if that
   trial does not fit chat 2, the chat raises the Size and says so. The user picks.
7. **Sheet 3** (chat 3): 2 to 4 options each for the goal marker and the lift cue on the picked look, with a shot
   at size step 5 beside the silo (the backlog's check for "liftable things read as liftable"). The user picks.
8. **The phone round** (chat 4): the frame bar (TOR-Q06) on the iPhone 13 in Safari and Chrome on level 6, the
   time to playable and the build's size; a `guided-session` checklist, checked by `round-checker` first.
9. **Close** by the ticket rules: the fresh read of the diff, the usage table, the hand-over.

## User steps

- Pick on sheet 1, sheet 2 and sheet 3 (on the PC).
- The phone round (chat 4).

## Decisions

| Id | Decision |
|---|---|
| TOR-T12-Q1 | **This work is its own ticket, built in Opus chats**; the question round ran on 2026-12-09 in a chat on Fable, which wrote this file. Size first given as 3 chats, raised to 4 with TOR-T12-Q8. Not taken: build in the round's chat (Fable costs several times more of the usage limits). |
| TOR-T12-Q2 | **While the user's GPU run is on, sheets are shot with Chrome's software renderer**, on the CPU only. Why: an 8 GB card running a 3D model has nothing to spare, and frame rate is judged on the phone, not on these shots. Not taken: the GPU with a 500 MB stop; no sheets until the run ends. |
| TOR-T12-Q3 | **What must survive from the look references** (ref-1 to ref-8; the assistant looked at ref-1, ref-2 and ref-6): (1) a calm ground that lets the things on it stand out, ranked first; (2) saturated, clean colour with lush greens; (3) soft daylight with soft shadows, nothing near black; (4) tidy, toy-like shapes that read from above. Not carried over: The Sims 4's fine texture detail (Synty's models are flat-coloured) and ref-2's pink pastel palette. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Written in `art/references/README.md`. |
| TOR-T12-Q4 | **Every model is scaled to its size class's footprint**; the sim's radii, the clocks and the bands stay as TOR-T10 fitted them. Buildings come out toy-sized beside the farmers; the measured ratios go on sheet 1. Pillar 2; Sellers ch. 4, "Internal State"; Schell #62 Transparency, ch. 15. Not taken: real proportions with new footprints (every clock refitted); real size over the old footprints (things overlap, and a barn that looks too big lifts anyway). |
| TOR-T12-Q5 | **One model a kind, three farmer characters.** A person's outline reads as a person whichever character it is, and the album needs kinds of person (TOR-T02-Q16); a "crop" that is sometimes a pumpkin and sometimes corn makes the player check the goal chip again. Which model stands for each kind the user picks on sheet 1. Pillar 2; Schell #28 State Machine, ch. 12; Rogers lvl 8, icons. Not taken: variants inside a kind. |
| TOR-T12-Q6 | **Two backlog looks are pulled in: the goal marker and "liftable things read as liftable"**, picked on sheet 3. Why: with the boxes go the class colours and the white goal things, and nothing would say what the beam can lift or what the goal is. Left out of this ticket: the edge arrow's look, the city's conversion, the saucer (TOR-T03). Pillar 2; Schell #66, ch. 15; Sellers ch. 8, "Providing Feedback". |
| TOR-T12-Q7 | **Scenery from Meadow Forest only: inside the world only ground cover that reads as ground** (grass tufts, wildflowers, pebbles); **trees, big rocks and stone walls stand past the world's edge**, as a backdrop. The ground keeps TOR-T10's tints (TOR-T10-Q9, Q14); sheet 1 shows fields with and without furrow rows. Why: a tree the beam cannot lift beside a barn it can breaks the rule the player has just learned. Pillar 2; Schell #28, ch. 12. Against it: ref-6's trees inside the yard are much of its lushness. Not taken: trees inside the world, never lifted; trees as new liftable kinds (the backlog). |
| TOR-T12-Q8 | **Three sheets in order: the models, then the look (after TOR-T13), then the markers on the picked look.** Size 4 chats. Not taken: the markers on sheet 2 beside the looks (a chat less, redone if the user picks another look than the one they were drawn on). |
| TOR-T12-Q9 | **In this ticket people stand in the pose their file holds**; how they move is TOR-T14. |
| TOR-T12-Q10 | **Look C joins sheet 2**, as TOR-T02-Q15 set for a yes from Synty, which came on 2026-12-07 (TOR-Q21; the user pointed to the reply on 2026-12-09: "we can also try to retexture some of the assets"). Read as look C exactly as Synty was asked: new textures (a grass ground, a painted wall, a roof) made by the local image tool from text prompts only and put on the models by script. Never: Synty's textures, models or screenshots as input to the image tool (TOR-Q13). |

## Handoff

Chat 1 starts from this file: Done when 1 to 5. TOR-T13 may run beside it in a worktree (its only file is
`docs/research/lighting.md`). Ask first whether the user's GPU run still goes (TOR-T12-Q2).

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T12-farm-synty.md and do it.`

## Run log

- **2026-12-09, the question round** (a chat on Fable, no ticket named in its title): two rounds of the grilling
  skill with the design lenses, TOR-T12-Q1 to Q10, TOR-T13-Q1, TOR-T14-Q1 and Q2, TOR-Q19 to TOR-Q21 (Synty's reply read in the user's mail); this file,
  TOR-T13 and TOR-T14 written. Facts read by commands in that chat: the packs' file counts and names (`find`),
  the farmer's bones, triangles and track (headless Blender), the levels' counts (`tools/layout_print.ts`), the
  GPU's memory (`nvidia-smi`). No helper started. Its peak context: in `metrics.md` at this ticket's close.
