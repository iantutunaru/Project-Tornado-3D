# TOR-T32 chat 2's measures (docs/research/mobile-3d.md, section C)

Scratch probes pasted into the dev page (`npm run dev`, `?test&fresh&noclock&level=N&stage=x,z,5&stand`); they change
no game code. The three.js module URL carries Vite's version hash of 2026-12-12 (`?v=d053de96`): take the current one
from the page's loaded resources.

- `split_probe.js`: one frame's calls, triangles, vertices and instances in view, per layer.
- `front_probe.js`: the share of pixels `FrontSide` changes, with its pass and fail cases.
- `scan_iframe_run.js`: every scan spot of round 1 staged on the PC; its output is `pc_scan.json`.
- `spots.json`: round 1's scan spots and their fps, from `node tools/stand_read.ts docs/sessions/frames --round t32-1-scan --json`.
  Its first row of each level (`stand 0,0,5`, 4 s) is the walk's settle, which the reader counted as a spot until chat 13's
  read of the diff; `pc_scan.json` holds the same rows, so `join.py` pairs them. Without those 20 rows the fit holds:
  vertices R² 0.727 against 0.716, draws 0.493 against 0.470 (chat 13, a scratch copy of the three files).
- `join.py`: joins the two and fits the loss (`python join.py`, run in this folder; writes `joined.json`, not kept);
  `join_fail.py` its fail cases (needs `joined.json`).

Chat 3's (2026-12-12):

- `chunk_draws.ts`: per level, the kind-and-variant groups today and with 32 m chunks (`node docs/research/t32/chunk_draws.ts`
  from the project root; the thing counts are the sim's, 410 at level 6 against the page's 424, not traced).
- `mutate.py`: runs a test file against mutated copies of its module in `.t32-mut/` (removed after), for the fail cases.
- `save_server.mjs`: takes PNGs posted from the dev page into `./shots` (port 5199, 20 min limit); `m2_crops.py` cuts the
  before, after and red-mask crops (3x) round a cluster of changed pixels. The M2 probe itself (the page's `__m2(level,
  spots)`: stage, pause, a shot with both sides, `FrontSide` on every opaque double sided material of an InstancedMesh, a
  shot, restored, a shot; the changed pixels clustered in 24 px cells) is described in the ticket's run log, chat 3.

Chat 4's (2026-12-12), for the M2 pick (TOR-T32-Q4, Q8):

- `m2_whole.mjs`: whole phone-size shots (390 x 699 at 2x, headless Chrome, the dev server) of a spot as shipped, with every
  opaque double sided bundle material front sided, and with `--keep corn` the same but the corn left two-sided, all in one
  paused page; with `--count` it checks the game's own `&faces=front` turns the same materials (8 of 8 spots: front sided as
  shipped plus those turned equals those front sided under the switch). The smallest saucer is step 1 (step 0 has no view).
- `m2_diff.py`: the shares that differ (pass: the same shot twice and the sides restored, 0 px at every spot; fail: front
  sided, 6 to 381 px).
- `m2_sheet.py`: the sheet, `art/sheets/TOR-T32-m2/whole/index.html` (A, B, C, each change ringed by an SVG over the
  picture). The user picked on lossless WebP (13 MB); the committed copy is `--lossy 90` (2.9 MB), the rings at the same pixels.

Chat 6's (2026-12-13), for TOR-T32-Q13 and Q14:

- `cards_phase.mjs`: a level's load headless (390 x 699, the dev server, a round page so the `card` marks are logged):
  `playable`, each card's ms and their sum; with a scratch timing in `kindPictures.ts` (not kept) it splits a picture into
  setup, render, read-back, colour loop and rim. Its round files land in `docs/sessions/`: move them out.
- `share.mjs`: one paused frame's triangles and vertices per scenery model and per thing (by material and vertex count),
  checked against the renderer's own totals (within 0.2% at every spot); `--played` lets the bot (`--bot=`, high by
  default) play the level until step 5, then stages the saucer at the spot. `share_read.py` groups them (trees, hedges,
  corn, wall, things matched to `farm_kinds.json` by triangles, farmers) and needs the bundle's list.
  `share_stand.json` is the stand at the five miss spots; `share_played_high.json` and `share_played_low.json` the
  same spots after the high and the low bot played.
- `steps.ts`: the step each level is won at, three skills, with no upgrades and with the expected ones, and the things
  still standing when step 5 is first reached (`node docs/research/t32/steps.ts --seeds 20`, under 2 s; its output of
  2026-12-13 is `steps_20seeds.txt`).

Chat 7's (2026-12-13), for TOR-T32-Q15:

- `played_scan.mjs`: the played stand's scan headless (390 x 699 at 2x, the dev server): each level opens with
  `&stand&played&botseed=<n>`, the low bot plays up to the level's biggest size in play (`PLAYED_STEP`, `src/platform/stand.ts`),
  then every scan spot is staged at that size and one paused frame counted (trees, other scenery, things, farmers), with the
  renderer's totals as the check that the hook saw the whole frame (`node docs/research/t32/played_scan.mjs 5180 1-20 0-2
  --json=<file>`; five processes by levels, 1-7, 8-12, 13-16, 17-18, 19-20, took about 15 minutes). Its output of 2026-12-13,
  the low bot, seeds 0 to 2: `played_scan_low.json`. `--extra=&bot=mid` plays another bot.

Chat 8's (2026-12-13), for round 3:

- `list_run.mjs`: a list of stands (`&rows=3`, `&rows=3c`) played headless to its end (390 x 699 at 2x, no `round=`, so
  nothing is sent): one line a row with its seconds, its `played_stop` event and any error, then the total
  (`node docs/research/t32/list_run.mjs http://localhost:4180 3c --limit 700`; the Chrome list took 373 s on 2026-12-13).

