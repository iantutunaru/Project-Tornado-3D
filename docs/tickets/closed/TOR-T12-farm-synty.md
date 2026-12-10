# TOR-T12 The Farm in Synty models: the kinds as models, the look, the goal and lift markers

**Model:** Opus, high effort. **Size:** 28 chats (TOR-T12-Q1, Q8, Q27, Q32, Q45, Q53, Q75, Q84, Q86; raised from 4 in chat 1, which built the conversion,
the check and the models in the game and reached its quiet zone before sheet 1's shots; to 6 in chat 2, which shot
sheet 1, took the picks and built them, and reached its quiet zone before the scenery was drawn; to 7 in chat 3, which
drew the scenery, found the Meadow trees too heavy and settled the trees, and reached its quiet zone before sheet 2; to 8
in chat 5, which built and shot look C and reached its quiet zone before the pick round; to 10 in chat 6, when the
user pulled in the ground's blending, TOR-T12-Q27; to 12 in chat 7, when the user pulled in the yard's layering after
Synty's demo scene, TOR-T12-Q32; to 15 in chat 9, when the user pulled in the re-laid roads, the greenery inside the
world and the cue scheme, TOR-T12-Q37 to Q45; to 16 in chat 10, which re-laid the lanes, ran the batch and a round on
the roads, and reached its quiet zone before the road sheet; to 17 in chat 11, which built and shot the road sheet and
reached its quiet zone before its pick round; to 19 in chat 12, when the user pulled in Synty's terrain under Synty's
roads, TOR-T12-Q49 to Q53; to 20 in chat 12, whose rounds took the chat: it reached its quiet zone before the build; to
21 in chat 16, which tuned the greenery, painted the wear and reached its quiet zone before Q34 and the sheet; to 23
in chat 20, whose phone round found the start and the textures too heavy for the phone; to 26 in chat 22, whose round 3
missed the frame bar by 1 to 2 fps and found the test server's http turning the phone's JIT off, TOR-T12-Q75; to 27
in chat 24, when the user pulled in the dressing's thinning and spots and the long frames after load, TOR-T12-Q82, Q84, Q85; to 28
in chat 26, round 5 and the close in chats of their own, TOR-T12-Q86):
(1) the conversion, the models in the game under plain light; (2) sheet 1 shot and picked (models, poses, scale,
scenery, turning, the city pack), the picks built into the game; (3) the scenery drawn, the sheet 2 round; (4) sheet 2
built and shot (the lights, looks A and B); (5) look C built and shot; (6) the sheet 2 pick, built, and the ground
sheet built; (7) the ground sheet shot and picked ((d), its textures reopened); (8) Synty's demo scene read, the terrain
textures at scale, the layering round; (9) the round on the gap to Synty's farm (roads, greenery, cues); (10) the lanes
re-laid, the batch; (11) the road sheet built and shot; (12) the road and terrain rounds; (13) Synty's terrain
(T1) built; (14) the terrain sheet shot and picked; (15) the pick built, the leftovers out; (16) the greenery tuned, the
wear painted; (17) Q34's props, the layering sheet and its pick; (18) that pick built; (19) sheet 3: the cues and the goal
marker; (20) the phone round; (21) the fresh read, the close.
**Depends on:** TOR-T10 (closed: the ten Farm rows, the patches, the ground tints). Chat 2 also on TOR-T13 (the
lighting set-ups for sheet 2). **Settles:** the Farm's 13 kinds drawn as Synty models at the sim's footprints, the
world's look (pick round 1's world half, TOR-Q19), the city pack, the goal marker and the lift cue, and the frame
bar met on the iPhone 13 with the real art.
**Touches:** `tools/` (the conversion and its checks, a line each in `tools/README.md`), `art/synty-converted/`
(git-ignored), `art/sheets/`, `src/view/` (`look.ts`, `scene.ts`, the model loading), `src/ui/` (the goal chips, if
the marker changes them), `vite.config.ts`, `package.json`, `tools/play_check.json`, `docs/sessions/`,
`art/references/README.md`, `docs/design/backlog.md`, this file, its row in `docs/tickets/README.md`; from chat 9 also
`src/sim/place.ts` and its tests (the lanes' routes and the things along them only, TOR-T12-Q38), the lanes' rule where
`docs/design/rules.md` and `docs/research/layout.md` word it, `docs/design/vision.md`, `docs/decisions/process.md`; from
chat 10 `src/sim/roads.ts` (the routes) and the `laneThings` field of `src/sim/levels.ts` (TOR-T12-Q48). Not
touched: the rest of `src/sim/`, `src/bot/`, `src/race/`, `src/meta/` (the balance stays as fitted, TOR-T12-Q4; checked by
the batch after the re-lay, Q39).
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
6c. **The roads** (TOR-T12-Q37 to Q39): the lanes re-laid at right angles around the plots, the plots unmoved, each
   level's count of lane things as before; `npm test` and the bite batch at 200 seeds on all ten levels, every band
   met or its numbers put to the user; the road sheet at phone size (painted roads beside Synty's road meshes, the
   main road and its branches, the fan ends, the track across each plot type); the user picks, the pick is built.
   From chat 12 (TOR-T12-Q49 to Q61): Synty's terrain (T1) built under Synty's road pieces, every ground piece on the
   Farm atlas and merged into chunks; the terrain sheet at phone size shows it beside A on today's ground, level 6 at
   steps 3, 1 and 5 with each panel's draw calls and triangles; the user picks, the pick is built and the other ground
   and road code comes out.
6d. **The layering and the greenery** (TOR-T12-Q33 to Q36, Q40, Q42): built behind `&dress=0|1|2`, shown on a sheet
   with each density's triangle count; the user picks, the pick is built.
7. **Sheet 3** (chat 3): 2 to 4 options each for the goal marker and the lift cue on the picked look, with a shot
   at size step 5 beside the silo (the backlog's check for "liftable things read as liftable"). The user picks.
   One lift cue candidate comes from TOR-T13-Q6: things the beam can lift now get a little more light or warmth
   than the rest. From chat 9 the lift cue is TOR-T12-Q41's scheme: the options are looks for "can lift now" on
   everything in view; the sheet also shows the yellow "too big yet" with the wobble, the plants' sway and the grey
   flicker on a fixed prop (Q43), and the step 5 shot has a tree in it.
8. **The phone round** (chat 4): the frame bar (TOR-Q06) on the iPhone 13 in Safari and Chrome on level 6, the
   time to playable and the build's size; a `guided-session` checklist, checked by `round-checker` first.
9. **Close** by the ticket rules: the fresh read of the diff, the usage table, the hand-over.

## User steps

- Pick on sheet 1, sheet 2 and sheet 3 (on the PC).
- Pick on the road sheet and on the layering and greenery sheet (on the PC; chats 10 to 12).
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
| TOR-T12-Q37 | **Roads are drawn in two classes, and carry on across a plot as that plot's own track** (2026-12-09, chat 9, the user: "our roads go under plots, but should transition into a different type of road and back"; the user's "C"): a wide gravel main road from the start to the farmstead (to the farthest plot on a level without one), narrower dirt branches off it, each ending in a soft fan at its yard, as Synty's demo scene lays them (one gravel road, dirt branches at T pieces, `SM_Env_Road_Dirt_End` at the yards; no road crosses a plot there); where a lane still crosses a plot it becomes a trodden path between the crop rows (a field), wheel ruts (a yard, a machine yard), worn grass or stepping stones (a house plot), nothing on the court's cobbles, and the lane again on the far side. The roads' look, painted or Synty's road meshes (the user: "can we use Synty's ground/road meshes"; 257 to 435 triangles a piece of 7 to 12 m, `tools/tri_count.py`), is picked on the road sheet. Measured before: 22 to 57% of a level's lane length lay under a plot (`tools/lanes_under.ts`). Pillar 2; Schell #61 Virtual Interface, ch. 15; Sellers ch. 4, "Internal State". Not taken: the tracks alone; the two classes alone. |
| TOR-T12-Q38 | **The lanes are re-laid at right angles around the plots, in the sim** (2026-12-09, chat 9, the user's "B"), so Synty's corners and T pieces fit as built. Read back to the user: the plots stay where they are; only the lanes' routes change, and the buckets, farmers and carts along them move with them. `src/sim/place.ts` joins this ticket's files, which changes TOR-T12-Q4's "nothing in the sim changes" for the lanes and TOR-T12-Q30's "re-laying the lanes is outside this ticket". Read in chat 9: only `place.ts` and `src/view/` read the lanes (no line in `src/bot/`, `src/race/`, `src/meta/` or `src/main.ts` names them). Where no gap between plots is wide enough for a road, the lane crosses that plot with Q37's track. Pillar 2 (roads that read as planned), against Pillar 3 (the fitted clocks, Q39); Sellers ch. 4, "Internal State". Not taken: drawn only, the lanes at any angle with Synty's straight pieces stretched along them (the recommendation). |
| TOR-T12-Q39 | **After the re-lay each level keeps its number of lane things**, spread along the new routes (2026-12-09, chat 9, the user's "B"); then the bite batch runs on all ten levels at 200 seeds. If a band misses, its numbers go to the user, who chooses between a refit and drawn-only roads for that level. Why: right-angle routes are longer, and a thing every 5 m would add things and meter. Pillar 3; Sellers ch. 4, "Internal State". Not taken: a thing every 5 m with a refit; a miss falling back by itself. |
| TOR-T12-Q40 | **Plants and rocks stand inside the world and are never lifted** (2026-12-09, chat 9, the user: "not enough shrubbery, 3D grass, loose trees, rocks, etc."; "trees, rocks and shrubbery can either be highlighted or just sway a bit to react to the beam, but not be picked up"), which replaces TOR-T12-Q7's "trees and big rocks past the edge" and widens Q14's cover: 3D grass, grass bushes, flowers, fruit and plain trees, rocks and stumps. Rules: greens and stone greys only; trees behind and between plots, never on a lane or before a plot's front, where the tilted camera would hide small things; low leaf plants on a field's ridges only if the pumpkins still read on the sheet. Candidates counted (`tools/tri_count.py`): Farm fruit trees 484 to 1,044 triangles, Farm plain trees 266 to 598, Meadow tall and medium grass clumps 6, `SM_Env_Grass_Bush_01` 78, `SM_Generic_Grass_Patch` 42 to 602, Meadow rocks 28 to 196, a stump 168; too heavy: Meadow bushes (2,276 to 5,894), Meadow trees (7,500 and up), `SM_Env_Tree_Large_01` (4,450). Synty's demo within 12 m of a building, a 100 m2: 0.9 grass patches, 0.7 flowers, 0.2 trees (`tools/synty_demo/near_buildings.py`); the scene holds 406 trees, 312 of them fruit trees, and no rock model but pebbles. The density is picked on the sheet, behind `&dress` (Q36). Watch in the manual test: does a player fly to a tree to lift it. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Rogers lvl 6, fading occluders; against it Sellers ch. 8, "Providing Feedback" (scenery gets read as meaning), answered by Q41. Not taken: Q7 kept; trees and bushes as liftable kinds (the backlog). |
| TOR-T12-Q41 | **The cues, by when the player needs them** (2026-12-09, chat 9, the user's "B", from the user's idea: "highlight objects that can be picked up green, those that can't be picked up red. and those that are bigger and can't be picked up yellow", "only under the beam"): (1) what the beam can lift now is marked on everything in view, before the beam arrives, and changes at each size step (its look, brighter and warmer or a soft outline, is picked on sheet 3; TOR-T13-Q6's candidate is one); (2) a thing too big yet turns yellow under the beam, with the wobble the view already has; (3) plants and rocks get no colour: they bend and rustle in the beam and stay; (4) no red, and no green under the beam. Why: a lift is instant (a thing rises once its centre is inside the beam, `src/sim/tuning.ts`), so green would flash on a thing already rising; with clocks of 15 to 35 s the costly mistake is the flight to a thing that will not lift (player 1's silo, TOR-T04-Q32); red would flicker wherever the beam crosses greenery and reads as damage. Pillar 2, and Pillar 1 for the unlock at each step; Schell #66 Channels and Dimensions, ch. 15 (motion backs colour); Sellers ch. 8, "Providing Feedback". Not taken: green, yellow and red under the beam only; this scheme with green under the beam added. |
| TOR-T12-Q42 | **Fixed things stand loose as scenery; containers and bales only in the buildings' clusters** (2026-12-09, chat 9, the user's "B"): the well, troughs, power poles, signposts, the mailbox and benches stand in the yards, shake under the beam and hold; barrels, hay bales and sacks appear only joined to a building and lift with it (TOR-T12-Q34 stands for them). Why: "dug in or bolted down" is a rule a player can guess; "this barrel no, that crate yes" is not. Pillar 2; Sellers ch. 4, "Internal State"; Schell #62 Transparency, ch. 15. Not taken: every yard prop loose (the user's first answer, before the cues were split); Q34 alone. |
| TOR-T12-Q43 | **A fixed prop under the beam shows a dull grey flicker, as if scanned and dismissed** (2026-12-09, chat 9, the user's "B", decided without a sheet): in the fiction, "not on the collectors' list" (TOR-Q22). Its strength and length are tuned on sheet 3's shots. Pillar 2; Schell #67½ Metaphor, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: red (the user's idea: "red would mean that this object is not an interesting object for the collectors"; it reads as damage, and red against green is the pair colour-blind players most often confuse, general knowledge not checked here); three candidates side by side on sheet 3 (the recommendation). |
| TOR-T12-Q44 | **The phone check stays at the end** (2026-12-09, chat 9, the user's "B"; TOR-T12-Q36 stands): the dressing and the greenery are built behind `&dress=0|1|2` and stepped down in the phone round if the frame bar fails. Known when decided: the real art has not run on the phone; level 6 drew 412,162 triangles in 41 calls at its start view (the dev page's `info()`, one reading, chat 9) and 578k at worst (chat 3), against the 303k of TOR-T01's patch, the only point shown to meet the bar. No lens bites: a measurement question. Not taken: a 5 minute phone check with the first dressing sheet (the recommendation). |
| TOR-T12-Q45 | **The roads, the greenery and the cues are done now, in this ticket; the Size from 12 to 15** (2026-12-09, chat 9, the user: "now", "I agree"). Order: the lanes first, since the painted wear, the edge cover and the greenery are placed from them; the road sheet; the road pick built with chat 8's layering and the greenery, and their sheet; that pick built; sheet 3 with Q41's cues and the goal marker; the phone round; the fresh read and the close. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (sheet 3 is judged against the final ground and greenery). Not taken: the backlog. |
| TOR-T12-Q46 | **The main road is the trunk: every stretch of road that three or more plots are reached through, from the start out** (2026-12-09, chat 10, the user: "A"), on every level, in place of TOR-T12-Q37's "from the start to the farmstead (to the farthest plot on a level without one)". Why: the re-laid lanes put the farmstead's front 2 to 3 m above the start on levels 6 and 10, so Q37's main road was a stub there; the trunk is 166 of level 6's 438 m of road and 128 of level 10's 350 (level 1, three plots, has none). Pillar 2; Sellers ch. 4, "Internal State" (the wide road leads to where most of the farm is, on every level); Schell #66 Channels and Dimensions, ch. 15 (width carries it). Not taken: Q37 as written (a 3 m stub on the peaks); Q37 plus a drive from the world's edge into the farmstead. |
| TOR-T12-Q47 | **A gap of 2 m between footprints (rule 5's) is wide enough for a road** (2026-12-09, chat 10, the user: "A"): roads go round every plot, and on the ten levels no plot is crossed (the road inside a footprint is the 1 m at each plot's entrance); a 3 m strip squeezing through a 2 m gap reaches up to 1.5 m into the plots' outer margins, judged on the road sheet. Q37's tracks across plots stay for a plot with no way round; with none on the ten levels, the road sheet leaves them out. Pillar 2; TOR-T12-Q3 point 1; Schell #66, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: the whole 3 m clear (roads 14 to 35% longer on levels 6 and 10, 4 to 14% of the length across plots). |
| TOR-T12-Q48 | **Each level's lane things are a field of its row in the level table**, `laneThings` in `src/sim/levels.ts` (the counts by kind the straight lanes placed, TOR-T12-Q39), in place of `laneCart` (2026-12-09, chat 10, the user: "A"); the Touches line widened by that field. No lens bites: where data lives. Not taken: a table in `place.ts` keyed by level. |
| TOR-T12-Q49 | **The roads are B, Synty's road pieces, on Synty's terrain** (2026-12-09, chat 12, the user: "For synty roads to work, the terrain also has to be synty"; read back as B conditional on the terrain, "I agree"). The painted roads (A) stay only as a comparison panel on the terrain sheet, then come out of the game. Seen on the road sheet (`art/sheets/TOR-T12-roads.png`): Synty's flat pale pieces on the textured, tinted ground show a seam at every edge; Synty's demo lays them on ground of its own style with grass-edge strips over the joins. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (one art language); Sellers ch. 8, "Providing Feedback" (seams get read as meaning). Not taken: A. |
| TOR-T12-Q50 | **The terrain is T1, built the way Synty's demo builds it** (2026-12-09, chat 12, the user: "T1"): the painted ground comes out; Synty's grass slabs are the world's floor, grass-edge strips run along the roads, dirt skirts sit at the buildings, the plots take Synty's ground pieces. Read in chat 12: `Demo.unity` has no terrain; its ground is Farm meshes in the atlas's flat colours (`SM_Generic_Ground_Flat_01` 20 x 19 m, 555 triangles, 68 placed; `Ground_01` 5.5 m, 200, 37; `SM_Env_Dirt_Skirt_01` 6 m, 352, 178; `SM_Env_Dirt_Rows_*` 5 m, 364 to 469, 403; `SM_Env_Road_GrassEdge_01/02` 14.5 m, 69 to 74, 86; `tools/tri_count.py`). Replaces TOR-T12-Q28's painted borders and Q30's Meadow textures. What it costs: (d)'s soft blended borders; plot edges become Synty's mesh edges. Pillar 2; Schell #66, ch. 15; TOR-T12-Q3 point 1. Not taken: T2, Synty's flat colours on the painted ground; both on one sheet (the recommendation). |
| TOR-T12-Q51 | **The ground's colours are the Farm atlas's swatches through palette B's grade** (2026-12-09, chat 12, the user: "I agree"), the grade the models wear (TOR-T12-Q25), in place of today's tints and the Meadow textures: replaces TOR-T12-Q30 and Q31. The court stays dark (Q32) in the atlas's darkest stone swatch. Settles chat 11's two colour questions: the branches and the gravel road take Synty's own swatches, graded. Pillar 2; Schell #66, ch. 15 (ground and roads in one palette). Not taken: today's tints kept. |
| TOR-T12-Q52 | **Where a T or end piece is longer than its gap, it is shortened along its arms, never across** (2026-12-09, chat 12, the user: "I agree"), so plot edges stay clean and the pieces keep their width. Measured on the road sheet: at our widths (main 4 m, branches 3 m) the T arms and fan ends reach 1 to 2 m into plots across the 2 m gaps (TOR-T12-Q47). Synty's demo stretches its pieces only along their length. Pillar 2; Fullerton ch. 5, "Information Structure" (the plot's edge is information, the overlap clutter). Not taken: overlaps left with the plot edge drawn over them; fan ends left off where there is no room. |
| TOR-T12-Q53 | **The Size from 17 to 19** (2026-12-09, chat 12, the user: "I agree"): the terrain built and its sheet shot, then its pick round, before the layering. No lens bites: a process call. |
| TOR-T12-Q54 | **T1 is built with B's roads; the terrain sheet shows T1 beside A on today's ground; T2 is not built** (2026-12-09, chat 12, the read-back of "T1", the user: "yes"). No lens bites: a read-back. |
| TOR-T12-Q55 | **Fields: one Synty ridge under each crop row** (2026-12-09, chat 12, the user: "A"): a script cuts `SM_Env_Dirt_Rows_Center_01` into its five single ridges and lays one along each of the sim's crop rows, stretched along the row only, on Synty's dirt with the row-end pieces at the ends; every crop on a ridge. Measured in chat 12 (headless Blender, the highest vertex in 5 cm bins): the tile's 5 ridges stand 1.0 m apart and 0.2 m high; the sim's fields are 3 to 5 m deep with 2 to 4 rows 0.75 to 2.5 m apart (`src/sim/place.ts`, `field`), so tiles as they come put crops on ridges only by chance. Replaces TOR-T12-Q35's painted furrows; no sprinklers stays. Pillar 2; Sellers ch. 4, "Internal State"; Schell #66, ch. 15. Not taken: the tiles stretched over the field; a dirt patch with painted furrows. |
| TOR-T12-Q56 | **Plot edges: overlapping Synty patches cover each plot's rectangle with an organic edge inside the 1 m margin round its footprint** (2026-12-09, chat 12, the user: "A"); how far they reach is judged on the terrain sheet. Pillar 2; Schell #66, ch. 15; TOR-T12-Q3 point 4. Not taken: cut to the rectangle; patches inside it with grass-edge strips round it. |
| TOR-T12-Q57 | **The grass slabs' relief is flattened inside the world to about a fifth (0.1 m), the hills only past the world's edge** (2026-12-09, chat 12, the user: "A"). Measured: `SM_Generic_Ground_Flat_01` has 0.46 m of relief, the hills 2.5 to 2.7 m; a bucket's footprint radius is 0.35 m. Pillar 3, Pillar 2; Rogers lvl 6, "never lose a unit". Not taken: Synty's relief as it comes. |
| TOR-T12-Q58 | **Q33's painted dressing under T1** (2026-12-09, chat 12, the user: "I agree"): soil rings become Synty's dirt skirts, worn earth becomes dirt patches where people walk (door to road), the grass through the court's stones is dropped, the low cover along walls and road edges stays (Synty's grass patches and the grass-edge strips); the density is still picked on the layering sheet (`&dress`, Q36). Replaces Q33's painted parts. Pillar 2; Sellers ch. 4, "Internal State"; Schell #66, ch. 15. |
| TOR-T12-Q59 | **Every ground piece from another pack is recoloured onto the Farm atlas by moving its UVs to Farm swatches** (2026-12-09, chat 12, the user: "Or we can recolor the pieces to use our Atlas to save space?"): no second atlas, palette B's grade applies, and all ground shares one material. Measured in chat 12 (each face's UV extent in atlas pixels, headless Blender): Town's `SM_Env_PathBlock_01`, `Path_01`, `Concrete_Base_01`, City's `SM_Env_Path_Straight_01` and the Farm's dirt, concrete base, row tile and grass slab are 100% flat (every face's UV on one point, 0 to 0.5 px; 1 to 4 colours a piece); the control, the Farm's gravel road piece, 0% flat (faces up to 98 px, its stripes). A first check that sampled colours passed its noise control and was dropped. Pillar 2; `frame-budget` (one material, so merging, Q61). Not taken: a second atlas a borrowed pack (Town 2048 px, 343 KB; about a draw call). |
| TOR-T12-Q60 | **The plots' ground** (2026-12-09, chat 12, the user: "yes" to both, after "see city pack?" and the contact sheet `art/sheets/TOR-T12-ground-pieces.png`, 16 pieces from the Farm, City, Town, Generic and Mini City packs; no pack holds a gravel or cobble ground piece): yards, the machine yard and greenhouse rows on the Farm's dirt pieces, each plot type on its own Farm swatch (yards grey, the machine yard dark brown, greenhouse rows light tan); the house plot on grass with Town's stepping path from door to road; **the court on Town's paving blocks in the Farm atlas's darkest stone swatch** (fallback the Farm's concrete base). Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (colour carries the plot type); Fullerton ch. 5, "Information Structure"; TOR-T12-Q32. Not taken: Generic's big dirt for the yards; City or Town paving for the yards; City's flagstone path or the concrete base for the court; Mini City's tiles (its chunkier style, Q17's town). |
| TOR-T12-Q61 | **The ground, roads included, is merged into square chunks of about 35 m, one draw a chunk** (2026-12-09, chat 12, the user: "a", after asking whether fusing the ground into one mesh helps the frame rate); liftable things stay separate. Level 6 (140 m a side) gets 16 chunks; a chunk wholly off screen is skipped, which one mesh for the whole ground would not allow. Merging changes the draw calls only: triangles (about 27k for level 6's slabs) and overdraw stay; draw calls are not shown to be the phone's limit (TOR-T01's patch met the bar at 488 draws), so the phone round measures it against one instanced mesh a model. Pillar 3; `frame-budget`; `docs/research/mobile-3d.md`, static scenery joined per chunk. Not taken: one mesh; one instanced mesh a model, as the roads are drawn now. |
| TOR-T12-Q62 | **The ground is A, the painted ground with the painted roads** (2026-12-09, chat 14, the user's pick after playing both on level 6 in the browser: "paint is actually looking better, and leaves more space for trees, grass and shrubbery"; read back as "Synty's terrain T1 and Synty's road pieces come out of the game, the ground keeps today's tints", the user: "A"). Replaces TOR-T12-Q49 (Synty's road pieces), Q50 (T1), Q51 (the ground in the atlas's swatches), so Q30's Meadow textures and Q31's tints stand again; Q52 and Q54 to Q61 lapse with T1, and Q58's dressing goes back to Q33's painted form. Seen on the terrain sheet (`art/sheets/TOR-T12-terrain.png`, level 6 at steps 3, 1 and 5): T1 drew 121k to 163k more triangles a view than A (step 5: 765k against 602k; `info()`, one reading each), its junctions carried Synty's dark drip splotches, its grass-edge strips lost their height and read as pale bands, and its house plots no longer showed as plots. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; TOR-T12-Q3 point 1. Not taken: T1 (the recommendation). |
| TOR-T12-Q63 | **Fields get furrows painted flat into the soil along their own crop rows** (2026-12-09, chat 14, the user: "A"), as TOR-T12-Q35 first set and Q55 replaced for T1: one furrow line between and beside the sim's crop rows, every crop on a ridge, paint only, no triangles; no sprinklers (Q35). Pillar 2; Fullerton ch. 5, "Information Structure"; TOR-T12-Q3 point 4. Not taken: plain soil. |
| TOR-T12-Q64 | **Next, in order: option (d)'s leftovers out, then the layering and greenery on A** (Q34, Q36, Q40, Q42, Q33's painted dressing) **and their sheet, then sheet 3** (2026-12-09, chat 14, the user: "A"). Why: sheet 3's cues are judged against the final ground and greenery (Q45). Pillar 2; Schell #66, ch. 15. Not taken: sheet 3 before the greenery. |
| TOR-T12-Q65 | **Synty's terrain and road pieces come out of the code and the bundle** (2026-12-09, chat 14, the user: "A"): `terrain.ts`, `roadPieces.ts` and their tests, the `&terrain=` and `&roads=` switches, the Town pack, the road role and the ground role in `tools/synty_models.json`, the bundle rebuilt and checked; git keeps the history, and the measuring tools stay (`swatch_check.py`, `uv_points.py`, `ground_shots.py`, `tri_count.py`, `synty_demo/`). No lens bites: code health. Not taken: kept behind their switches, unused. |
| TOR-T12-Q66 | **The 22 untracked files under `art/generated/ground_r1/` and `ground_seam/` are deleted** (2026-12-09, chat 14, the user: "agreed"): chat 7's spare ground textures and seam masks, in no commit, read by nothing. No lens bites. |
| TOR-T12-Q67 | **The dressing's default is `&dress=2`, Synty's density near buildings** (2026-12-09, chat 18, the user: "2", on `art/sheets/TOR-T12-layering.png`); the switch stays for the phone round (Q44), so nothing is built. Level 6 at 390 by 844: step 3, dress 1 against 2: 102 against 106 calls, 548k against 608k triangles; step 1: 45 against 46, 388k against 393k (`info()`, chat 17). Pillar 2; Schell #66 Channels and Dimensions, ch. 15; against it Sellers ch. 8, "Providing Feedback", watched in the manual test (a flight to a tree). Not taken: 1 (half the greenery and tufts); 0 (none). |
| TOR-T12-Q68 | **The props joined into the buildings stay as built** (2026-12-09, chat 18, the user: "A", on `art/sheets/TOR-T12-props.png`): the barn's bales and barrels, the farmhouse's bench, rocking chair, wood stack and half barrel, the outhouse's hayfork, sack and spade, the greenhouse's bin, sacks, pots, toolbox and spade, the silo pair's sacks and barrel (TOR-T12-Q34). Whether they still read at size step 5 is checked on sheet 3's step 5 shot. Pillar 2; Sellers ch. 4, "Internal State"; against it Sellers ch. 8, "Providing Feedback". Not taken: the greenhouse's props out; another change. |
| TOR-T12-Q69 | **The lift cue is warm**: what the beam can lift now is drawn brighter and warmer (2026-12-09, chat 19, the user: "Warm", on `art/sheets/TOR-T12-sheet3.png` reshot once the glow reached the screen; `WARM` 1.2, 1.14, 1.0). What it costs, seen on the sheet: each liftable kind loses some of its own colour (red tractors read orange, farmers yellow) and a bucket on the sand road fades toward it; no draw call or triangle is added (level 6, step 3: 114 calls, 632,142 triangles at 390 by 844, one `info()` reading). Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: outline (the recommendation: keeps colour, but 875,193 triangles at that view, +38%, and 1,268,209 at level 10's step 5 against 937,258); pulse (motion everywhere, Schell #64's caution); none. |
| TOR-T12-Q70 | **At the last size step the lift cue is dropped**, since everything can be lifted then and a mark on everything says nothing (2026-12-09, chat 19, the user: "B"); `cueMarks` in `src/view/cues.ts`. Changes TOR-T12-Q41 point 1's "at every size step". Pillar 2; Fullerton ch. 5, "Information Structure"; Sellers ch. 8, "Providing Feedback". Not taken: the cue on everything at step 5, as Q41 had it. |
| TOR-T12-Q71 | **The goal marker is the pillar**: a soft column of light rising from each goal thing, on every level (2026-12-09, chat 19, the user: "pillar", on `art/sheets/TOR-T12-sheet3-goals.png`). Seen there: it marks level 6's barn clearly and level 1's farmers well; on level 3 (12 crops, 8 fences) it makes a forest of light over the fields, watched in the manual test. Pillar 2; Rogers lvl 6, "the camera points at the goal"; Schell #66, ch. 15. Not taken: the ring with a pillar on landmark goals only (the recommendation: the ring stays clean on many small things); the ring (half hidden under the barn's roof); the pin (white cards that cover the crops on level 3). |
| TOR-T12-Q72 | **The too-big yellow, the plants' sway and the grey flicker stay as tuned** (2026-12-09, chat 19, the user: "I agree, looks good", after the live links): the yellow `TOO_BIG` 1.5, 1.42, 0.55, held 0.6 s and faded over 0.25 s; the flicker 0.55 s, three blinks toward a cool grey; the sway 0.22 rad at 2.2 Hz, trees stiffer than grass. Settles Q43's tuning. Pillar 2; Sellers ch. 8, "Providing Feedback" (the full state change, too big yet, loud; "not on the list" brief). |
| TOR-T12-Q73 | **No texture in the game's bundle is over 2048 on a side** (2026-12-10, chat 21, the user: "I agree", on `art/sheets/TOR-T12-textures.png` and its 3x crops): the two 4096 Meadow atlases are halved when the bundle is built (`GAME_MAX_TEXTURE` in `tools/synty_build.py`, checked by `tools/bundle_check.ts`). Measured on level 6: video memory 273 MB as before, 145 MB at 2048, 49 MB at 1024 (`__game.textures()`); the 2048 panels differ from today's in 27 to 45 pixels of 1.3 million, the bundle 11.21 MB to about 9.13 MB. Whether 145 MB keeps the iPhone's WebGL context is measured in round 3. Pillar 2 (the look stays as picked); otherwise technical, no lens bites. Not taken: 1024 (49 MB, but the bush under the trees darker and denser in the crops); as now; KTX2 (an encoder to download and a sheet of its own; the next step with 1024 if 2048 still loses the context). |
| TOR-T12-Q74 | **The load bar is Sushi Parade's** (2026-12-10, chat 21, the user: "same as Sushi Parade reqs", read back and confirmed): playable within about 3 s means a cold load to the first tap on the iPhone 13 on Wi-Fi; the slowed-phone 4G stand-in (`load_check.mjs`, CPU 4x) and the download size go in the README as numbers, not bars; no loading bar is added. Settles what TOR-Q06's "about 3 s" measures on. Technical; the vision's target player (leaves if it does not play at once) is why the time is reported. Not taken: good 4G (about 20 Mbps) as the bar; the 4G stand-in as the bar; a loading bar. |
| TOR-T12-Q75 | **Round 4 runs over https on the PC's preview server**, with a self-signed certificate made locally; its first rows are today's picture on levels 6 and 10, then one GPU switch a row (pixel ratio 1.5, no antialiasing, no grass and flowers, light L1, rings for pillars) (2026-12-10, chat 22, the user: "Yes, option A"). Why: round 3's JIT probe read 59 to 75 ms in every load, and a WebKit bug closed as intended (https://bugs.webkit.org/show_bug.cgi?id=324968, read by a web-fetch helper) says iOS 27 runs scripts without the JIT on non-secure http pages, as the round's `http://192.168.10.18` is; itch.io serves https. The probe in round 4's first row shows whether the JIT runs behind the certificate warning; if not, the fallback is Safari's "Enable EnhancedSecurity Heuristics" flag turned off for the round by the user. Technical; no lens bites. Not taken: the flag first (a protection off on the phone while it lasts; Chrome on iOS may not follow it). The fix list's Q1 (the frame rate) is folded into this round; Q2 and Q3 (the pillars) stay open; Q4 (the 5 s retry freeze) waits on the round, since it comes from the missing JIT. Round 4 dropped its rings row: level 10 has one goal thing (round check 1's finding, chat 22; logged in chat 24). |
| TOR-T12-Q76 | **The phone gets https from the PC through a local certificate authority the phone is told to trust**: `tools/lan_cert.sh` makes the authority and the server certificate it signs, and deletes the authority's private key at once, so the authority can sign nothing else; the user installs the authority's certificate on the iPhone as a profile (from `/lan-ca.cer` on the http preview) and switches on full trust, once; a new Wi-Fi address or an expired certificate (90 days) means a new profile; the profile is removed at the project's end (2026-12-10, chat 23, the user: "Q1 - A"). Why: round 4 stopped on "the network connection was lost"; in WebKit's source a failed https load, as with a certificate nobody vouches for, is retried as `http` on the same port, which the https port answers with nothing, and such a retry runs without the JIT anyway, so accepting a warning is no way through (`docs/research/phone-https.md`, sections 3 and 4). A keeps the round on the same Wi-Fi path as rounds 1 to 3, with no outside service and no VPN on the phone during a frame-rate measurement. Technical; no lens bites. Not taken: B Tailscale Serve (the machine's and the network's names published in the public certificate ledger for good, a VPN on while measuring; the second choice if A fails on the phone), C a public tunnel (the build and the round receiver reachable from the internet), D Safari's flag off over http (a protection off, a set-up no player has; the last resort, Q75). |
| TOR-T12-Q77 | **The pillars' crowding goes to a sheet at phone size with A and B, today's pillar the reference panel** (2026-12-10, chat 24, the user: "A + B", read back and confirmed): level 3 and level 10 at size steps 1 and 5; **A** a pillar on every goal thing, fitted to the model's base, about 25% fainter and with Q78's gradient; **B** a flat ring on the ground under goal things of classes 1 to 3 and A's pillar on classes 4 and 5. Why: round 3's R9, "crowd" on level 3 (12 crops, 8 fences); R10, the silo's pillar still seen at the biggest size, "ill fitted" to the base. Today the pillar is 0.75 of the class's footprint radius wide, strength 0.55, full at the foot to nothing at the top (`src/view/scene.ts` `placeMarks`, `src/view/cueMeshes.ts`). Pillar 2; Sellers ch. 8, "Providing Feedback" (cut parts when the screen is overloaded); Rogers lvl 6, "the camera points at the goal"; Schell #66 Channels and Dimensions, ch. 15. Not taken: a pick from a description without a sheet. |
| TOR-T12-Q78 | **The pillar's light rises up it: about 25% at the foot to full at the top, and the whole about 25% fainter** (strength about 0.41 for 0.55) (2026-12-10, chat 24, the user: "glowing from low to high strength", read back as rising with height, not a pulse over time, and confirmed). Reads the user's round 3 R10 note. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (the brightest part pokes above roofs, where it is found from afar). Not taken: full at the foot to 25% at the top (the recommendation: the brightest part on the thing it marks); a pulse (motion on many things at once, as Q69 turned down for the lift cue). |
| TOR-T12-Q79 | **The level waits for the farm's models**: the sim, the clock and the bot do not move, and the page is not marked playable, until the models are in and built (2026-12-10, chat 24, the user: "A"). Why: round 4's R2 on the phone with the JIT running (https): the empty level was ready at 0.3 to 0.7 s and the models at 0.7 to 1.2 s; the test bot lifted a thing in that gap, the scene's lift animation read a model slot not yet made (`place` in `src/view/scene.ts`), and the error stopped the frame loop in all six loads, Safari and Chrome ("still gets stuck after loading the page"). Over http without the JIT the models always came first, and on the PC at once, so no earlier round or headless run met it. Costs about half a second of a still saucer over bare ground on the first load; a retry or the next level builds at once. Pillar 3 (every fail has a cause the player can see); Sellers ch. 8, "Providing Feedback"; Pillar 2. Not taken: B, the level runs at once and a lift before the models is not animated. |
| TOR-T12-Q80 | **Round 4 runs again from R2 in this chat, once Q79 is built** (2026-12-10, chat 24, the user: "here"); R1 (the authority, installed) stays done; the pillar sheet (Q77, Q78) goes to the next chat, since this is the chat's second round. Technical; no lens bites. |
| TOR-T12-Q81 | **The retry freeze's planned fix is dropped** (keep the built level for a retry; the hand-over's Q4) (2026-12-10, chat 24, the user: "Q2 - A"). Why: round 4's second run with the JIT (https): from `Level N done!` to the next try 1.6 to 1.7 s, against round 3's freeze of about 5.2 s; over http (R9) still 5.4 s, so the freeze came from the JIT being off, and itch.io serves the game over https. The restart's one long frame (128 to 192 ms) goes to Q82. Pillar 3 (retry is one tap); Fullerton ch. 11, "Fun Killers". Not taken: building it anyway (it would also cover plain http, where no player plays). |
| TOR-T12-Q82 | **The long frames after load and at the restart are fixed in this ticket, in the next chat with Q1's build** (2026-12-10, chat 24, the user: "Q3 - A", on R10: "still odd micro-stutters and FPS drops during play, especially after load"). Measured in round 4's second run: the frame that builds the models (215 to 322 ms of the game's work), then one of 228 to 337 ms with 1 to 2 ms of it (the first draw, shaders and textures [I]), one of about 105 ms at the first lift near 6.8 s, and one of 128 to 192 ms at each restart. The fix to try: the first full draw done behind the load bar, so the shaders and textures are ready before the level is playable, and the restart's frame looked at; measured with the same rows. Cost: part of a chat [I]. Pillar 1; Sellers ch. 8, "Providing Feedback" (a response loses its cause after about 250 ms). Not taken: the backlog. |
| TOR-T12-Q83 | **The light L1 (flat, no soft shadows) goes on a sheet against today's L2r, beside the pillar sheet in the next chat** (2026-12-10, chat 24, the user: "Q4 - A", after R7: "might actually look better without soft shadows"): the same spots on levels 3 and 10. Round 4's R7 (L1, level 10): 1 of 2 levels after the first met the frame bar (57.9, 59.0), 6% of frames over 20 ms against R3's 9%, and no 228 to 337 ms frame after the build. Pillar 2; Sellers ch. 4, "Mental Load and the Interactivity Budget". Not taken: keeping L2r without a look. |
| TOR-T12-Q84 | **The frame bar is reached through the dressing, both ways at once from the start: the dressing thins out as the camera pulls back, and there is less of it everywhere** (TOR-T12-Q67's `&dress=2` reopened for a lower density) (2026-12-10, chat 24, the user: "Q1 - A + B", read back as a sheet to pick from and corrected: "No, both together from get go"); built together in the next chat, shown on a sheet at steps 1 and 5 against today's, then measured on the phone. Why: round 4's second run, R6 without the dressing met the bar on 3 of 3 levels (59.5) with 0.4% of frames over 20 ms, against R3's 0 of 2 (57.3) and 9%; the slow frames grow from 1 to 3% in a try's first 15 s to 14 to 20% after, as the tornado grows and the camera pulls back; the game's own work stays at 2 to 3 ms a frame. Fallback if short: no anti-aliasing or pixel ratio 1.5 (R5, R4: 2 of 3 levels). Pillar 1; Schell #21 Flow, ch. 10; Fullerton ch. 11, "Fun Killers". Not taken: softening every frame first (C), a lower bar (D). |
| TOR-T12-Q85 | **As the low dressing fades with the camera pulling back, a painted spot on the ground takes its place; the trees stay models, only thinned** (2026-12-10, chat 24, the user: "Q5 - C", after asking for "spots under the 3D assets" with "either sprite or texture replacements" when zoomed out): tufts, flowers and small bushes each leave a soft patch in the plant's colour with a darker middle, painted into the ground shader's masks (`src/view/groundPaint.ts`), so the wide view keeps its pattern with no extra draws; trees, few and tall in groves, stay 3D under Q84's thinning. On Q84's sheet at steps 1 and 5 against today's, then on the phone. Unknown: whether the masks have a spare channel or need one more texture. Pillar 1; Sellers ch. 8, "Providing Feedback" (cut parts when the screen is overloaded); Schell #21 Flow, ch. 10. Not taken: spots alone with the trees too (A); sprites rendered from the Synty bushes (B: a see-through quad still filled by the GPU, where R4 showed the drawn pixels cost; flat as the camera moves); B only if the sheet shows the spots too flat. |
| TOR-T12-Q86 | **The Size from 27 to 28** (2026-12-10, chat 26, the user: "agreed"): chat 26 the sheet, its picks built as the defaults; chat 27 round 5 on the phone; chat 28 the fresh read and the close. No lens bites: a process call. Not taken: round 5 and the close in one chat. |
| TOR-T12-Q87 | **The dressing thinned is the default** (`&thin=1`, TOR-T12-Q84; `&thin=0` for today's) (2026-12-10, chat 26, the user: "yes, agreed", on `art/sheets/TOR-T12-thin.png`). Measured at 390 by 844, one `info()` reading each on the build: level 10 at step 5 814k triangles and 230 calls against 462k and 120; level 3 at step 5 415k and 136 against 309k and 88; at step 1, level 10 427k against 382k, level 3 230k against 189k. The PC's frame profile (`frame_profile.mjs --gpu`, level 10, mid bot) told them apart in nothing: both at the screen's 170 fps. Pillar 1; Sellers ch. 8, "Providing Feedback"; Schell #66 Channels and Dimensions, ch. 15. Not taken: today's density. |
| TOR-T12-Q88 | **The spots are flat: no darker middle** (`SPOT.dark` 0, in place of TOR-T12-Q85's darker middle) (2026-12-10, chat 26, the user: "agreed", on `art/sheets/TOR-T12-spots-close.png`). Seen at step 3: with the middle 30% darker the spot's centre came out darker than the grass (#4c682b against #4e7531, a sunlit tuft #6d7c3e), so the spots read as dark blots, the read TOR-T12-Q14 took the dark ground cover out for; flat, #547230. Pillar 2; Fullerton ch. 5, "Information Structure"; Sellers ch. 8, "Providing Feedback". Not taken: the darker middle; no spots. |
| TOR-T12-Q89 | **The goal marker is B: a flat ring under goal things of classes 1 to 3, the fitted pillar (TOR-T12-Q77, Q78) on classes 4 and 5** (2026-12-10, chat 26, the user: "B", on `art/sheets/TOR-T12-pillars.png`), in place of TOR-T12-Q71's pillar on every goal thing. Seen: on level 3 at step 1 A's pillars stayed a forest and turned into flat blades on the fences (fitted to a long, thin model); B's rings left the fields readable; on level 10 A and B are the same (the silo is class 5). Pillar 2; Sellers ch. 8, "Providing Feedback" (cut parts when overloaded); Rogers lvl 6, "the camera points at the goal". Not taken: today's pillar; A. |
| TOR-T12-Q90 | **The light stays L2r** (2026-12-10, chat 26, the user: "agreed", on `art/sheets/TOR-T12-light.png` and `-light-close.png`); round 5 measures it with Q87's thinning, L1 the fallback if the frame bar still misses. Seen: L1 brighter and flatter, no blob shadows under crates, machines and the saucer; 13.6% of the pixels differ by more than 8 (`shot_diff.mjs`, level 10 step 1). Pillar 2; TOR-T12-Q3 point 3; Schell #66 Channels and Dimensions, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: L1 now. |
| TOR-T12-Q91 | **The ticket closes in chat 27, not a chat of its own** (2026-12-10, chat 27, the user: "I think we should close the ticket as the remaining things are better done over several tickets", then "Q1 - agreed"): the fresh read of the diff, the build's size, the usage table and the close in this chat; the Size stays 28 and the close writes "ran 27". Why: round 5 met the frame bar (`docs/sessions/TOR-T12-r5.md`, Results), and nothing is left to build in this ticket. No lens bites: a process call. Not taken: chat 28 as planned (it would read the ticket again first). |
| TOR-T12-Q92 | **The light with a shadow under the saucer only is a new ticket, TOR-T15** (2026-12-10, chat 27, the user: "Q2 - A", after round 5's R6: "soft shadows look the same under every object, which make reading the map harder as even fences have the same soft shadow as a tractor ... only UFO should keep either a soft shadow or have a light shadow"): a sheet at phone size (levels 3 and 10, steps 1 and 5) of L1 with the saucer's soft blob, L1 with a fainter one, and today's L2r; the user picks, the pick is built and measured in the next phone round. About 1 chat. Round 5's R6 (L1): 5 of 5 levels after the first at 59.9. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (a channel that is the same under everything carries nothing); Sellers ch. 8, "Providing Feedback" (cut parts when overloaded); the other side, a shadow sets a thing on the ground, so the sheet shows step 5. Not taken: a backlog line only (B). |
| TOR-T12-Q93 | **The light stays L2r until TOR-T15** (2026-12-10, chat 27, the user: "Q3 - A"): no switch to L1 now, which would also drop the saucer's blob the user wants kept. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: L1 now (B). |
| TOR-T12-Q94 | **The jagged, PSP-era look is a backlog line** (2026-12-10, chat 27, the user: "Q4 - A", after round 5's R7: "I don't mind the jagged edges give like a PSP-era vibe, so might actually lean into that look more as an experiment"): a sheet at phone size of today's look, no anti-aliasing, and a lower drawing resolution with crisp pixels, judged on whether thin things still read while the camera moves; about 1 chat when pulled in. Round 5's R7 (`aa=0`): 59.9 to 60.0 against R2's 59.4 to 59.7. Pillar 2 (a risk to it: jagged thin edges flicker as the camera moves [I]); Sellers ch. 8, "Providing Feedback"; the vision's rule for a feature that serves no pillar. Not taken: a ticket now (B). |

## Handoff

Done (2026-12-10, chat 27; TOR-T12-Q91: closed in chat 27, ran 27 of 28 chats). Every Done when is met: the frame bar
on the iPhone 13 in Safari and Chrome on levels 6 and 10 (round 5, `docs/sessions/TOR-T12-r5.md`, Results), the time to
playable 1.2 to 2.1 s, the build 10.8 MB raw, 5.4 MB gzip on the game page (`build_size.mjs dist`). What this ticket
left goes on elsewhere: the saucer-only shadow light as TOR-T15 (Q92; L2r until then, Q93), the jagged look in the
backlog (Q94), the build script's unused terrain paths in the tickets index's Notes. The phone still holds the local
authority (Q76): TOR-T15's phone round can use it; remove it after (Settings, General, VPN & Device Management).

**Model:** Opus, high effort.
`Read docs/tickets/closed/TOR-T15-saucer-shadow-light.md and do it.`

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
- **2026-12-09, chat 9** (on Fable at the user's ask in the chat, "Let's do it on Fable for better critical evaluation";
  the header's model stays Opus): the user's three points ("our roads go under plots, but should transition into a
  different type of road and back"; "not enough details, so the levels still read as low effort"; "not enough shrubbery,
  3D grass, loose trees, rocks, etc."). Skills run: grilling, `design-lenses`, `frame-budget`, `browser-game-kit`. Read
  and measured before the round: level 6 on the dev page at phone size (each lane stops at a field's edge and comes out
  on the far side; `info()` 412,162 triangles, 41 calls at the start view, one reading); the lane length under plots
  (`tools/lanes_under.ts`: 22% on level 1 to 57% on level 10, one lane checked by hand); Synty's demo scene parsed again
  (8,403 instances): 33 road pieces besides grass edges and pebbles (a gravel road along z = 65, dirt branches at three
  T pieces, three dirt ends at yards), 406 trees (312 fruit trees, 89 tree patches, 5 large), 493 grass patches, no rock
  model but pebbles; the counts near buildings (`tools/synty_demo/near_buildings.py`, matching chat 8's at 12 m); 43
  candidate models' triangles in headless Blender (`tools/tri_count.py`; shown on two models of known count, 598 and
  280, and on a missing file, an error row). Three rounds (grilling with the design lenses): TOR-T12-Q37 to Q45 and
  TOR-Q22; the user's "Q8" given twice was read back and Q9 asked again; in the first round the chat told the user
  "about 290" fruit trees, the count is 312. Nothing in the game changed; the three scripts saved in `tools/`. No helper
  started.
- **2026-12-09, chat 10:** model Opus 5.5 and effort high, as the header. Read `place.ts` and the lanes' readers (only
  `place.ts` and `src/view/` read them, as chat 9 found). Before: the old lane things counted per level on a copy of
  `place.ts` in the scratch folder (its patch things matched the real file's), 2 (level 1) to 27 (level 10); the bite
  batch at 200 seeds on today's lanes, all 27 targets met (levels 4 to 6 took 98 s). Built `src/sim/roads.ts` (grid
  A*, whole-metre points, a corner 4 m, a metre inside a plot 6 m) and the lane things spread along the roads; seen
  from above on all ten levels (an SVG shot in the scratch folder, sent to the user): every run square, the plots and
  their things unchanged, each level's counts kept; the main road as Q37 worded it was a 2 to 3 m stub on levels 6 and
  10, and with a 2 m gap counted as room no plot was crossed; a 3 m clear gap measured for the question (roads 14 to
  35% longer on levels 6 and 10, 4 to 14% across plots). The round (grilling with the design lenses): TOR-T12-Q46 to
  Q48. Built the trunk classes (3 or more plots reached through a stretch), `laneThings` in the rows in place of
  `laneCart`, `Layout.laneFrom`, and `turn.ts` reading only a lane end inside a footprint as a door; rule 5's wording in
  `rules.md` and `layout.md`. Tests: `src/sim/roads.test.ts` (4) and a case in `turn.test.ts`; on scratch copies of
  `src/` each failed by its plant (plots crossed freely, no trunk, no counts, runs merged across turns, a door left out,
  lane things on any spot, the old door test); the first plants for the last two passed (spots inside plots all lie
  within 3 m of a door; the corner stood further off than the door) and were made to bite; a control copy passed.
  `npm test` 140 of 140, typecheck clean. Lane length under plots 3 to 4%, the stubs only (22 to 57% before). The
  batch after: all 27 targets met; the largest moves in the no-upgrade cells (level 7 low 72 to 86%, level 10 high 54
  to 66%, level 6 low 5 to 12%), the expected-upgrade cells within 4 points; levels 4 to 6 took 114 s. A layout takes
  up to 28 ms (level 6, warm). The chat reached its quiet zone (260k) while the batch ran; the road sheet goes to chat
  11, the Size to 16. No helper started.
- **2026-12-09, chat 11:** model Opus 5.5 and effort high, as the header. Read the road and ground code; Synty's ten road
  pieces read in headless Blender (a scratch script dumped their triangles, drawn from above; sections across each
  piece for its widths and where its roads meet). The user, mid-chat: "for fitting also see how Synty did it in their
  farm scene, so we can avoid seams between tiles": the demo's road instances read from chat 8's `instances.json`
  (one stretched straight a run, half-piece overlaps, full-size junctions, small lifts, pebbles over joints, sunk grass
  edges), and the pieces laid that way. Built: the 12 road pieces in the bundle (role `road`, Synty's pivot, full
  light; 38 models, 58,810 triangles, 10.1 MB, its check PASS; their axes read from the GLB's accessors), `roadPieces.ts`
  (Synty's style), the painted main road in a mask of its own with fans at the doors and a darker branch tint, cover
  kept off each road at its width, the `&roads=` switch. A first look drew the pieces with every normal up, which left
  Synty's swatch stripes flat; the normals are kept since. The sheet: `art/sheets/TOR-T12-roads.png` (6 shots by
  `shot.mjs` on the dev server, level 6 at steps 3, 1 and 5). Tests: `roadPieces.test.ts` (4) and 2 in
  `groundPaint.test.ts`; on scratch copies of `src/` each failed by its planted fault (a corner's arms, the T's crossing
  sign, no overlap, no fans, the main road at the lane's width); the overlap test first passed with no overlap (it read
  `OVERLAP` from the code it checked) and was made to bite; the first control failed for a file the copy lacked
  (`tools/ground_meadow.json`), then passed. `npm test` 146 of 146, typecheck clean. Level 6's step 3 view: painted 64
  calls, 471,907 triangles; Synty 74, 520,354 (`info()`, one reading each). No change under `src/sim/`, `src/bot/`,
  `src/race/`, `src/meta/`. The chat reached its quiet zone (260k) when the sheet was done; the pick round goes to chat
  12, the Size to 17. No helper started.
- **2026-12-09, chat 12:** model Opus 5.5 and effort high, as the header. The user's opening line, "For synty roads to
  work, the terrain also has to be synty". Read before the rounds: Synty's demo scene again (chat 8's `instances.json`):
  no terrain, its ground Farm meshes (slabs, skirts, row tiles, grass-edge strips, counts in Q50); 21 ground pieces'
  triangles and sizes by `tools/tri_count.py` (a missing file gave its error row); the row tile's ridges and the slabs'
  relief by a scratch script (highest vertex in 5 cm bins); the sim's fields from `place.ts`. Three rounds (grilling with
  the design lenses): TOR-T12-Q49 to Q61. On "see city pack?" a contact sheet of 16 ground pieces from five packs
  (`tools/ground_shots.py`, `art/sheets/TOR-T12-ground-pieces.png`; its first run rendered untextured, NO TEX, until
  slots were read by order; the saved script reproduced a shot pixel for pixel). On the user's "recolor the pieces to
  use our Atlas", `tools/swatch_check.py`: its first form passed a noise atlas, so it measures UV extent (gravel road 0%
  flat, the pieces 100%). The Farm swatches by `tools/uv_points.py`. Nothing under `src/` changed; no helper started.
  The chat reached its quiet zone (262k) as the build began; the Size to 20.
- **2026-12-09, chat 13:** model Opus 5.5 and effort high, as the header. Read the bundle builder, the road and scene
  code; the nine ground pieces' bounds, swatches and profiles read in headless Blender (`tools/uv_points.py`, a scratch
  probe), which put the ridge at x 2.0 to 3.0 of the row tile (the hand-over's 2.25 m peak was the bin's edge) and
  Town's path stones at x 0.633 to 1.835. Built: the Town pack and role `ground` in the bundle (cuts, the recolour
  onto Farm UV points, full light; 47 models, 60,672 triangles, 10.3 MB, its check PASS), `src/view/terrain.ts`,
  `fitPieces` (Q52), the chunk merge (Q61), `&terrain=synty`, the bundle check's ground rule. A first look laid
  115,320 blobs (20 million triangles a frame): the blob's inner radius by angle bins; now the convex hull. Tests:
  `terrain.test.ts` (5), each check also run on a broken plan, which it caught; two of them first failed on my own test
  set-ups (a 0.6 m ridge shift inside the ridge's half width; a plot where the road-width floor applies) and were set
  right; one in `bundle_check.test.ts` with its planted miss; the build's fail case on a scratch config wrote no file.
  `npm test` 152 of 152, typecheck clean. Numbers in the hand-over. No change under `src/sim/`, `src/bot/`,
  `src/race/`, `src/meta/`. No helper started. The chat reached its quiet zone (261k) when the build worked; the terrain
  sheet goes to chat 14, on plan (step 14 of the Size line).
- **2026-12-09, chat 14:** model Opus 5.5 and effort high, as the header. The terrain sheet
  (`art/sheets/TOR-T12-terrain.png`, 6 shots by `shot.mjs` on the dev server, level 6 at steps 3, 1 and 5, each panel's
  `info()` read in the browser pane at 390 by 844; two T1 close-ups); T1's step 3 reading repeated chat 13's exactly
  (72 calls, 601,749). Chat 13's five flags checked: field edges inside the margin; Synty's T and end pieces carry dark
  drip splotches; the grass edges are drawn but flattened to pale bands (Synty's piece, rendered alone by
  `ground_shots.py`, is a raised verge of paler grass, sunk half under the road, about 5.7 m from the gravel road's centre
  in the demo, `instances.json`); no hollows seen past the wall; the house paths barely show. The user asked to play both
  in the browser (two tabs in the pane, `&noclock`), then picked A: TOR-T12-Q62 to Q66. Built: the furrows
  (`fields.ts`, `fields.test.ts`, the furrow mask and shader lines in `groundPaint.ts`); option (d)'s leftovers out; T1
  and Synty's road pieces out (`terrain.ts`, `roadPieces.ts` and their tests, the switches, the Town pack, the road and
  ground roles), the bundle rebuilt (26 models, 54,941 triangles, 9.66 MB (was 47, 60,672, 10.3 MB), its check PASS). Tests: `fields.test.ts` passed and failed on two scratch copies with
  planted faults (a fixed 1 m half gap; furrows on every patch type). `npm test` 150 of 150 after the leftovers, 141 of
  141 after T1 came out; typecheck clean. The page after the leftovers matched the shot before them but for 14 px at the
  beam (`shot_diff.mjs`; the shot from before the furrows differed by 4.77%). One commit message claimed its checks
  before they ran; run after, both held. No change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. No helper
  started. The chat reached its quiet zone (260k) during the removal; on plan (steps 14 and 15 of the Size line).
- **2026-12-09, chat 15:** model Opus 5.5 and effort high, as the header. Read the scenery, scene, bundle and ground
  code; level 6 seen on the dev page at step 3 before any change. 47 candidate models' triangles and sizes by
  `tools/tri_count.py` (headless Blender). Built `src/view/dressing.ts` (groves of Farm fruit and plain trees with an
  understorey, grass, a grass bush, Meadow rocks and a stump on the open ground; Q40's rule that no tree stands in front
  of a plot or a thing, from the camera's pitch; Q42's well, troughs, benches, signposts at the branches' starts, power
  poles along the main road), `&dress=0|1|2` (`readDress`, default 2), the roles `green` and `fixed` in the bundle
  and `models.ts`. Tests: `dressing.test.ts` (4); on scratch copies of `src/` each failed by its planted fault (no
  front rule, the switch ignored, lanes ignored, the well in the yards), the control passing; the level 6 pole check
  first failed on the real code (the main road is many short runs), so poles are spaced by distance. `npm test` 145 of
  145, typecheck clean. The build failed twice on Synty's misspelt meshes, each with no file written (the bundle
  compared unchanged); `synty_build.py` takes a one-mesh file's entry under its file name. Seen on the dev page:
  too sparse at step 3, and the Meadow grass cards drew as thin dark blades; densities raised, an understorey added, the
  cards swapped for the Farm's grass patches; after it, level 6 at step 3 109 calls, 501,364 triangles (`info()`). No change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. No
  helper started. The chat reached its quiet zone (260k) after the first look; on plan for step 16's first half.
- **2026-12-09, chat 16:** model Opus 5.5 and effort high, as the header. Level 6 seen at steps 3 and 1 by `shot.mjs`
  before any change: few trees in view, the fruit trees' canopies dull, patch 01's pale blades, dark specks; the specks
  stayed at `&dress=0`, so they were the older cover's (the Meadow short grass, 1,688 of level 6's 2,284 cover pieces).
  17 Farm candidates rendered on palette B by `tools/ground_shots.py` and counted by `tools/tri_count.py` (patch 03 a
  green tuft, 238 triangles; the fruit-bearing trees red and yellow, out by Q40). Built: the cover's short grass out
  (its weight kept as an empty try, so the flowers and pebbles keep their places), patch 03, the edge tufts
  (`planEdge`), the trees retuned, groves retried, `PLOT_HIDE`; `src/view/wear.ts` and its shader lines. Tests:
  `wear.test.ts` (2) failed first on my own check point inside the blur's falloff (193 at 2.5 m), set to 2.2 m; it then
  passed and failed on scratch copies with the turn ignored and the path dropped; `dressing.test.ts` failed with
  `PLOT_HIDE` 3 planted; two scenery count floors lowered for the emptied tries. `npm test` 147 of 147, typecheck
  clean; `npm run kinds` PASS. No draw-call reading kept (the pane read before the models were in). No change under
  `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. No helper started. The chat reached its quiet zone (261k) after the
  wear's tests; the Size to 21.
- **2026-12-09, chat 17:** model Opus 5.5 and effort high, as the header. Measured the five buildings and 25 Farm props
  in headless Blender (`tools/tri_count.py`, `tools/ground_shots.py`): the free part of each footprint circle lies
  outside the box, mostly in front (barn 2.4 m, farmhouse 3.2, silo pair 3.3, greenhouse 2.0 at its sides, outhouse
  under 0.6), so the props went there as a child part and no building shrank (the hand-over's shrink question did not
  arise). Built: `props` in `synty_build.py` (the circle check, the joint AO bake), the bundle check's prop rule from the
  binary chunk, `prop` parts and `wallsBox()` in `models.ts`, sheet 1's page reading object picks. Tests:
  `bundle_check.test.ts` (2 new) pass and fail on planted cases; the build stopped with no file written on a scratch
  config (a barrel 6.67 m out); `models.test.ts` failed on scratch copies with the flag ignored and the box taking in
  the props, the control passing; `npm test` 150 of 150, typecheck clean, `npm run kinds` PASS. Seen at levels 6, 9 and
  10. The layering sheet's first readings came from a hidden pane (frame 4 or 5); reread with the pane shown, the same
  numbers. No change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. No helper started. The chat reached its
  quiet zone (260k) after the sheet; the pick goes to chat 18, which also builds it (Size kept at 21).
- **2026-12-09, chat 18:** model Opus 5.5 and effort high, as the header. The dress round (grilling with the design
  lenses, on the layering and props sheets): TOR-T12-Q67 and Q68, nothing built. Skills run: grilling, `design-lenses`,
  `browser-game-kit`, `frame-budget` (the last two only after the round; the Skills line names them before it). Built:
  `src/view/cues.ts` and `cueMeshes.ts`, the cues wired into `scene.ts`, the instance glow in `light.ts`, the switches and
  `&live` in `main.ts`. First shots (`shot.mjs`, level 6 step 3): warm and pulse read as none, so the glow was added; the
  outline read at once; the pin was a speck and was enlarged. Tests: `cues.test.ts` (6) pass and fail on scratch copies
  by eight plants; one plant (a flicker that never ends) passed at first, so its check moved past the end; the yellow's
  first bound was tied to a number and was rewritten as red and green well over blue; `light.test.ts`'s glow case
  passes and fails on a copy whose patch misses three's chunk (the first try did not apply the plant and was rerun).
  `npm test` 157 of 157, typecheck clean. Sheet 3 shot (13 panels, about 2.5 minutes in the background). The flicker
  was not caught in a pane still. One `info()` reading: 114 calls, 632,094 triangles (warm with pins, level 6, step 3).
  No change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. No helper started. The chat reached its quiet zone
  (262k) after the sheet; the round goes to chat 19 (Size kept at 21).
- **2026-12-09, chat 19:** model Opus 5.5 and effort high, as the header. Warm at 1.3, 1.6 and 1.9 differed from none by
  0 pixels over 30 outside the beam; in the dev page every instance colour set to (3, 0.2, 0.2) only darkened things; the
  compiled shaders held the patch, and three's `WebGLProgram.js` (lines 445, 700) gives the fragment shader `USE_COLOR`
  only. Fixed in `light.ts`; `light.test.ts`'s new case (a preprocessor keeping the lines three's defines leave active)
  passes, and fails on HEAD's `light.ts` in a scratch copy; chat 18's glow case had passed on the broken code. Tuned on
  3x crops: warm 1.15, 1.3, 1.45 (1.2 taken); the yellow 1.35, 1.5, 1.7 (1.5); the pin 0.11, 0.16 (that shot missed its
  stage), 0.2 (0.18, a darker point). Sheet 3 reshot (13 panels, about 5 minutes in the background), the goal sheet
  (levels 1, 3, 6). `info()` at 390 by 844, one reading each: level 6 step 3, none 114 calls, 632,142 triangles, outline
  125 and 875,193; level 10 step 5, none 268 and 937,258, outline 283 and 1,268,209 (an 887 by 931 pane read 97 calls
  first). Skills run: grilling, `design-lenses`, `browser-game-kit`. The round: TOR-T12-Q69 to Q72 (the user took warm
  and the pillar against the recommendations, outline and ring with landmark pillars). Built: `cueMarks`, the defaults;
  `cues.test.ts`'s new case fails on a copy without the last-step check. `npm test` 159 of 159, typecheck clean. No
  change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. No helper started. The chat reached its quiet zone
  (260k) after the build; the play check and the phone round go to chat 20 (Size kept at 21).
- **2026-12-09 and 10, chat 20:** model Opus 5.5 and effort high, as the header. Skills run: `browser-game-kit`,
  `guided-session`, `frame-budget`. Production build of fc04ff9: `ready_check.mjs` clean, `play_check.mjs` 44 of 44,
  `npm test` 159 of 159; `build_size.mjs`: 12.6 MB raw, 7.1 MB gzip on the first load; `load_check.mjs` (CPU 4x,
  medians of 3): playable 2.41 s with no network slowing, 62.0 s on the 4G stand-in. A headless dry run of the
  round's bot links: the mid bot wins level 6 in 23.9 s and level 10 in 25.0 s. Round 1's checklist; two round checks
  (5 found, 5 fixed; 2 found, 2 fixed). Round 1 stopped at R1: no models, a 10 to 20 s start, the loop stopped after
  three frames, nothing logged. The probe (17d74a7, made safe in 22bd3d0): its check logged a script error, a console
  error and a rejected promise and every mark on the new build, neither on fc04ff9's; an object with no string form
  logs `[unprintable]` (the old form threw). Round 2's checklist, two round checks (4 found, 4 fixed; 2 small, fixed).
  Round 2: `groundMasks` 9.4 to 11.2 s on the phone against 155 ms; the context lost in R2; textures about 266 MB;
  no script error. Size raised to 23. No change under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. Helpers: two
  `round-checker` runs of two passes each. The chat reached its quiet zone (260k) during round 2.
- **2026-12-10, chat 21:** model Opus 5.5 and effort high, as the header. Skills run: `frame-budget`, grilling,
  `design-lenses`, `guided-session`. Placed the phone's start: `groundMasks` by part in Node (the blur about 40 ms a
  channel, up to nine; the rest under 10 ms each); Node `--jitless` (layout 0.61 to 0.75 s, masks 6.7 to 8.3 s) and
  Playwright's WebKit with `JSC_useJIT=false` (0.74 to 0.85 s, 8.4 to 9.6 s) matched the phone, WebKit with the JIT
  0.22 to 0.40 s. Fix (d78d16e): each channel blurred inside its box plus 3r+1; JIT off 8.4 to 11.5 s to 1.0 to 1.5 s
  (boxes alone 1.8 and 1.5 s), JIT on 56 to 76 ms; a production page in WebKit, JIT off, built at 4.8 s. The test
  (byte for byte against the whole-picture blur, all ten levels) fails at margins 2r and r and with a box's left edge
  never moved; 3r passes, the blur's exact reach. The JIT probe: 2 to 4 ms with, 60 to 62 without. Apple's Lockdown
  page names no JIT (web-fetch helper, 20k tokens); the user: Lockdown off. Texture census 260 MB; `&tex=` and
  `__game.textures()` (9976f93): 273, 145, 49 MB; the sheet and 3x crops; the round: TOR-T12-Q73 (B, 2048), Q74.
  Built (9c6a0f0): the first build wrote the 4096s unchanged and the new bundle rule caught it; the second 9.42 MB,
  PASS, shots 61 to 94 pixels off the 4096 build. `npm test` 161 of 161, tsc clean. No change under `src/sim/`,
  `src/bot/`, `src/race/`, `src/meta/`. Helpers: one web-fetch. The chat reached its quiet zone (260k) after the build.
- **2026-12-10, chat 22:** model Opus 5.5 and effort high, as the header. Skills run: `guided-session`, grilling,
  `frame-budget`, `design-lenses`. Round 3 (12 rows; build 4b72790; round check 1: 2 found, 2 fixed; check 2: 0):
  no lost context, models in colour, the first drag at 1.47 and 1.38 s (the load bar met), the JIT probe 59 to 75 ms
  in all eleven loads, 55.7 to 57.3 fps on levels 6 and 10 with the script at 5 ms a frame, `dress=1` and `cue=none`
  within noise, a 5.2 s freeze at level 6's restart, the pillars crowding level 3. A fix list put to the user (Q1 to
  Q4, unanswered). The user asked why the JIT is off: WebKit bug 324968 (a web-fetch helper, 20k tokens) says iOS 27
  runs plain-http pages without the JIT by design; TOR-T12-Q75. Built: the https preview (5026651), `&ratio=` and
  `&aa=` (render.ts, 3 tests, each failed by its own scratch mutant), the `drawn` event (c43f8a0), the readers
  `tools/round_events.py` and `round_frames.py`. `npm test` 164 of 164, tsc clean, play check 44 of 44 (on 4180).
  Round 4 written (round check 1: 5 found, 5 fixed, the rings row dropped) and handed over. Helpers: two
  round-checkers (about 150k tokens each, two passes each), one web-fetch. No change under `src/sim/`, `src/bot/`,
  `src/race/`, `src/meta/`. The chat reached its quiet zone (262k) while round 4 was checked.
  Round 4's R1 then failed on the phone: "the network connection was lost" on the https link, no file arrived, the
  PC's own request to the same address answered 200; left for research in the next chat (the user).
- **2026-12-10, chat 23:** model Fable 5.2 at high effort, not the header's Opus: the user asked for Fable for the
  set-up research as the chat opened. Skills run: grilling, `design-lenses`, `frame-budget`, `browser-game-kit`. The
  https research, `docs/research/phone-https.md` (03207a3): the Wi-Fi Private, Node allowed inbound on any port, no
  block rule for it, Defender alone; the preview answers TLS 1.2 and 1.3, HTTP/2 and 1.1, a post-quantum key share
  too; plain http to 4443 gets an empty reply (`ERR_SSL_HTTP_REQUEST`). Read in this chat, not by a helper: WebKit
  bug 324968; WebKit `main` cb33eb0ad (`EnhancedSecurityTracking.cpp`: the rule is the `http` scheme off localhost;
  `ResourceErrorCocoa.mm` and `WebPageProxy.cpp`: an https load that fails on an untrusted certificate is reloaded
  as `http` with the port kept); Apple's pages 103769, 102028, 102390; Tailscale's https page; one write-up of the
  same symptom whose server log showed plain http on the TLS port. `tailscale status`: the PC and the iPhone 13 are
  on one Tailscale network, https certificates off. Built (ce88bd1): the connection log `tools/tls_log.ts`, wired in
  `vite.config.ts` in https mode; its four tests each failed by a scratch mutant; on the running server a good
  request, plain http and a refused certificate each gave its own line. `npm test` 168 of 168, tsc clean. The user
  was asked which way the phone gets https (A to D). No change under `src/`. Helpers: none.
  After the user's answer (A, TOR-T12-Q76): built (386b681) `tools/lan_cert.sh` as an authority with its key
  deleted and the server certificate it signs, `tools/lan_ca.ts` (`/lan-ca.cer` on both previews; three tests, each
  failed by a scratch mutant, four mutants). Node's verifier on the running servers: trusted with the authority at
  the Wi-Fi address and localhost; refused with none, with another, and at an unnamed address. `npm test` 171 of
  171, tsc clean. Not done: round 4's checklist rewritten and run (the next chat). Nothing ran on the phone.
- **2026-12-10, chat 24:** model Opus 5.5 at high effort, as the header. Skills run: `guided-session`, grilling,
  `design-lenses`. Round 4's checklist rewritten for the trusted authority (7bed7fc; round check 1: 6 found, 6 fixed;
  check 2: 2 found, 2 fixed). Q77, Q78 (the pillars, read back and confirmed; 3425e4b). R1: the profile installed
  and trusted; R2 stalled in all six loads: with the JIT the level was ready before the models and a lift found no
  model slot (`place`, `scene.ts`). Fixed by Q79 (f139a5a: the sim, the clock, the bot and `playable` wait for the
  models); checked through a scratch proxy holding the models bundle 2.5 s: the old build fails `ready_check` with
  the phone's error, the new passes on levels 6 and 10; `npm test` 171 of 171, tsc clean. Round 4 again from R2
  (Q80; round checks 3 and 4: 5 and 5 found, all fixed; 0fe7d0e). All rows yes; read with `round_events.py`,
  `round_frames.py`, `fps_read.py` and the `[tls]` lines (8d8dc52, 16 phone files): the numbers in the checklist's
  "Results, second run". The fix round: Q81 to Q85 (2b801f4, c046a77, this commit), Q1's "A + B" read back and
  corrected by the user. Size raised to 27 (Q82, Q84, Q85). Helpers: four round-checkers. No change under
  `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. Servers stopped at the end.
- **2026-12-10, chat 25** (Opus, high): built Q84 (`&thin=1`), Q85 (spots), Q82 (warm-up, retry keeps the level) and
  the pillars A and B (Q77, Q78); stopped at its quiet zone (268k) before the sheet. Measured: level 6's dressing by
  model (a scratch count over `planGreen`, `planEdge`, `planFixed`, `planScenery`): green 1,702 props and 384k triangles,
  of which grass patch 03 748 and 178k, patch 02 126 and 76k, bushes 493 and 38k, trees 234 and 80k; edge tufts 386
  and 77k; cover 596 and 77k (wildflowers 22 and 43k); `info()` at steps 1, 3, 5 with dress 2, 0 and thin=1 (the
  hand-over). Programs linked after ready, found by hooking `WebGL2RenderingContext.prototype.linkProgram` in the page
  after load and letting the mid bot play level 10 for 25 s: 7, at 282 to 349 ms after ready. Spot colours: a scratch
  probe over the GLB (each triangle at 6 texture points, weighted by its area from above and the texel's alpha, times the
  vertex colour), its fail case the UVs shifted by 0.37 (the tuft went from #717c45 to #525865). Tests: thinning and
  spots, 7 of 7, 2 failing on a scratch copy with the base cut and the keep-the-greater rule removed; npm test 171 of
  171 before them. No helper started.
- **2026-12-10, chat 26** (Opus 5.5, high, as the header). Skills run: `browser-game-kit`, grilling,
  `design-lenses`. PC frame profile (`frame_profile.mjs --gpu`, level 10, mid bot, steps 1, 3, 5, today and
  `&thin=1`): 167.9 to 170 fps in every case, the screen's cap, so no comparison. Panels staged where nothing lifts:
  a scratch probe over `layout()` (things of class up to the step with their centre inside the beam plus 0.5 m); its
  first version read a missing field and found 0 everywhere, the fixed one found 1 to 34 things at the first guesses
  (level 10 at 6,0, step 5: 16, as the try shot showed), and `lifted` read 0 in the page at the chosen spots. Spot
  check at step 3: the darker middle put the spot's centre below the grass (#4c682b against #4e7531; a tuft #6d7c3e);
  built `&spotdark=` (a uniform, `946f18a`): unset, the centre the same #4c682b; 0, #547230. Sheets (`shot.mjs` on the
  build, 30 shots, `contact_sheet.py`): `art/sheets/TOR-T12-thin.png`, `-spots-close.png`, `-pillars.png`,
  `-light.png`, `-light-close.png`; `info()` readings in Q87. The picks Q86 to Q90 (`75666ab`), built as the
  defaults; `cues.test.ts`'s default case failed on a scratch copy with the old default (1 of 7) and passes on the
  new. `npm test` 178 of 178, tsc clean, the play check 44 of 44 on the build (`43254c3`). No change under
  `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`. No helper started.
- **2026-12-10, chat 27** (Opus 5.5, high, as the header; peak context about 265k). Skills run: `guided-session`,
  `browser-game-kit`, grilling, `design-lenses`. Round 5 on the phone (`docs/sessions/TOR-T12-r5.md`): the build of
  a1db0d0, `ready_check` clean, the play check 44 of 44; two `round-checker` runs (176k and 117k tokens): 4 found, 4 fixed
  (the thinning question moved to level 10 at about 20 s, where step 4 shows it; R3's rings named as marking every
  crop and fence; Why's claims), then 5 found, 5 fixed (the rows 1 min 50 s and 2 min 20 s so `fps_read.py`'s free
  10 s grid gives two full 30 s windows; a lead that was the checker's own screenshots dropped). Results: the frame bar
  met on 28 of 28 levels after the first (58.4 to 60.0, worst second 52 to 59), frames over 20 ms 0.2 to 1.7% (round 4:
  9 to 13%), the two long frames now before `playable`, none at 33 restarts. The user's picks after it: Q91 to Q94; the
  close in this chat. The build's size: 10.8 MB raw, 5.4 MB gzip, 4.9 MB brotli (`build_size.mjs dist`, the game page).
  **The read of the diff** (`checker`, about 271k tokens; `git diff b79f730..HEAD` on `src/`, `tools/`, the configs,
  7,671 lines): 13 findings, 12 true, 11 fixed, 1 passed on, 1 dropped. Fixed: the goal marks' geometry (and the pin's
  material, the blobs' material) made at each build and never freed: `__game.info().geometries` rose by one at each
  restart (37 to 41 over five, level 3, the dev server) and stays at 36 with the fix, also with `&goal=pin`
  (`src/view/scene.ts`); a row whose lanes cannot hold its lane things now fails in `levelLayout` instead of losing them
  (`src/sim/place.ts`; its test in `roads.test.ts` fails on a scratch copy with the old file and passes); seven stale
  comments (cues.ts, scene.ts, look.ts, groundPaint.ts, bundle_check.ts, atlas_grade.py, tools/README.md's look C
  line) and a blank line. Passed on: the build script's ground and road paths (`keepX`, `recolour`, `recolourOnto`,
  the `ground` check in `bundle_check.ts`), unused since Q65; removing them needs a model rebuild to show the bundle
  unchanged, a note in the tickets index. Dropped: `JIT_FAST_MS` and `JIT_SLOW_MS` unused, kept as the measured
  thresholds the probe's comment names. After the fixes: `npm test` 179 of 179, tsc exit 0, the play check 44 of 44 on the new
  build (`game-CJaaObgo.js`). No change under `src/bot/`, `src/race/`, `src/meta/`; under `src/sim/` only `place.ts` and
  `roads.test.ts` (Touches, Q38, Q48). Usage (`usage.py table --write`, `metrics.md`): this chat 76 wall minutes (model 43,
  tools 11, user 23), peak context 271k; TOR-T12's 28 chats (the question round and chats 1 to 27) 772 wall minutes,
  $224.55.
