# TOR-T12 The Farm in Synty models: the kinds as models, the look, the goal and lift markers

**Model:** Opus, high effort. **Size:** 12 chats (TOR-T12-Q1, Q8, Q27, Q32; raised from 4 in chat 1, which built the conversion,
the check and the models in the game and reached its quiet zone before sheet 1's shots; to 6 in chat 2, which shot
sheet 1, took the picks and built them, and reached its quiet zone before the scenery was drawn; to 7 in chat 3, which
drew the scenery, found the Meadow trees too heavy and settled the trees, and reached its quiet zone before sheet 2; to 8
in chat 5, which built and shot look C and reached its quiet zone before the pick round; to 10 in chat 6, when the
user pulled in the ground's blending, TOR-T12-Q27; to 12 in chat 7, when the user pulled in the yard's layering after
Synty's demo scene, TOR-T12-Q32):
(1) the conversion, the models in the game under plain light; (2) sheet 1 shot and picked (models, poses, scale,
scenery, turning, the city pack), the picks built into the game; (3) the scenery drawn, the sheet 2 round; (4) sheet 2
built and shot (the lights, looks A and B); (5) look C built and shot; (6) the sheet 2 pick, built, and the ground
sheet built; (7) the ground sheet shot and picked ((d), its textures reopened); (8) Synty's demo scene read, the terrain
textures at scale, the layering round and its sheet; (9) the layering picked and built; (10) spare for the layering;
(11) the goal marker and the lift cue on sheet 3, on the picked look; (12) the phone round, the fresh read, the close.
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
- **The Farm pack**, `E:\GameDev Assets\Models\FBX\POLYGON\POLYGON_Farm_SourceFiles_v6`: 500 FBX files (chat 1:
  488 in `FBX/`, the 12 characters in `FBX/Characters/`, 6 and their 6 Unreal copies; the characters are not in the
  material list, and their UVs fit the Farm atlas). Candidates
  by name: farmer `SK_Chr_Farmer_Male`, `_Male_Old`, `_Female`, `SK_Chr_FarmGirl`, `SK_Chr_FarmBoy`; crop the
  `SM_Prop_Pumpkin_*`, `Cabbage`, `Lettuce`, `Plant_Corn`, `Sunflower` families; bucket `SM_Prop_Tool_Bucket`,
  `Watering_Can`; fence `SM_Prop_Fence_Wood`, `_Painted`, `_Fancy`, `_Wire`; crate `SM_Prop_Crate`,
  `PalletCrate`, `Box_*`; scarecrow `SM_Prop_Scarecrow`, `SK_Chr_Scarecrow`; tractor `SM_Veh_Tractor`,
  `TractorOld`, `Harvester`; cart `SM_Prop_Wheelbarrow`, `SM_Veh_Attach_Trailer_*`; shed `SM_Bld_Garage`,
  `Shelter`, `Outhouse`, `SM_Prop_Chicken_Coop`; house `SM_Bld_Farmhouse` (2); greenhouse `SM_Bld_Greenhouse`,
  `_Large`; barn `SM_Bld_Barn` (3); silo `SM_Bld_Silo` (2), `Silo_Small`, `WaterTower`. Furrows and rows:
  `SM_Env_Dirt_Rows*`, `SM_Env_Vege_Rows`.
- **A farmer** (`SK_Chr_Farmer_Male_01.fbx`, read in headless Blender 4.5): 1,473 triangles, 55 bones, one track
  of frames 1.8 to 67.4. Chat 1: the track moves (193 of 480 curves, 9 keys), a range-of-motion test (T-pose, steps,
  a kick, a fall back); no frame stands with the arms down, and the rest pose is the T-pose (2.05 m wide). The
  scarecrow character: 2,906 triangles.
- **Real sizes against the footprints** (chat 1, `art/synty-converted/sheet1.json`; real footprint radius over the
  class's): the picks so far, farmer (arms lowered) 1.85, pumpkin 1.10, bucket 0.74, wooden fence 1.56, crate 0.73,
  scarecrow prop 1.09, tractor 2.42, cage trailer 1.75, shelter 1.91, farmhouse 2.89, greenhouse 1.59, barn 1.96,
  silo 0.75 (the silo grows: 18.6 m tall becomes 24.8 m). Every candidate's ratio is on sheet 1's labels.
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
   TOR-T13's set-ups for this sheet (TOR-T13-Q3 to Q5; values, techniques and costs in `docs/research/lighting.md`,
   section 4): **L1** plain daylight (today's lights, the baseline); **L2** soft sun, baked shade (a warm sun, a cool
   sky fill, AO baked into a vertex colour, blob shadows, fog on the backdrop), shown smooth and **with TF2's soft
   warped ramp** (not hard bands); **L3** L2 with real shadows from the saucer and lifted things only (its phone
   cost unknown, measured in the phone round if picked, L2 its fallback); **L4** golden hour to dusk, an option only, with
   the beam's lit disc at exactly the lifting reach, inside the ring.
6b. **The ground sheet** (TOR-T12-Q27): the four ground options (a) to (d) in the game on L2r and palette B, level 6
   as sheet 2 framed it plus a close-up at step 1, at phone size; the user picks, and the pick is built and becomes the
   default before sheet 3.
7. **Sheet 3** (chat 3): 2 to 4 options each for the goal marker and the lift cue on the picked look, with a shot
   at size step 5 beside the silo (the backlog's check for "liftable things read as liftable"). The user picks.
   One lift cue candidate comes from TOR-T13-Q6: things the beam can lift now get a little more light or warmth
   than the rest.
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
| TOR-T12-Q11 | **One model a kind, picked on sheet 1** (2026-12-09, chat 2; `art/sheets/TOR-T12-sheet1.png`): crop `SM_Prop_Pumpkin_01`, bucket `SM_Prop_Tool_Bucket_01`, fence `SM_Prop_Fence_Painted_01`, crate `SM_Prop_Crate_01`, scarecrow `SM_Prop_Scarecrow_01`, tractor `SM_Veh_TractorOld_01`, cart `SM_Veh_Attach_Trailer_Tank_01`, shed `SM_Bld_Outhouse_01`, house `SM_Bld_Farmhouse_01`, greenhouse `SM_Bld_Greenhouse_01`, barn `SM_Bld_Barn_03`, silo `SM_Bld_Silo_01` as a pair (Q18). Why: colour and outline carry the kind from the game camera (white rails show on grass and soil, the old tractor grows and keeps its outline, the blue tank stands out, the outhouse fills its footprint, Barn_03 shows its red walls). Pillar 2; Schell #66, ch. 15; Rogers lvl 8, icons. Not taken: chat 1's marks for fence (wood), tractor (modern), cart (cage trailer), shed (shelter), barn (Barn_01). |
| TOR-T12-Q12 | **The three farmers: `SK_Chr_Farmer_Male_Old_01`, `SK_Chr_Farmer_Female_01`, `SK_Chr_FarmBoy_01`**: three ages and three clear colours from above (blue overalls, green, red). Pillar 2; Schell #66, ch. 15; TOR-T02-Q16. Not taken: `SK_Chr_Farmer_Male_01` (its black top reads as a dark blob), `SK_Chr_FarmGirl_01`. |
| TOR-T12-Q13 | **People stand with their arms lowered by script** (pose P2), in place of TOR-T12-Q9's "the pose their file holds": no file holds a standing pose, and the T-pose reads as a broken model. Until TOR-T14. Pillar 2; Sellers ch. 4, "Internal State". Not taken: the T-pose; a frame of the range-of-motion track. |
| TOR-T12-Q14 | **Ground cover inside the world: G1 without the dark clumps**: short grass, flowers and pebbles, sparse; `SM_Env_Ground_Cover_01` left out, since its dark spots read as things to lift. The phone cost is measured in the phone round. Pillar 2; TOR-T12-Q3 points 1 and 2. Not taken: G1 whole; G2 (plain tint). |
| TOR-T12-Q15 | **No furrow rows under the crops, for now**: the sim's crop grid does not line up with Synty's ridges, so crops sit across them. Rows that follow the crop grid go to the backlog. Pillar 2; TOR-T12-Q3 point 4. |
| TOR-T12-Q16 | **Things are turned to their patches (T1)**: fences along their patch's edge, buildings and machines square to the lanes; view only, the sim unchanged. Pillar 2; TOR-T12-Q3 point 4; tone, TOR-T02-Q17 (fences at random read as wreckage). Not taken: T2, each thing at random as the grey box spun them. |
| TOR-T12-Q17 | **The town is built from POLYGON Mini City (C2)**: chunkier, more saturated, toy-like. Pillar 2; TOR-T12-Q3 points 2 and 4. What it costs: its people are chibi, so town cards in the album look a different style from farm cards. Not taken: POLYGON City (C1), the Farm's own line. |
| TOR-T12-Q18 | **The silo is a pair**: two `SM_Bld_Silo_01` side by side, joined into one model and fitted to class 5's footprint (TOR-T12-Q4), so it stands far lower than one silo fitted alone (24.8 m, against barns of 4.7 to 7.4 m). Why: a silo that towers over everything reads as the hardest thing to lift, though it lifts with the barns. Pillar 2; Sellers ch. 4, "Internal State"; Schell #62, ch. 15. Not taken: one silo at 24.8 m; at its real 18.6 m (narrower than its footprint); squashed to a barn's height. |
| TOR-T12-Q19 | **The GPU is free** (2026-12-09, chat 3, the user's answer): look C's image tool and hardware-rendered shots may use it; TOR-T12-Q2's software renderer is no longer needed. |
| TOR-T12-Q20 | **Sheet 2 in two rows, 7 panels**: the lights on Synty's colours (A): L1, L2 smooth, L2 with the soft ramp, L3, L4; the palettes A, B, C under L2. The user picks one light and one palette; the game gets both. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (one change a comparison); Sellers ch. 8, "Providing Feedback". What it costs: B and C are not seen under L4. Not taken: the full cross (15 panels, most differing in two ways); two sheets in turn (one more sitting). |
| TOR-T12-Q21 | **Look B is a script grade of the Farm atlas toward the references**: the grime streaks cleaned off the big panels (walls, roofs, siding), their colours set from ref-1, ref-2 and ref-6, saturation raised, greens lusher, everything below white; the Meadow textures the same. Synty's texture graded by script, no generative tool (TOR-Q13). Pillar 2; TOR-T12-Q3 points 1 and 2; Schell #66, ch. 15; Schell #62 Transparency, ch. 15. Not taken: one of Synty's other atlases as it comes (02 to 04 change only the barn's colour; their B and C versions add grime); a hand-picked target for every swatch (about a chat more). |
| TOR-T12-Q22 | **Sheet 2's panels are the game itself**: level 6 on the dev page, a `?look=` switch per panel, the saucer at step 3 beside the farmstead; the look picked becomes the game's default. Pillar 2; Schell #61 Virtual Interface, ch. 14. Not taken: a staged page like sheet 1. |
| TOR-T12-Q23 | **The backdrop's trees are the Farm pack's own** (`SM_Generic_Tree_Patch_01`, `_02`, `SM_Generic_Tree_01` to `_04`, on the kinds' atlas), the gaps between them closed; the Meadow stone wall stays along the edge. Changes TOR-T12-Q7's "scenery from Meadow Forest only" for the trees. Why: one art language with the farm things (TOR-T12-Q3 point 4), and level 6's worst view at 578k triangles against 2.06 million with the Meadow trees (`art/sheets/TOR-T12-backdrop.png`); lushness comes from look B's greens. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: the Meadow trees (about 7 times the frame load shown to meet the bar on the phone); a row of Meadow trees at the wall with Farm trees behind (two styles side by side). |
| TOR-T12-Q24 | **The light is L2r**: L2's warm sun, cool sky fill, baked shade, blob shadows and backdrop fog, with TF2's soft warped ramp (2026-12-09, chat 6, the user's pick on `art/sheets/TOR-T12-sheet2.png`). Why: the references' soft daylight with soft shadows (TOR-T12-Q3 point 3), faces kept apart by the ramp. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: L1 (no shade); L2 smooth (nearly the same at this size); L3 (an unmeasured phone cost for a saucer shadow that falls away from the beam); L4 (the small things sink into the soil). |
| TOR-T12-Q25 | **The palette is B**, the script grade of the atlas toward the references (TOR-T12-Q21) (2026-12-09, chat 6, the user's pick on the sheet and `TOR-T12-sheet2-close.png`). Why: clean, saturated colour with the ground kept calm, so small liftable things read (TOR-T12-Q3 points 1 and 2). Pillar 2; Schell #66, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: A (grime, dark roofs); C (its grass detail covers the ground where small things must stand out; about 8 more draws and 600 KB). |
| TOR-T12-Q26 | **The project's Image tool list in `AGENTS.md`**: output `art/generated`, ComfyUI subfolder `tor`, style model none, sheet background `#d2d6db` (2026-12-09, chat 6, the user's yes). No lens bites: a setting. |
| TOR-T12-Q27 | **The ground's areas are blended now, before sheet 3, on a ground sheet of four options** (2026-12-09, chat 6, the user: "we need to blend the areas better cause at the moment everything still reads as a prototype"; "All 4 options could work", "We should fix them now"): (a) soft edges, each patch and lane fading into the grass over 1 to 2 m with rounded corners and a slight colour variation; (b) one painted ground, a shader blending grass, soil, gravel and path through a mask with uneven borders; (c) (b) with ground textures (tilled soil, a gravel yard, worn paths) from the image tool by text prompt only (TOR-T12-Q10, TOR-Q13); (d) ground cover gathered along the borders, shown on top of (c) so the sheet also shows all four together. No hedges or fences (TOR-T12-Q7). The Size from 8 to 10 chats. Why: sheet 3's marker and cue are judged against the ground, and the ground fills most of the screen a reviewer sees first. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: the backlog, sheet 3 next. |
| TOR-T12-Q28 | **The ground is option (d)**: painted borders, ground textures, grass gathered along the borders (2026-12-09, chat 7, the user's pick on `art/sheets/TOR-T12-ground.png`), **with its textures redone**: the user, "the tiling of textures is incorrect and farm texture and colouring is not based on anything real (find reference photos for better outcome please). Also Synty already comes with ground meshes and textures, surely we can use some of that?". Reference photos gathered (`art/references/ground/`); the reading of "tiling", the textures' source and their colours go to the next round (TOR-T12-Q29 on). Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: flat, (a), (b), (c) alone. |
| TOR-T12-Q29 | **The ground textures' scale comes from real sizes measured against the farmer, and each repeat is long enough not to show along a lane** (2026-12-09, chat 7; the user's "yep" to both readings of "the tiling is incorrect": the scale, flagstones about 2 m beside a 1.7 m farmer, and the path's blotches coming back every 6 m). Pillar 2; Sellers ch. 4, "Internal State". |
| TOR-T12-Q30 | **Synty's Meadow terrain textures for every ground area** (`POLYGON_NatureBiomes_MeadowForest_SourceFiles_v3/Textures/Terrain`, 32 tiling textures at 2048 px; 2026-12-09, chat 7, the user: "I"). The mapping put to the user, to be shown on a sheet: grass `Grass_Texture_01`, house plots `Grass_Clovers`, fields `Dirt` or `Mud`, yards `Gravel`, machine yard `Mud_Gravel`, greenhouse rows `Dirt_Cracked`, court `Cobblestone`, lanes `Dirt`. They ship in the bundle, out of git (`AGENTS.md`, Safety). The generated ground textures of chat 7 are dropped. Not used: the Farm pack's road pieces, which join only on a grid while the lanes run at any angle (re-laying the lanes is a change to `src/sim/`, outside this ticket). Pillar 2; Schell #66 Channels and Dimensions, ch. 15; TOR-T12-Q23. |
| TOR-T12-Q31 | **The ground keeps the previously referenced colours**, not colours measured on the photos (2026-12-09, chat 7, the user: "no, we stay with previously referenced colors"). Read back in chat 7 as: today's ground tints (TOR-T10-Q9, set from the look references) stay, and Synty's textures give only the pattern, as option (c) did; confirmed by the user in chat 8 (2026-12-09): "Yes, tints stay". TOR-T12-Q3 points 1 and 2. Not taken: soil, gravel and track colours from the photos. |
| TOR-T12-Q32 | **The court stays dark, but is layered with detail as Synty's own Farm demo scene is** (2026-12-09, chat 7, the user: "having 1 building and then black bricks around it doesn't read correctly. Just take a look at the farm scene that comes with Synty Farm pack, that's how ours should be layered too, as many details as possible for a more immersive experience"). The scene: `Assets/Synty/PolygonFarm/Scenes/Demo.unity` (and `Overview.unity`) in `E:\GameDev Assets\Models\Unity\POLYGON\POLYGON_Farm_Unity_2022_3_v1_7_0.unitypackage`. Open, for chat 8's round after the scene is read: how far "as many details as possible" goes against TOR-T12-Q7 and Q14 (nothing that cannot be lifted may read as a thing to lift) and the frame bar (TOR-Q06). The Size from 10 to 12. Pillar 2; Schell #66, ch. 15. |
| TOR-T12-Q33 | **Ground dressing in the court and yards: painted, plus low cover gathered where Synty puts it** (2026-12-09, chat 8, the user: "B"): worn earth where people walk, a darker soil ring at each building's base, grass through the stones at the court's edges, painted into the ground; short grass, flowers and pebbles (TOR-T12-Q14's set) bunched along the building walls and the court's and lanes' edges. From Synty's Farm demo scene (`Demo.unity`, read in chat 8: 8,403 placed objects; within 12 m of its 46 buildings about 6 props, 4 plants, 1.7 tufts and 1 fence piece a 100 m2) and the user's Synty store screenshots. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Sellers ch. 4, "Internal State". Not taken: painted only; Synty's dirt-skirt meshes (on its grid, hard-edged beside the blended borders). |
| TOR-T12-Q34 | **Props are built into the building models** (2026-12-09, chat 8, the user: "B"): each building gets its own cluster inside its footprint (hay bales and barrels at the barn, crates and a bench on the farmhouse porch, sacks and a bucket by the shed), joined into its model and scaled with it, so a barrel stays far smaller than the liftable crate and lifts with its building, whole. Sim and footprints unchanged; the bundle check still measures each footprint. Pillar 2; Sellers ch. 4, "Internal State" (what moves together reads as one thing); Schell #62 Transparency, ch. 15; against: Sellers ch. 8, "Providing Feedback" (cut clutter), checked on sheet 3's step 5 shot. Not taken: no props; new liftable kinds (outside this ticket, to the backlog); loose props the beam cannot lift (TOR-T12-Q7). |
| TOR-T12-Q35 | **Every patch is layered, fields included** (2026-12-09, chat 8, the user: "C"), read back the same day: **fields get furrows painted flat into the soil along their own crop rows** (the sim plants each field in 2 to 4 straight rows, `cropRows` in `src/sim/place.ts`; every crop on its ridge; view only), which replaces TOR-T12-Q15's "no furrow rows" in this form; **no sprinklers or hoses** (the user: "Leave them out"; TOR-T12-Q7 and Q34 hold on the fields). Pillar 2; Schell #66, ch. 15; Fullerton ch. 5, "Information Structure". Not taken: the court only; buildings' patches only (the recommendation). |
| TOR-T12-Q36 | **Dressing at Synty's own density near buildings, with a switch** `&dress=0|1|2` (2026-12-09, chat 8, the user: "A"), so the phone round can step it down in the same build if the frame bar (TOR-Q06) fails; level 6's worst view is 578k triangles before the dressing, not yet run on the phone (TOR-T01's 303k met the bar). Pillar 3 (a stutter costs fairness) and Pillar 2; `frame-budget`: measure before cutting; Schell #66, ch. 15. Not taken: half density fixed; full density with no switch. |

## Handoff

Chat 8 confirmed TOR-T12-Q31, read Synty's Farm demo scene, ran the layering round (TOR-T12-Q33 to Q36) and built the
ground's patterns from Synty's Meadow terrain textures at real size, option (d) now the only ground. Left, in order:

1. **Take out what (d) left behind:** `src/view/ground.ts`'s `groundQuads`, `groundMesh` and `Quad` and their tests in
   `ground.test.ts` (the flat ground, now unused; keep `LANE_WIDTH`); `src/view/textures/ground_c_pack.png`,
   `ground_c_path.png`, `look_c_plain_grass.png` (grep first: `light.ts` or a sheet may still read the grass); the
   generated ground files in git (`art/generated/ground_*`); the chat-7 leftovers not in git under
   `art/generated/ground_r1/` and `ground_seam/` (22 files): ask the user before deleting, since git cannot bring them
   back.
2. **Build the layering** (TOR-T12-Q33 to Q36), all view only, behind `&dress=0|1|2` (0 none, 1 half, 2 Synty's
   density; 2 the default):
   - painted into the ground (`groundPaint.ts`): worn earth where people walk, a darker soil ring at each building's
     base, grass through the court's edges (Q33);
   - low cover (TOR-T12-Q14's set) gathered along building walls and the court's and lanes' edges (`scenery.ts`,
     `borderCover` beside it) (Q33);
   - props built into each building's model inside its footprint (`tools/synty_build.py`; barn: hay bales, barrels;
     farmhouse porch: crates, a bench; shed: sacks, a bucket), scaled with the building; `bundle_check.ts` still
     measures each footprint (Q34);
   - furrows painted along each field's crop rows (the crops' positions give the rows; `cropRows` in
     `src/sim/place.ts` plants 2 to 4 straight rows), every crop on a ridge; no sprinklers or hoses (Q35).
3. **The layering sheet**: level 6 at sheet 2's framing and the close-up, `&dress=0`, `1`, `2`, with the triangle count
   of each (`info()`); the user's Synty store screenshots (sent in chat 8, not saved) were the reference: a worn,
   soft-edged yard, props bunched against the walls, grass and flowers along every edge. The user judges the sheet.
4. **Then** sheet 3 (the goal marker and the lift cue on the picked look), the play check on the production build (not
   run since chat 4), the phone round with `&dress` stepped down if the bar fails, the close.

- **Numbers:** the demo (`Demo.unity`, 8,403 prefab instances, no terrain): within 12 m of its 46 buildings about 6.4
  props, 3.9 plants, 1.7 tufts and 1.0 fence piece a 100 m2; 827 of its 1,459 yard props within 10 m of a building.
  Synty's tile sizes: grass, dirt, gravel, mud 4 m; clover, cracked dirt 2 m; cobblestone 3 m; mud-gravel 12 m; drawn
  at 0.85. A ground pixel now reads 8 pattern texels (4 groups, two reads each), 2 masks and 3 noise; not measured on
  the phone. Level 6's worst view was 578k triangles before any dressing.
- **Gotchas:** the demo's prefab instances name child parts as modification targets too: the root is the prefab's
  Transform with no father (`tools/synty_demo/list_pkg.py` writes `prefab_roots.json`), not the first target or the one
  with `m_RootOrder`. The parsed scene and plots are in the chat's scratch folder; rerun `list_pkg.py` and
  `parse_scene.py` on the Farm package to rebuild them. A test that compares the shader with `SAMPLE` cannot catch a
  wrong `SAMPLE`: the spec check (`tools/ground_meadow.json`) does. Edit TypeScript strings with the editor, never a
  Bash heredoc.
- Not started: the fresh read (at the close), metrics.

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T12-farm-synty.md and do it.`

## Run log

- **2026-12-09, the question round** (a chat on Fable, no ticket named in its title): two rounds of the grilling
  skill with the design lenses, TOR-T12-Q1 to Q10, TOR-T13-Q1, TOR-T14-Q1 and Q2, TOR-Q19 to TOR-Q21 (Synty's reply read in the user's mail); this file,
  TOR-T13 and TOR-T14 written. Facts read by commands in that chat: the packs' file counts and names (`find`),
  the farmer's bones, triangles and track (headless Blender), the levels' counts (`tools/layout_print.ts`), the
  GPU's memory (`nvidia-smi`). No helper started. Its peak context: in `metrics.md` at this ticket's close.
- **2026-12-09, chat 1** (opened on Fable by mistake; it stopped before any work, and the user switched to Opus in the
  same chat): facts checked (the pack's folders, the characters, the material lists, the exporter's MASK rule in
  Blender 4.5's source). The characters probed in headless Blender: track, bones, atlases; renders looked at by the
  assistant only. Built `tools/synty_build.py` with `tools/synty_models.json` (Done when 2; pass: the Farm pack, the
  game set 15 models 55,255 triangles 3 materials 4.6 MB, the sheet set 68 models 199,244 triangles 18 materials
  22 MB; fail: a scratch model list naming `SM_Prop_Tool_Bucket_99`, exit 1 and no file written; also seen to stop on
  the City pack's missing texture before its slot rule). `tools/bundle_check.ts` (Done when 3; pass: both built
  bundles; fail: scratch copies with the silo left out and the barn at twice its radius, each one MISS and exit 1;
  6 unit tests in `npm test`). The models in the game (Done when 4): `src/view/models.ts`, `scene.ts` one
  InstancedMesh a model part, the goal's white ring on the ground as a stand-in for sheet 3, `look.ts`'s shape table
  removed; typecheck clean, `npm test` 112 of 112, the kit's ready check and play check (44 of 44) on the production
  build with `--disable-gpu`; level 6 seen in the dev page with the models. No change under `src/sim/`, `src/bot/`,
  `src/race/`, `src/meta/`. Sheet 1's page written (`art/sheets/TOR-T12-sheet1.html`, eight panels); not shot.
  No helper started. The chat reached its quiet zone (261k) and handed over.
- **2026-12-09, chat 2:** sheet 1 shot with the software renderer (`--disable-gpu`), eight panels, and joined by the
  new `tools/contact_sheet.py` into `art/sheets/TOR-T12-sheet1.png` (fail case: a missing shot, exit 1 and no file).
  Fixed on the page before it went to the user: the people panel drew nothing (three.js dropped `:` from
  `@frame:30`), the scale panel's real row was cut off and its label said 15x where the bundle gives 23x (now
  computed), the furrow tiles covered part of the field, the backdrop was out of frame (portrait cells at the edge),
  the city's tall office was cut; the backdrop changed to the Meadow trees and Bush_03. Pick round (grilling with the
  design lenses): TOR-T12-Q11 to Q18, all as recommended. Built: the picks in `tools/synty_models.json`; the silo
  pair (`<model>*N` in `synty_build.py`); cover and backdrop in the game set; `npm run kinds`: 23 models, 95,377
  triangles, 13.4 MB, bundle check PASS (13 kinds, 15 kind models). T1: `src/view/turn.ts` with 6 tests; each shown to
  fail on its own mutation of a scratch copy (no row rule, a lone fence turned the wrong way, facing away from the
  lane, the lane's direction ignored, people all one way); the first rule (nearest edge only) was wrong for a garden
  row near a corner and for a row with a dropped fence, both found by the real-levels test. Typecheck clean,
  `npm test` 118 of 118, the play check 44 of 44 on the production build with `--disable-gpu`. No change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`.
  The chat reached its quiet zone (261k) and handed over; the ground cover and backdrop are not drawn yet. No helper
  started.
- **2026-12-09, chat 3:** the sheet 2 round (grilling with the design lenses): TOR-T12-Q19 to Q22, all as
  recommended. Built `src/view/scenery.ts` (cover off the patches, lanes and things; the stone wall; the tree band; one
  InstancedMesh a model part a 32 m chunk), 4 tests, each failed by its own mutation of a scratch copy (lane, thing and
  patch rules dropped, trees inside, a wall gap, a clock seed), the control passing. Measured level 6 (`info()`,
  `stage()`, `&stage=` test hooks in `src/main.ts`): the Meadow trees 2.06 million triangles at worst, the kinds alone
  390k; the Farm pack's trees counted in headless Blender (266 to 688 triangles) and built in (a scenery section may
  name its role); `art/sheets/TOR-T12-backdrop.png` shot with the kit's `shot.mjs`; TOR-T12-Q23 the Farm trees. The
  wildflowers cut from 7 to 3% of the cover; the Farm "hedge" dropped (a 0.22 m garden row). `npm test` 122 of 122;
  bundle check PASS (26 models, 54,941 triangles, 9.5 MB). No change under `src/sim/`, `src/bot/`, `src/race/`,
  `src/meta/`. The chat reached its quiet zone (262k) before sheet 2's build. No helper started.
- **2026-12-09, chat 4:** sheet 2 built (Done when 6, all but look C). The AO bake in `tools/synty_build.py`
  (Cycles AO into a corner colour, reach 0.35 of the footprint radius, floor 0.45 after 0.3 made the farmhouse muddy;
  the ground cover kept at 1.0, since its grass cards baked to 0 and dark tufts read as liftable, TOR-T12-Q14),
  written as COLOR_0 by the exporter's NAME option (read from the GLB: every model's own spread, the cover 1.0). The
  look table `src/view/light.ts` (`?look=`, `&palette=`), the material per look through `models.ts`, and in
  `scene.ts` the lights, the ground tint, fog by the camera's distance, blob shadows (one InstancedMesh), L3's saucer
  shadow on a ShadowMaterial plane, L4's beam disc; the goal ring raised off the patch tints' height, where it
  striped (an old bug, seen on the first shots). Look B by `tools/atlas_grade.py` (pass: the Farm and Meadow atlases;
  fail: a scratch pack with the 02_A atlas in 01_A's place, exit 1 and no file); the barn's roof found by its UVs on
  the flagstone panel and tinted with the shingles. `contact_sheet.py --labels` (fail: one label for two shots, exit
  1, no file). Six panels shot with the kit's `shot.mjs` on the GPU, joined into `art/sheets/TOR-T12-sheet2.png`.
  3 tests in `src/view/light.test.ts`, each failed by its own mutation of a scratch copy, the control passing;
  typecheck clean; `npm test` 125 of 125; the play check on the production build exit 0 with no FAIL line (its filtered
  output kept no total); bundle check PASS (26 models, 54,941 triangles, 10.6 MB). No change under
  `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. The chat reached its quiet zone (261k) after the shots. No helper
  started.
- **2026-12-09, chat 5:** look C (Done when 6, all but the pick). The buildings' UVs read from the bundle: most walls
  and roofs sample small solid swatches, not panels, so roofs go by slope (normal z 0.35 or more, top 55% of the model)
  and walls by the wall panels; the outhouse's walls are wood swatches and keep the atlas. Textures by the local image
  tool from text prompts only (FLUX.2 Klein 4B, 9 jobs, then 3 seam repaints); the roof's repaint broke its rows, so it
  is cut to whole rows instead. The user offered the `aiapaint` style model mid-chat: its training set checked in
  AI-Art-Pipeline (CC0 and CC BY, Synty excluded), 6 jobs made, nearly the same as plain, not built in. Built:
  `synty_build.py` retexture (and the stale UV layers dropped), `look_c_textures.py`, `seam_prep.py`, look C's flat-panel
  atlas in `atlas_grade.py` (B's flagstones and boards doubled the new pattern on the first close-up), `withDetail` in
  `light.ts`, the grass in `scene.ts`; the bundle check's look C checks. 2 light tests and 1 bundle test, each failed by
  its own mutation (one first mutation, the hook after `color_fragment`, still passed and was a right placement, so the
  multiply before the map was run instead and failed). `npm test` 128 of 128 (the commit message's 129 was written
  before the run: 128 is the measured count); typecheck clean; bundle check PASS (26 models, 54,941 triangles, 9
  materials, 10.5 MB). No change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. The chat reached its quiet
  zone (260k) before the pick round. No helper started.
- **2026-12-09, chat 6:** the sheet 2 pick round (grilling with the design lenses): L2r, B, the Image tool list
  (TOR-T12-Q24 to Q26); the user's note on blending read back and pulled in as a ground sheet of four options
  (TOR-T12-Q27, Size 8 to 10). Built: `synty_build.py`'s `gameTex` (B's atlases in the game set), `npm run kinds` grades
  first; look C's retexture, detail shader, palette switch and wall and roof textures taken out (the grass texture
  kept for option (c)); `bundle_check.ts` asks each `gameTex` slot to draw its atlas (its test failed in a scratch copy
  with the compare switched off, 7 pass 1 fail, and passed intact; the bundle built before failed it with 2 misses, the
  rebuilt one passed: 26 models, 54,941 triangles, 9.7 MB). `groundPaint.ts`, options (a) and (b): a first try painting
  one coloured picture at 7 px/m came out blurred, so masks with the border drawn in the shader; the lane mask had
  patches drawn over it and stopped short of each patch (seen on the shots, found by a scratch dump of the mask), so
  lanes are drawn alone. `npm test` 128 of 128; typecheck clean; no change under `src/sim/`, `src/bot/`, `src/race/`,
  `src/meta/`. The chat reached its quiet zone (263k) after the (a) and (b) shots. No helper started.
- **2026-12-09, chat 7:** the ground sheet (Done when 6b, its pick). 5 tests in `groundPaint.test.ts` and 1 in
  `scenery.test.ts`, each failed by its own mutation in a scratch copy, the control passing (a first guess that a lane's
  channel reaches 250 was wrong: a 3 m lane blurred by about 0.93 m peaks near 227; the border test passed an unblurred
  mask too, so a ramp check was added). Option (c): 10 ground jobs on the image tool from text prompts only (FLUX.2
  Klein 4B; soil s1 and s2 read as droplets), 4 seam repaints (the seam check read 1.01 rolled and 2.71 unrolled; the
  picks 2.7 to 4.4 before, 0.9 to 1.4 after), `look_c_textures.py` packs three grey roles in one RGB picture (refuses
  four with no file written), `detailGlsl`. Option (d): border cover on its own random stream, cheap tufts only. (a)
  and (b) tuned. The sheet, 10 shots by `shot.mjs`. The pick: (d), with the textures' scale, source and colours reopened;
  Synty's Meadow terrain textures and the Farm demo scene found; 9 reference photos from Commons by category. `npm test`
  134 of 134; typecheck clean; no console error on the dev page (a probe error was read back). No change under
  `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. The chat reached its quiet zone (261k) during the answers to the
  second round. No helper started.
- **2026-12-09, chat 8:** TOR-T12-Q31's read-back confirmed ("Yes, tints stay"). Synty's Farm demo scene read from the
  Unity package without running it (`tools/synty_demo/`): 8,403 prefab instances in layers (plants 3,435, props 2,404,
  ground pieces and cover 1,941, trees 411, buildings 68, vehicles 62), no terrain; a first parse took the first
  modification target as the root and put two farmhouses on one spot (seen on the list), so each prefab's root
  transform is read from its own file; plotted from above. The user sent 10 Synty store screenshots mid-chat. The
  layering round (grilling with the design lenses): TOR-T12-Q33 to Q36; Q3's answer read back (fields: painted furrows
  along the crop rows, no sprinklers). Built: Synty's Meadow terrain textures as the ground's patterns (`npm run
  ground`, `look_c_textures.py --src-root` and `"spread": "source"`), repeats from Synty's `.terrainlayer` tile sizes
  times 0.85 (the farmers' drawn over real height), one pair of reads a picture and repeat with a turned second read;
  option (d) the only ground (`&ground` and the other styles out of the scene). Tests: the old mapping's test rewritten,
  2 added; on a scratch copy with `node_modules` linked, a wrong channel passed at first (the test followed `SAMPLE`),
  so a check against the spec was added and it failed; one read a pattern and no world scale failed; the control
  passed. `look_c_textures.py` with a missing texture exit 1 and no file. `npm test` 136 of 136; typecheck clean; level 6
  shot on the dev page, no console error (a planted error read back). No change under `src/sim/`, `src/bot/`,
  `src/race/`, `src/meta/`. The chat reached its quiet zone (260k) after the build. No helper started.
