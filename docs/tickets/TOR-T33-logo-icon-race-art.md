# TOR-T33 The logo, the icon, the race's screens, and art where a placeholder is left

**Model:** Opus, high effort. **Size:** 2 chats (the question round, the inventory and one option sheet; the build with its phone look, the read
of the diff and the close).
**Depends on:** TOR-T25 (home, the cards and the shop as they ship), TOR-T30 (the stars on them, TOR-Q56). **Settles:** the game's logo and icon, the look of the race's screens, and
that no placeholder art is left on any screen (TOR-T25-Q12).
**Touches:** `src/race/` (its screens and `race.css`; the module still imports nothing from the 3D code), `src/ui/` (the kit's pictures, the logo on
home), `index.html` and the icon's files, `art/hero/`, `art/generated/`, `art/sheets/`, `tools/play_check.json`, `docs/sessions/`,
`docs/tickets/TOR-T29-page-readme-note.md`, this file, its row in `docs/tickets/README.md`. It uses the GPU and shares `src/ui/` with TOR-T25,
TOR-T27 and TOR-T30, so it never runs beside one of them.
**Skills:** `image-pipeline`, `design-lenses`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Asked by the user in TOR-T25's round 1 (TOR-T25-Q12, 2026-12-11): the game's logo and icon, better race screens, and new art wherever a
placeholder is left.

1. **The inventory:** every picture and shape on every screen, marked final or placeholder, from shots of the running game.
2. **The logo and the icon:** the name on home is text today; TOR-T29's store page takes both from here and keeps the cover.
3. **The race's screens:** the saucers, the medals and the climb are plain CSS shapes in `src/race/race.css` (TOR-T25 chat 2).

## Facts to check when the chat starts

- The race's screens as TOR-T03-Q11 and Q12 left them: the race's box takes its height from the card's, and its button stands where Continue was.
- The kit's style model `torui` at step 1250 (TOR-T24-Q12) paints new icons and plates; the cat's parts are `art/hero/`'s.
- Never into the image tool: a Synty file, a render or a screenshot of the game (TOR-Q13), or the look references of TOR-Q10.
- The download's size against about 15 MB (criterion 14), with `build_size.mjs`.

## Done when

1. The inventory is in the run log, and the user has said which placeholders are replaced.
2. One option sheet at phone size, with the user's own references asked for first (SU-Q371): the logo, the icon at its real sizes, the race's
   screens, two to four options each; picked.
3. The picks are in the game; the play check passes, with a reading that fails on the build before this ticket (the race's pictures are drawn).
4. TOR-T29's ticket no longer holds the logo and the icon.
5. The user has seen the screens on the iPhone 13. `npm test`, `tsc` and the read of the diff are done.

## User steps

A question round with references; one sheet pick; a short look on the phone.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log

### Chat 1 (2026-12-12, Opus 5.5, high effort; under the coordinator)

**Facts checked at the start:**

- The race's screen after a win takes its height from the card (`--race-tall`, `src/race/race.css`) and its button stands on
  the card's own: true, `13-win-card` and `15-race-turn` below put Continue and Next level on one spot (TOR-T03-Q11, Q12).
  The host already dresses the race's boxes and buttons in the kit's panel and button (`src/ui/plates.ts`); what is plain CSS
  is inside them: the saucers, the lanes, the finish line, the medals, the clock chip.
- `torui` at step 1250 is in ComfyUI (`models/loras/tor/torui_1250.safetensors`); the image tool's check says `generate: ready`.
- The download (`build_size.mjs` on a production build of `683f7bd` in the chat's scratch folder, the game page): **14.70 MB
  raw, 8.06 MB gzip, 7.28 MB brotli**, against about 15 MB raw (criterion 14, counted raw since TOR-T12). The room left is
  about 0.30 MB; TOR-T14's clips (`farm_clips.bin`, 2.08 MB raw) are most of the rise from TOR-T03's 12.4 MB. A kit
  picture is 2 to 17 KB as WebP, so this ticket's art fits if each picture stays that small.
- `index.html` has no icon: no `link rel="icon"`, no `apple-touch-icon`, no manifest. The browser's tab and the iPhone's
  home screen show their defaults.
- `src/ui/kit/star.webp` (TOR-T24's sheet 2) is in the kit but used nowhere.

**The inventory** (`art/sheets/TOR-T33/shots.mjs`, every screen of the dev build at 390 by 844, 3x, a race running and
an ended one seeded: `inventory-screens.jpg`; `crops.py`'s close-ups of the code-drawn pieces: `inventory-closeups.jpg`;
the 17 shots stay in the scratch folder):

- **Final, painted** (the kit by `torui`, TOR-T24; the cat and the cabins, TOR-T03; the ad's picture, TOR-T25): the
  button, panel and slip plates; the round button and the dial; the coin, plus, gear, close, home, pause, lock, tick,
  stamp, bubble, size, speed, time, shop, album, ad, sound and sound-off icons; the cat and its dens; the mock ad's
  picture; the album's pictures of the models (made by script); the Fredoka type.
- **Placeholders** (numbers as in the close-ups):
  - P1 the name on home and on the title (1, 2): text in the kit's heading type, no logo.
  - P2 the icon: none.
  - P3 the star (3 to 6): the SVG stand-in of TOR-T30, in five places: the win card, the HUD's row, home's total, the
    level tiles and the Levels tile.
  - P4 the Restart arrow (7): the SVG stand-in of TOR-T34, in the pause.
  - P5 the music note in Settings (8): an SVG drawn in code beside the painted speaker.
  - P6 the race (9 to 12): the five racers' saucers (home's card, the climb, the fail card's line, the results), the
    lanes, the finish line, the prize medals, the results' big medal, the clock in the countdown chip.
  - P7 the album's card frames (13): CSS gradients (a blue back, an orange one for people, navy when locked).
- **Plain shapes kept by design, unless the user says otherwise:** the sliders' track and knob (8), the upgrade pips
  (14), the order's progress bar on the fail card (12), the green marks and counts, the dial's ring, the mock ad's price
  burst and timer ring (15).

**Where the download's room could come from** (the user, after the round's preface: "replace the animations with a single
idle animation to get more space. Any other places where we can get more space?"; measured in this chat, nothing changed
yet):

- `farm_kinds.glb`, 9.03 MB: its geometry is 5.91 MB of 32-bit floats; the same accessors as 16-bit positions and
  texture coordinates and 8-bit normals and colours (`KHR_mesh_quantization`, which three's GLTFLoader reads with no
  decoder) come to 3.15 MB by their counts. Its five 2048 atlases are 3.06 MB of PNG; Pillow's lossless WebP of the same
  pixels is 1.24 MB, WebP at quality 90 is 0.42 MB (`EXT_texture_webp`).
- `farm_clips.bin`, 2.08 MB: the three farmers' bodies 0.96 MB (32-bit floats) and the motion 1.13 MB: the work clips
  0.62, the wave 0.38, the flail 0.13 (frames times 165 texels times 8 bytes, from its header). One idle clip of about
  3 s for each of the three farmers would be about 0.38 MB, so about 0.75 MB saved.
- The ground's three PNGs, 0.67 MB: lossless WebP 0.51 MB. The music: two AAC loops at 98 kbps, 1.40 MB.
- On itch.io, `html-classic.itch.zone` sends JavaScript and HTML gzipped (`Content-Encoding: gzip` on Sushi Parade's
  `game-*.js`, curl with and without `Accept-Encoding`) and WebP as it is. Whether it gzips a `.glb` or a `.bin` is not
  known: Sushi Parade has neither.