Chat 9's (2026-12-13), for TOR-T32-Q18:

- `simplify_probe.mjs`: what meshoptimizer's `simplifyWithAttributes` reaches on the heavy kinds of `farm_kinds.glb`, at
  targets of a half and a quarter and errors of 1, 2 and 4% of each model's size, with the share of vertices whose normal
  is off its face's (`node docs/research/t32/simplify_probe.mjs art/synty-converted/farm_kinds.glb --permissive`, under
  10 s; `--pos-only` welds on position alone). Without `--permissive` every model stays at 87 to 95% at a 2% error, the fail case.
  Its output with `--permissive`: `simplify_permissive.json`. Counts only: it writes no model.

Chat 10's (2026-12-13), for TOR-T32-Q18's sheet:

- `kinds_played.mjs`: the played stand as round 3 stood it (`&stand&played&botseed=<n>`), then at named spots one paused
  frame counted per scenery model, thing primitive and farmer (share.mjs's hook; the renderer's totals as its check, 0.12 to
  0.17% off at every spot) (`node docs/research/t32/kinds_played.mjs 5180 0 18:-16,48 20:18,18 --json=<file>`, about
  2 minutes a level). Its outputs: `kinds_played_low.json` (seed 0, the four heavy spots), `kinds_played_low_s1.json` and
  `_s2.json` (seeds 1 and 2, each level's worst spot). Chat 11, with the lighter models built (2c0f735) and the same spots
  and seeds: `kinds_played_lite_s0.json`, `_s1.json`, `_s2.json` (472,941 to 496,640; each spot saves exactly its copies'
  triangles, farmers and scenery as before).
- `kinds_read.py`: what the lighter models save at each spot: each heavy primitive drawn, matched to its row of
  `simplify_permissive.json` by triangles and vertices, times its instances, at a half and a quarter (2% error cap).
- `lighter_page.js`: imported into the dev page (`import('/docs/research/t32/lighter_page.js')`); `__lighter` makes the
  simplified copies in the page (as simplify_probe.mjs, normals rebuilt flat) and swaps them into the drawn meshes, puts
  them back, thins the drawn trees evenly by a triangle count and puts them back, and gives the canvas, the counts and where
  the heavy copies sit. The six copies took 93 ms on the PC. Editing it while a headless page runs makes Vite reload that page.
- `lighter_shots.mjs`: the sheet's shots at the four spots (as shipped twice, a half, a quarter, restored, the trees thinned
  to 520k), with the renderer's triangles for each; `lighter_sheet.py` makes `art/sheets/TOR-T32-lighter/index.html` from
  them (it stops if the second or the restored shot differs from the first).
