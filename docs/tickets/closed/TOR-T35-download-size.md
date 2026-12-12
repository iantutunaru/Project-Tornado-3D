# TOR-T35 The download's size: the models' and the ground's files made smaller, nothing on screen changed

**Model:** Opus, high effort. **Size:** 1 chat [I]; 2 (chat 1: the phone look, the round check and the close left at its quiet zone); ran 2 (the build steps' change, a before and after sheet of the same views, the
size measured, a short look on the iPhone 13, the read of the diff and the close).
**Depends on:** TOR-T33 (it runs alone in the main checkout before this; TOR-Q59). **Settles:** room under criterion 14's
about 15 MB for the art still to come (TOR-T27's saucer looks and hats), with the farmers' clips kept (TOR-T14-Q15, TOR-T33-Q7).
**Touches:** `tools/synty_build.py`, `tools/look_c_textures.py`, `tools/bundle_check.ts` and the scripts they call, with their
lines in `tools/README.md`; `package.json` (only if a step is added); `src/view/` where a model, a texture or a geometry is read;
`art/synty-converted/` (git-ignored, rebuilt); `art/sheets/`; `docs/sessions/`; `AGENTS.md` (the Builds line if a command
changes); this file, its row in `docs/tickets/README.md`. It never runs beside a ticket that holds `src/view/` or `tools/`.
**Skills:** `frame-budget` (on what the change costs a frame), `browser-game-kit` (`build_size.mjs`, `shot_diff.mjs`),
`guided-session`, `mattpocock-skills:grilling`.

## Goal

The user, after TOR-T33 chat 1 found the build at 14.70 MB raw (2026-12-12): keep the clips, and write a ticket that makes
room (TOR-Q59). Make the files the game downloads smaller without a change the player can see.

## Facts (measured in TOR-T33 chat 1 on `683f7bd`; its run log, "Where the download's room could come from")

- `build_size.mjs` on a production build, the game page: 14.70 MB raw, 8.06 MB gzip, 7.28 MB brotli. The bar is counted raw
  (since TOR-T12).
- `art/synty-converted/farm_kinds.glb`, 9.03 MB (`npm run kinds`): geometry 5.91 MB, all 32-bit floats (POSITION 1.66,
  NORMAL 1.66, TEXCOORD_0 1.10, COLOR_0 1.10, indices 0.40); the same accessors at 16-bit positions and coordinates and
  8-bit normals and colours (`KHR_mesh_quantization`, read by three's GLTFLoader with no decoder) are 3.15 MB by count.
  Five 2048 atlases, 3.06 MB of PNG; Pillow's lossless WebP of the same pixels 1.24 MB (`EXT_texture_webp`, which
  GLTFLoader reads; Safari on the iPhone 13 shows WebP: the kit's pictures are WebP today).
- The ground's three 512 PNGs (`npm run ground`), 0.67 MB: lossless WebP 0.51 MB.
- `farm_clips.bin`, 2.08 MB, is TOR-T14's and stays as it is (TOR-T33-Q7); its bodies' 0.96 MB of 32-bit floats could take
  the same compact numbers: a later choice, not in Done when.
- itch.io sends JavaScript and HTML gzipped; whether it gzips a `.glb` or a `.bin` is not known (TOR-T33's run log).
- Corrected in chat 1 (read from the bundle, `5a73ddc`): COLOR_0 was already normalized 16-bit (8 bytes a vertex), not
  float, and the indices already 16-bit; texture coordinates all lie in 0 to 1; 37 nodes, each its own mesh, none moved.
  The five pictures: two RGB atlases and three RGBA, all 2048. Every reader of the bundle's geometry in `src/view/` takes
  it through `models.ts` (`kindModels`, `sceneryModels`), which clones it and bakes the node's matrix; the other readers
  are `tools/bundle_check.ts`, `src/view/clips.test.ts` and `tools/clip_carry.py` (Blender). The atlas grade writes PNG
  files that `synty_build.py` reads by path; `bundle_check.ts` reads image names and PNG headers.

## To check when the chat starts

- Code that reads a model's positions on the processor (`src/view/cast.ts` reads `getAttribute('position')`; also the sight,
  the bounds, the see-through, the cues): with quantized positions the numbers are whole numbers scaled by the node, so each
  reader must get metres as before. Find every reader before the change.
- Whether the atlas grade (`tools/atlas_grade.py`) and `tools/bundle_check.ts` read the PNG atlases by name or by type.

## Done when

1. `farm_kinds.glb` holds its atlases as WebP of the same pixels and its geometry in compact numbers; the ground's
   textures are WebP of the same pixels; the build's size is measured with `build_size.mjs` before and after.
2. A check proves the pixels are the same: a pixel compare (`shot_diff.mjs`) of the same staged views before and after
   (`tools/stage_shots.mjs`, three levels, small and big saucer) passes under a bound set in the chat, and fails on a
   view with one atlas swapped for another (its fail case).
3. `npm test` and `tsc` pass; the play check passes.
4. The user has looked at two levels on the iPhone 13 and seen no change; the frame rate of that look is no worse
   (`fps_read.py`), and the read of the diff is done.

## User steps

A short look on the phone.

## Decisions

| Id | Decision |
|---|---|
| TOR-T35-Q1 | The pixel check's proof for Done when 2 is the compare that leaves out a 220 by 260 box round the saucer (`tools/shots_same.mjs`): the saucer and its beam are drawn by code and move while paused, so two shots of one build differ there; outside it old against new 0.02 to 0.15%, the noise 0.00 to 0.09%, one atlas swapped 6.9 to 16.3%. The user agreed in round 1 (2026-12-12). |
| TOR-T35-Q2 | The bundle's baked shade (COLOR_0) stays at 8 bits (0.55 MB saved): the models draw it at most 0.498 of a colour step off the 16-bit value; the farmers' clip file stays as it is, and a re-bake would move their shade by up to one step. The normals' 8 bits (at most 0.378 degrees) were not part of the choice. The user agreed in round 1. |
| TOR-T35-Q3 | A new card's flight shows its picture at the album's size, fixed in this ticket: the card's `9%` padding (TOR-T33) is of the whole screen in the flight, which squeezed the picture box to 21 px; the flight's card gets 8 px (9% of its 88 px). Seen by the user in round 1 on both builds; the user: "Fix it please" (2026-12-12). Adds `src/ui/meta.css` and `src/main.ts` (a test-state field) to the ticket's Touches; no chat added. |

## Handoff

**Done (closed in chat 2, 2026-12-12).** All four Done when are met: the build 14.98 to 10.48 MB raw (chat 1); the
pixel check (TOR-T35-Q1); `npm test` 402 of 402, `tsc` clean, the play check 173 of 173; the user saw no change on
levels 20 and 2, the frame rate no worse (round 1), and the read of the diff done in both chats. Beyond the goal: a
new card's flight shows its picture at full size again (TOR-T35-Q3, round 2). Nothing is left open here; the tests
for the pack's refusals are a backlog line.

**For TOR-T27 (the room):** the game page is 10.48 MB raw against criterion 14's about 15 MB, so about 4.5 MB is free
for the saucer looks and hats. A new model goes through `npm run kinds`, whose last step packs it (WebP atlases,
16-bit geometry, 8-bit shade and normals); `farm_clips.bin` (2.08 MB, 0.96 MB of it 32-bit floats) could take the
same compact numbers later. Whether itch.io gzips a `.glb` or a `.bin` is still not known.

## Run log

### Chat 1 (2026-12-12, Opus 5.5, high effort; under the coordinator)

- **Before** (`5a73ddc`): `build_size.mjs dist`, index.html's static total 14.982 MB raw, 8.335 gzip, 7.561 brotli
  (`farm_kinds` 9,026,652 bytes, the ground's PNGs 670,032). Staged shots (`tools/stage_shots.mjs` on `tor-preview`, l2,
  l12 and l19 at step 1 and at step 4 or 5, saucer at 0,0) taken twice: the two runs differ by up to 0.25% of the frame
  over 8 of 255, on the saucer, its beam and the walking farmers.
- **The bound,** set before any after shot: at most 0.5% of pixels over 8 a view, twice the worst noise.
- **The pack** (`tools/glb_pack.py`, run by `npm run kinds` after the Blender export): 9,026,652 to 4,682,856 bytes in
  28 s. Each WebP is decoded back and compared with its PNG before it is written. Blender 4.5 imports the packed file
  (vertex counts equal, bounds within 0.1 mm, the same shade values). The game turns the integers into floats as it
  loads (`models.ts`, `floatGeometry`), so the GPU gets the same float geometry and RGBA pictures as before: the frame's
  cost should not move (frame-budget, a cost check; the phone round measures it).
- **The ground** (`look_c_textures.py`, `"format": "webp"`): 670,032 to 513,662 bytes; each WebP decodes to the old PNG's
  pixels exactly (pass: a, b and c against their PNGs; fail: a's PNG against b's WebP, 262,036 pixels differ).
- **After** (`b7432fb`): 10.482 MB raw, 6.328 gzip, 5.698 brotli: 4.50 MB saved raw.
- **Pixel compare:** after against before, whole frame: four views within the bound, l2b 0.72% and l19b 0.60% over it, on
  the saucer and its beam (code, animating while paused) and the farmers (`farm_clips.bin`, unchanged); no difference on
  a building, tree, fence, crop or the ground (`art/sheets/TOR-T35/diff_*.jpg`). Compared again outside a 220 by 260 box
  round the saucer (`tools/shots_same.mjs`, a bound changed after seeing results: the hand-over puts it to the user):
  noise 0.00 to 0.09%, after 0.02 to 0.15% (pass, exit 0); the fail case, the same build with the Farm atlas's texture
  pointed at the Meadow atlas, 6.94 to 16.26% (exit 1; `fail_l2b_swapped_atlas.jpg`).
- **Checks:** `npm run kinds` end to end in 58 s, exit 0, its bundle byte for byte the one shot (the Blender bake is
  repeatable); `bundle_check.ts` PASS on the packed bundle, FAIL (5 misses, all "not packed") on the old one;
  `clip_carry.py --out <scratch>` runs on the packed bundle (exit 0; from the old bundle it rebuilds `farm_clips.bin`
  byte for byte, from the packed one 73,845 bytes differ: the 8-bit shade, in the hand-over). New tests: `glb_pack.test.ts`
  (a made-up float bundle packed and read back) and `models.test.ts` (a packed node baked to metres; the old clone and
  `applyMatrix4` clamps the 7.5 m top to 1 m); `clips.test.ts` reads the coordinates through `readAccessor`. Each shown
  to fail with its part broken (`floatGeometry` returning the integers; normals packed 10% short; the readers' normalizing
  taken out: three tests fail), then restored byte for byte. `npm test` 402 of 402, `tsc` clean.
- **The read of the diff** (`checker`, 88,949 tokens, on `b7432fb`): 4 findings, all true, all fixed in this ticket, none
  passed on or dropped: `glb_pack.py` now stops on skins, animations, morph targets and positions not in floats (it would
  have dropped their accessors or drawn the mesh wrongly scaled; shown to fail on the bundle with an animation added and
  with integer positions, exit 1, nothing written); `shots_same.mjs` now fails a shot in one folder only (shown: five
  after shots against six, exit 1); the docstring says TEXCOORD_n, and a copied accessor gets the index target only
  when it is a primitive's indices. The repack after the fixes gives the same bytes. Not checked: the Khronos glTF
  validator (not installed; three, Blender 4.5 and the check's readers all read the file).
- **Play check** (`play_check.mjs` on `tor-preview`, the build of `b7432fb`, whose bundle the fixed pack rebuilds byte for
  byte): all 172 passed, no page errors.
- **Helpers:** `checker` once (above). Peak context about 285k. Servers: `tor-preview` (stopped at the end).

### Chat 2 (2026-12-12, Opus 5.5, high effort; under the coordinator)

- **Round 1** (`docs/sessions/TOR-T35-r1.md`): the old build (`5a73ddc` with chat 1's before bundle and PNG ground, a
  scratch copy on 4445) and the new (`f185872`, 4444) side by side. Level 20 by the bot, 3 min each: tries 2 to 4
  57.70 fps old, 57.87 new; worst second 52 and 52; screen 57.888 and 57.877 Hz: no worse by the rule set before the
  round. Both sit just under the bar's 58 there. The user saw no change (R5 `all good`, which named blurrier, blockier
  or a different colour; R2's and R4's own look questions came back `sent` only and the read-back got no answer of its
  own: the R5 answer stands). Q1 and Q2 agreed (TOR-T35-Q1, Q2).
- **The flying card** (TOR-T35-Q3): the user saw small card pictures in R1; measured, the flight's picture box was 21
  px wide in an 88 px card on both builds, from TOR-T33's `9%` padding resolving against the screen. Fixed with 8 px
  in the flight (`src/ui/meta.css`), guarded by a play check row on a new field `flightPic` (pass 72 px, fail 18 px with
  the old line). Round 2: "fills, all good".
- **Round checks:** round 1 twice (7 findings, 7 fixed; then 4, 3 fixed and 1 into this hand-over: the old line saying
  nothing on screen changes until a re-bake was wrong, the models already draw the 8-bit shade, at most 0.498 of a
  step); round 2 once (4 findings, 4 fixed, among them the link's `&level=1`, which skipped the title).
- **The read of the diff** (`checker`, 83,185 tokens, `b7432fb..HEAD`): 4 findings, all true; 3 fixed here (the row's
  wait 8 s, under level 1's win; `flightPic` the box's shorter side; `glb_pack.py` refuses a primitive with no positions
  and a mesh no node uses, each shown to fail, exit 1 and nothing written, the old bundle still packing byte for byte),
  1 passed on (tests for the refusals: `docs/design/backlog.md`), none dropped.
- **Checks:** `npm test` 402 of 402, `tsc` clean; the play check 173 of 173 on `83955c4` and on the final build.
- **Helpers:** `round-checker` three times (147,569, 76,026 and 80,942 tokens), `checker` once. Peak context about
  290k. Servers: 4444, 4445, 4181 and 4182 (stopped at the end).
