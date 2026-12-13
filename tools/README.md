# Tools

The project's scripts, grouped by what they are for, one line a script. How to run one, and what it reads and
writes, is in the header of its file; this list only says what it is for. A new script gets its line here in the
commit that adds it.

## Art

- `farm_patch.py`: builds TOR-T01's test patch from the Synty Farm pack in headless Blender and exports one GLB to
  the git-ignored `art/synty-converted/`, printing its counts (TOR-T01-Q2).
- `synty_build.py`: builds the kinds' Synty models (`--set game`, `npm run kinds`) or sheet 1's candidates, poses,
  scenery and city blocks (`--set sheet`, `npm run sheet1`; the game set also carries the scenery marked for the game,
  and `<model>*N` builds N copies side by side as one, the silo pair) in headless Blender into one GLB in
  `art/synty-converted/`, each kind's model at its footprint (`kindRadius`, TOR-T20-Q9); stops with no file written on a missing model,
  material-list entry or texture; the game set gets ambient occlusion baked into a vertex colour, and palette B's
  graded atlases in place of the pack's (a slot's "gameTex", TOR-T12-Q25); ground pieces (role "ground") may be cut to an x range and recoloured onto Farm atlas points ("keepX", "recolour", TOR-T12-Q59; no model list uses them since T1 came out, TOR-T12-Q65); a kind's pick may carry "props", joined into one child part of the building inside its footprint circle, and the build stops when one reaches past it (TOR-T12-Q34); and "lower", the model's height in the game, reached by taking a bare stretch out of it, the build stopping when a vertex lies in that stretch (the silo at 10.5 m, TOR-T20-Q14), or "shorten", reached by pressing its lower part flatter (the windmill at 12 m, TOR-T22-Q2) (TOR-T12).
- `glb_pack.py`: packs a built GLB in place, nothing on screen changed (TOR-T35; `npm run kinds` runs it after
  `synty_build.py`): its pictures as lossless WebP of the same pixels (`EXT_texture_webp`), positions as 16-bit with
  each mesh moved onto a child node `<name>_q` that holds the scale back to metres, normals and colours as 8-bit,
  coordinates as 16-bit (`KHR_mesh_quantization`); `--check` says whether a file is packed. farm_kinds.glb 9.03 to 4.68 MB.
  Pass: the made-up bundle in `glb_pack.test.ts`; fail: normals packed 10% short (the test fails).
- `lite_bake.ts`: bakes the lighter copies of the heavy kinds (`LITE` in `src/view/lite.ts`: the farmhouse with its props,
  the tractor, the shed's props, the cart, the scarecrow) into the packed bundle (TOR-T32-Q19; `npm run kinds` runs it after
  `glb_pack.py`): meshoptimizer at half the triangles, a 2% error cap and Permissive, on the vertices as the game reads them,
  stored as index lists over each primitive's own vertices on nodes of role "lite" (farm_kinds.glb 4,682,856 to 4,789,632
  bytes); the game makes the flat copies as it loads. `--check` checks the copies there; a bundle baked already is refused.
  Pass: the made-up bundle in `lite_bake.test.ts`; fail: 12 mutations of the script, each failing a test.
- `atlas_grade.py`: look B's atlases, a script grade of the Farm and Meadow textures (grime cleaned off the big
  panels, walls and roofs tinted toward the references, saturation up, nothing at white) into
  `art/synty-converted/look_B_*.png`; `--check` prints each panel's share cleaned; stops when a panel's box no longer
  holds its colour (TOR-T12-Q21); palette B is the game's (TOR-T12-Q25), so run it before `npm run kinds`.
- `seam_prep.py`: shifts a generated picture by half and masks a feathered cross over the old edges, for the image
  tool's masked repaint, so the repainted picture tiles (look C, TOR-T12 chat 5).
- `look_c_textures.py`: look C's textures from the picked generated pictures (`art/generated/look_c_textures.json`):
  each a multiplier with a mean of 128 and a set spread, walls and roofs grey, a roof cut to whole rows, into
  `src/view/textures/` (TOR-T12-Q10; look C was not picked, TOR-T12-Q25, nor the ground sheet's option (c), TOR-T12-Q30: the
  game reads none of its output; `npm run ground` runs it with `ground_meadow.json` into `art/synty-converted/`); a
  spec's `"format": "webp"` writes lossless WebP of the same pixels in place of PNG (TOR-T35).
