# TOR-T35 The download's size: the models' and the ground's files made smaller, nothing on screen changed

**Model:** Opus, high effort. **Size:** 1 chat [I] (the build steps' change, a before and after sheet of the same views, the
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

## Handoff

## Run log