- `ground_meadow.json`: the ground's patterns for `look_c_textures.py --src-root` (`npm run ground`): Synty's Meadow terrain textures, three to a picture by repeat, written to `art/synty-converted/` as lossless WebP (TOR-T12-Q30, TOR-T35).
- `synty_demo/`: reads a Synty `.unitypackage` without running it (TOR-T12 chat 8): `list_pkg.py` (the GUID to path map, each prefab's root transform, the scenes), `parse_scene.py` (a scene's prefab instances with world positions), `plot_demo.py` (a top-down plot by layer), `terrain_layers.py` (each terrain layer's texture and tile size); `near_buildings.py` (trees, hedge rows, grass, flowers, fences and yard props within 12 and 25 m of a building, a 100 m2; chat 9).
- `map_research/`: TOR-T17's map research (`docs/research/map-rules.md`): `osm_read.py` (roads, buildings and land use, relations included, round a place from a Geofabrik state extract, read with pyosmium, in local metres), `osm_measure.py` (road length, density and grid share in the square, crossing to crossing lengths, buildings' setback, turn and spacing, building clusters, a main street's frontage, land use; it also writes a plan drawing and the clusters as JSON beside its output prefix), `street_spacing.py` (the spacing of parallel streets through a town's core), `frontage.py` (a main street's frontage block by block), `osm_common.py` (what the measures share: runs between crossings, clipping to the square), `synth_town.py` (a made-up town), `self_check.py` (the measures run on made-up towns, exit 1 on a miss), `layout_dump.ts` (each Farm row's `layout()` as JSON), `plans.py` (those layouts drawn from above and measured), `sketch.py` (the ten levels sketched by the rules in game terms) and `pair_sheet.py` (today's plans above the sketch, `art/sheets/TOR-T17-today-and-sketch.png`); the map extracts and every output stay out of git.
- `clip_carry.py`: carries Mixamo clips onto the three Synty farmers in headless Blender and bakes them, with their tools, into `art/synty-converted/farm_clips.bin` (the default, `--set game`, the picks) or `farm_clips_sheet.bin` (`--set sheet`, every candidate, for the motion page); config `clip_carry.json`; stops when a carried bone points more than the tolerance off its source bone, or when its fit differs from `farm_kinds.json` (TOR-T14). Pass: the config's map; fail: a map with the arms swapped (176 degrees, chat 1).
- `tri_count.py`: triangles and size of FBX models in headless Blender, first level of detail only, for costing scenery before it is built in (TOR-T12 chat 9).
- `ground_shots.py`: shots of Synty ground pieces from any pack, each on its pack's atlas with a 1.7 m post for scale, for a contact sheet; the jobs in `ground_shots.json` (TOR-T12 chat 12, `art/sheets/TOR-T12-ground-pieces.png`).
- `swatch_check.py`: whether each face of a Synty piece is one flat colour (its UV extent in atlas pixels), so its UVs can be moved to another swatch (TOR-T12-Q59, chat 12).
- `uv_points.py`: the atlas points (swatches) a model's faces use, with their colours (TOR-T12 chat 12).
- `synty_models.json`: which models: the packs and their slot rules, each kind's candidates and picks, the farmer's
  poses, the scenery and the city blocks (TOR-T12).
- `contact_sheet.py`: joins phone-sized shots into one contact sheet, a grid of a given width, for the pick sheets,
  with a label under each shot (`--labels "a|b|..."`) (TOR-T12 sheets 1 and 2).
- `bundle_check.ts`: checks a built bundle: every kind has a model, each footprint is its kind's radius within 2%, each building's walls are `kindBox` (TOR-T20-Q7), the windmill's legs `kindLegs` (TOR-T22-Q13), a model with a "lower" or a "shorten" has that height (TOR-T20-Q14, TOR-T22-Q2),
  each material's alphaMode is the one asked for, no part has a third UV layer, and in the game set each "gameTex" slot
  draws its graded atlas, and every ground piece the Farm material (none since TOR-T12-Q65); a building's props part (role "prop", a child node) untransformed and every vertex inside its kind's footprint circle, read from the binary chunk (TOR-T12-Q34); in the game set no texture over 2048 on a side, from each PNG's or WebP's header (TOR-T12-Q73), and the bundle packed by `glb_pack.py` (TOR-T35; positions read through the `_q` child) (`--set game|sheet`, game by default) (TOR-T12).

## Phone rounds

- `round_receiver.mjs`: the PC end of a phone round, a copy of the `browser-game-kit` skill's receiver (the kit's
  fixed file since TOR-T04 chat 5, SU-T45); the Vite config imports it, and the page's round files land in
  `docs/sessions/`.
- `play_check.json`: the grey box's headless play-through for the `browser-game-kit` skill's `play_check.mjs`, run on
  the preview server before a round (first visit, the test bot's win, home on a later visit, a fail, retry, the event log with the A/B arm, the pause;
  TOR-T04; the race's screens, its results and the prize into credits, a race with no level played lapsing, the
  next race opened by the next win, TOR-T05; with `&stand`, strokes across the glass leave the saucer where it was, and
  without it the same strokes move it, TOR-T32).
- `sound_check.json`: the sound's scenario for the `browser-game-kit` skill's `sound_check.mjs`, on the preview server (about
  60 s): silent before the first tap, while paused (the context not running) and with both volumes at 0 (the output meter);
  the loops, a win, a fail, the last 5 s; the title's tap hint, gone once the sound runs (TOR-T26).
- `jitter_read.ts`: reads a round's frames files (every frame, `src/platform/frameLog.ts`) for TOR-T07's two
  leads: whole-ms timestamps, the screen's rate, ticks per frame and 0/2 pairs in stretches; long frames against
  the nearest finger down or up (TOR-T07-Q6); the drawn saucer's stalls and jumps by the mode the file's head names
  (TOR-T07-Q10).
- `stand_read.ts`: reads a round's stands (`&stand`, `&walk=`, `&seq=`, `src/platform/stand.ts`) from its frames files: each
  stretch where the saucer stood at one spot (the frames name it), the frame bar's numbers on it (the average over whole
  seconds, the worst second), the parts against the look as it ships, and each scan's slowest spot (TOR-T32). Pass: made-up
  stands at 60 and 57 fps in `stand_read.test.ts`; fail: a copy that joins two spots into one stretch.
  Each stand also gives the GPU's ms a frame (median, 95th percentile, answers) where the frames carry the timer's answers
  (`src/platform/gpuTimer.ts`, TOR-T32-Q7); pass: 10/14 ms from a known series; fail: copies that read the settle's frames or none.

## Balance

- `bite_batch.ts`: the bite batch: the test bot plays every level at three skills, with and without upgrades,
  checked against the clock's bite targets (rules.md section 5); `--fit` prints the clock each level asks for
  (TOR-T04), and with `--out` writes the clocks and the middle bot's times for `star_table.ts` (TOR-T30).
- `star_table.ts`: each level's 3-star and 2-star times from `--fit --out` files, written to `src/meta/starTimes.ts`
  (TOR-T30-Q4, Q5), the 2-star time halfway to the clock the level's row holds (a fit from before TOR-T30 chat 2 lacks it
  and is refused); rerun whenever the clocks are fitted again.
- `stuck_probe.ts`: the test bot plays each level at three skills with the expected upgrades and an open clock, and
  each run is watched for the saucer stuck against a building over a second; exit 1 on a run stuck or not won
  (TOR-T20 Done when 4).
- `row_search.ts`: tries variants of one level's row (how many of its own fields and holdings, goal counts, layout seeds), fits
  each as `--fit` does and marks those that meet every bite target; one process per level, in parallel (TOR-T04,
  chat 3).
- `layout_print.ts`: each level's layout from its patches: counts, goal things in the first screen and in sight, rule 7's
  budget (TOR-T10).
- `price_table.ts`: the upgrade price table (rules.md section 6; TOR-T04-Q12, Q13): solves the prices from the
  pacing targets and checks `src/meta/economy.ts` against them; `--batch r.json` takes the pace from a bite batch.

## Race

- `race_batch.ts`: the race batch on the module (TOR-T05): the player's place by bot skill and A/B arm, from a
  bite batch's `--out` rates; `--races`, `--seed-start`, `--starts`, `--out`.
- `race_rates.ts`: writes the race's win-chance table (`src/meta/raceTable.ts`, the low and middle bots with the
  expected upgrades) from a bite batch's `--out` files; the race batch reads its rates through it (TOR-T05 chat 3).
- `race_prizes.ts`: the price plan with race prizes: the upgrades a racer who takes 1st, 2nd or 3rd in every race
  owns at each level against the plan's (TOR-T05-Q7).
- `race_breaks.py`: breaks each race rule on a copy of `src/race/` in a temp folder and checks that its test fails
  there (TOR-T05 Done when 1 and 2: the fail case of every race test and of the import test).
- `round_events.py`: a round's events files at a glance: start-up marks, the JIT probe, playable, the first drag, a
  lost context, errors, level starts and ends, each fps window (TOR-T12 chat 22).
- `round_frames.py`: a round's frames files at a glance: frames a second, the gaps between frames, the game's own work
  a frame and the sim's ticks, from 6 s on (TOR-T12 chat 22).
- `lan_cert.sh`: the https preview's certificates for a phone round (`vite preview --mode https`, `.cert/`,
  git-ignored): a local authority the phone is told to trust and the server certificate it signs, the authority's
  key deleted at once (TOR-T12-Q75, Q76), since iOS 27 runs a plain-http page's scripts without the JIT.
- `lan_ca.ts`: the previews' `/lan-ca.cer`, the authority's certificate as the phone downloads it to install as a
  profile; wired in `vite.config.ts` (TOR-T12-Q76).
- `tls_log.ts`: the https preview's connection log, wired in `vite.config.ts`: a line for each connection and, for a
  failed one, what it was (plain http on the https port, a refused certificate, bytes that are not TLS), so a phone's
  "the network connection was lost" can be read on the PC (`preview_logs`, search `[tls]`; TOR-T12 chat 23).
- `stage_shots.mjs`: shots of a level with the saucer staged at a point and a size step, the HUD hidden, with each
  shot's triangles, draw calls and logged errors; needs the `browser-game-kit` skill (TOR-T21).
- `shots_same.mjs`: whether two folders of staged shots show the same picture: pixels over 8 of 255 outside the
  saucer's box, against a bound (0.5% by default); exit 1 over it (TOR-T35: the pack against the build before it).
  Pass: the packed build, at most 0.15%; fail: the Farm atlas swapped for the Meadow one, 6.9% to 16.3%.
- `noclock_probe.ts`: the test bots on every level under the game's pull with no clock, `[seeds] [longest rise,
  s]`: wins, median, 90th percentile and longest time per skill (TOR-T19, Done when 4).
