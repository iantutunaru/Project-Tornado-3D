# TOR-T33 The logo, the icon, the race's screens, and art where a placeholder is left

**Model:** Opus, high effort. **Size:** 2 chats (the question round, the inventory and one option sheet; the build with its phone look, the read
of the diff and the close); 3 (chat 1: the inventory, the round and TOR-T35 filled it to its quiet zone; chat 2 the sheet and its pick, chat 3 the
build, the phone look, the read and the close); 4 (chat 2: the pictures and the sheet reached the quiet zone before the pick; chat 3 the pick
round, chat 4 the build, the phone look, the read and the close); 5 (chat 3: sheet 1's pick asked for redraws, so a sheet 2
was made and reached the quiet zone before its pick; chat 4 sheet 2's pick and the build, chat 5 the phone look, the read
and the close).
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
| TOR-T33-Q1 | 2026-12-12. **No references from the user; the art carries the game's idea and its character** (the user: "none, let's try to get the games idea and character across"). What must survive, read from the vision and `art/hero/`: the cat pilot as it is (TOR-Q44, TOR-T03-Q8), an alien cat crew collecting from a farm with a saucer and its beam, cute and funny at once (Q3), the kit's alien tech look (TOR-T24-Q16). ref-13 stays the only outside look reference; chat 2 gathers no more. No lens bites: the process rule, SU-Q371. |
| TOR-T33-Q2 | 2026-12-12. **Every placeholder gets new art, P1 to P7** (the user: "A"): the logo, the icon, the star, the Restart arrow, the music note, the race's pieces, the album's card frames. The sliders, the upgrade pips, the order's bar, the green marks and counts, the dial's ring and the mock ad's burst and ring stay drawn in code. Pillar 2; Rogers lvl 8, "Icons"; Schell #66 Channels and Dimensions, ch. 15. Not taken: (b) the card frames left; (c) only the ticket's named pieces and the arrow. |
| TOR-T33-Q3 | 2026-12-12. **The logo: the words with the cat in its saucer, two layouts, beside the words alone as the control; cute and funny at once** (the user: "agreed, it needs to be cute and funny at the same time"). The letters are set from Fredoka in code (the image tool misspells, pitfalls); the image tool paints only the plate, the saucer and the gloss around them. Pillar 4; Schell #66, ch. 15; Sellers ch. 4. Not taken: (c) the saucer and beam as part of the words. |
| TOR-T33-Q4 | 2026-12-12. **The icon's sheet: the cat's face in its dome, the saucer beaming up a farmer or a cow, the cat in its saucer with the beam; at 180, 64 and 32 px** (the user: "agreed"). Pillar 2; Rogers lvl 8, "Icons". Not taken: (d) a letter mark. |
| TOR-T33-Q5 | 2026-12-12. **The race's screens keep their layout and get painted pieces, rival crews and beam lanes** (the user: "B"): five saucers in the racers' colours, each rival's with a small cat crew recoloured from the hero, the player's own cat in the cyan one; gold, silver and bronze medals; a finish banner; the clock; the lanes as glowing beam tubes, the player's cyan; a bigger heading. The five lanes, the player's first, and the button on the card's spot stay (TOR-T05, TOR-T03-Q11, Q12). On the sheet beside (a), the pieces alone. Pillar 4; Schell #68 Moments, ch. 16; TOR-T05-Q13. Not taken: (c) a new layout. |
| TOR-T33-Q6 | 2026-12-12. **The star's sheet: the kit's unused star with a painted socket, and a new gold star and socket by `torui`, two seeds; at the five sizes in use, 15 to 60 px; the fill and lose animations kept** (the user: "agreed"). Pillar 2; Rogers lvl 8, "Icons". |
| TOR-T33-Q7 | 2026-12-12. **The farmers keep their clips; the download's room comes from a ticket of its own, TOR-T35, after this one and before TOR-T27** (the user: "keep the clips, and write the ticket. So this give us more room in this ticket"; TOR-Q59). TOR-T14-Q15 stands. Read as: this ticket's pictures need not be squeezed under the 0.30 MB left today, since TOR-T35 frees about 4.6 MB; each is still WebP at the kit's sizes. Pillar 1 (the farmers' flail on the lift) and the vision's Tone; no lens beyond. Not taken: one idle clip for every farmer (about 0.75 MB). |
| TOR-T33-Q8 | 2026-12-12, sheet 1's pick. **The logo: B, the saucer landed on the words with the cat cheering, with "Cat" styled and the cat lifted so it shows above the cockpit's grey inner rim; sheet 2 shows three stylings: ears on the C with a tail off the t, "Cat" in the cat's own silver and teal, the "a" as a cat face** (the user: "I think we can go further by stylizing "Cat" from "CatVaders" and the cat in the saucer is omitted by the grey part of the cockpit inside"; read back as B with the stylings, confirmed). Pillar 4; Sellers ch. 4 (one main cat on home); Schell #66, ch. 15. Not taken: A, the saucer over the words; C, the words alone. |
| TOR-T33-Q9 | 2026-12-12. **The icon: III, the cat in its saucer with the beam, on the phone's home screen (180 px); I, the cat's face in its dome, in the browser's tab (32 and 64 px); in both the cat drawn whole, above the dome's base and the saucer's rim** (the user: "agreed, but again cat is omitted by a part of the cockpit"). Pillar 2; Rogers lvl 8, "Icons"; Schell #66, ch. 15 (at 32 px only the face survives). Not taken: III or I everywhere; II, the cow. |
| TOR-T33-Q10 | 2026-12-12. **The race: (b), the crews and the beam lanes, with the climb's heading at (a)'s size on one line; the finish banner at its own proportions above the lanes, not stretched over them; the big medal's ribbon painted with a glow, not a flat cyan** (the user: "b, but the button's frame is misalgined, finish line is stretched and overlaps the race lanes, the cyan mark above the medal is plain color, so it doesn't read as glow"; the heading read back: "One line"). The misaligned button frame is the sheet's own fault: the game draws the race's buttons whole (`art/sheets/TOR-T33/inventory-screens.jpg`, 15-race-turn and 16-race-results); sheet 2 draws them as the game does. Pillar 4; Schell #68 Moments, ch. 16. Not taken: (a), the pieces alone. |
| TOR-T33-Q11 | 2026-12-12. **The star: N1, the new gold star and socket at seed 11** (the user: "N1"). Pillar 2; Rogers lvl 8, "Icons". |
| TOR-T33-Q12 | 2026-12-12. **The music note at seed 11; the Restart arrow drawn again, both seeds read as janky; sheet 2 shows new ones** (the user: "both restart buttons look too janky, music icons seed 11"). Pillar 2; Rogers lvl 8, "Icons". |
| TOR-T33-Q13 | 2026-12-12. **The album's card frames at seed 11** (the user: "seed 11"; the recommendation was 23). The album's cut title ("lbum") is the sheet's own fault: the game hides the coin chip on the album (`src/ui/meta.css`, `.top-bar[data-mode=album] .pill`; the title whole on the dev build at 390 by 664, chat 3). Pillar 2. |
| TOR-T33-Q14 | 2026-12-12. **Every ad button (the win card's, the fail card's, the race's fail card's) gets a colour of its own, set apart from Play again without pulling the eye from Continue; now, with two or three colours on sheet 2 beside today's, built in chat 4** (the user, on Q4: "should probably make the watch ad button a different color, which wouldn't distract from continue but separate it from play again?"; asked now or backlog: "Now, on sheet 2"). Pillar 2; Rogers lvl 8, "Icons" (colour by family). |

## Handoff

Chat 3 ran sheet 1's pick (TOR-T33-Q8 to Q14) and made sheet 2 for what the pick sent back; it reached its quiet zone
(260k) as sheet 2 was finished, so sheet 2's pick is chat 4's (run log, chat 3).

**Chat 4: sheet 2's pick, then the build.**

1. Show the user `art/sheets/TOR-T33-sheet2.jpg` (or `/art/sheets/TOR-T33-sheet2.html` on `npm run dev`; `?only=<id>`).
   Its rows: 1 the logo B in three stylings of "Cat" (S1 ears on the C and a tail off the t, S2 "Cat" in silver and teal,
   S3 the "a" as a face); 2 the icon as picked (III at 180 px, I at 64 and 32, a tab at 16), the cat now in front of the
   cockpit; 3 the race (b) fixed, the ribbon at seeds 11 and 23; 4 four Restart arrows (A11, A23, B11, B23); 5 the ad button
   navy (today), purple, green, teal; 6 the note and the frames as picked.
2. The round, grilling and design-lenses on each open row, log TOR-T33-Q15 on. To put in the questions, seen on the
   sheet: S1's tail hides between the t and the v at 46 px and its ears read small; S3's face is about 3 px eyes at
   phone size; A23 has a stray teal stroke inside its ring on dark grounds; purple ties the ad button to the mock ad's own
   sky (Rogers lvl 8, "Icons", colour by family). Recommendations to weigh: S2 (reads at every size), B11 or A11, purple,
   the ribbon s23 (a medal ribbon's own shape). Row 2 and the fixes in row 3 are for the user to confirm, not to pick.
3. A row that needs another redraw: `art/generated/tor_t33/README.md`, "Sheet 2" (the job files re-make every picture).
4. The build, after the pick: the picks into `src/race/` and `race.css` (the module imports nothing outside itself; its
   pictures live in `src/race/`), `src/ui/` (the logo on home and the title; the star, the arrow, the note, the frames;
   the ad button as a plate of its own beside `smallPanel` in `src/ui/plates.ts`), `index.html`'s icon files (III as
   `apple-touch-icon` 180, I as the 32 and 16 favicon). The sheet's CSS on the race's own classes is the start; the
   banner's three pieces need the climb's top padding. Then the play check with a reading that fails before (the race's
   pictures drawn), TOR-T29's ticket without the logo and the icon, and the download's size with `build_size.mjs`.
5. The hand-over for chat 5: the phone look, the read of the diff, the close.

**Gotchas.**

- Never into the image tool: a Synty file, a render or a screenshot of the game, or the look references (TOR-Q13, TOR-Q10);
  a job's reference pictures come from `art/hero/` or this ticket's own runs.
- A sheet that links `style.css` in its page draws the race's buttons and box broken on the dev server: Vite puts the
  race's own `race.css` import after the links, and its plain yellow beats the kit's plate. Sheet 2 imports the CSS in its
  script in the game's order (race first, as `src/main.ts`). The game itself is right (inventory shots 15 and 16).
- On the album the coin chip is hidden (`.top-bar[data-mode=album]`); a sheet that shows the bar in another mode cuts the
  title.
- The matte jobs ran about 10 s each this time (45 s in chat 2); run them in the background either way.
- Until TOR-T35 the build has about 0.30 MB of room; Q7 reads that this ticket need not squeeze, each picture still WebP
  at the kit's sizes.

**Start line.** **Model:** Opus, high effort.

```
Read docs/tickets/TOR-T33-logo-icon-race-art.md and do it.
```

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

- **Round 1** (grilling and design-lenses on each question): the user's answers are TOR-T33-Q1 to Q7; the download's room
  goes to TOR-T35 (TOR-Q59). The Size raised to 3: chat 1 reached its quiet zone (260k) before the sheet.
- **Helpers:** none. Peak context about 265k. Servers: the dev server started for the shots, stopped.

### Chat 2 (2026-12-12, Opus 5.5, high effort; under the coordinator)

- **The pictures** (`art/generated/tor_t33/`, its README): `make_jobs.py`, 19 pieces at seeds 11 and 23 with `torui` at step
  1250 (38 jobs, about 14 s each, all usable on the first run): the star and two sockets, the arrow, the note and note-off,
  the clock, the finish banner, the beam tube, three card frames, the logo's plate (guided repaints), the front and side
  saucers, the medal and the icon's three scenes (from words). Cut with the kit's two-background matte (copied, `N` and `G`
  options); `matte.py --picks` exit 0 after three black edits were moved back by 1 px (`*_k_raw.png` kept). Banner s11 had
  uneven squares at its left end; s23 was cut instead.
- **The cat set in** (`compose.py`, `places.json`): from `art/hero/pilot.py`'s poses; the cheer in the logo's saucer and the
  beam icon, the idle in the dome icon and the race's cyan saucer; four crews are the idle with its grey skin recoloured to
  each racer's colour, their saucers the side saucer with its cyan turned to that colour. The two-background cut leaves a
  painted dome solid (alpha 255 at its middle, measured), so the glass is laid back over the cat in code.
- **The silver, bronze and steel medals** are the gold one recoloured (`finals.py`); the first silver came out near white
  and was darkened. **The sheet** (`art/sheets/TOR-T33-sheet1.html`, `.ts`; pictures in `art/sheets/TOR-T33/s1/`, 41 WebP,
  411 KB): six rows drawn with the game's own screens; the JPG is the page at 2500 by 4760 (`shot.mjs`). Checked on the
  shot: every cell drawn, no console error; the settings' cells first showed no music row (a second settings screen lay
  over the first), fixed and shot again.
- **Not done:** the pick round. The chat passed its quiet zone (264k) as the sheet was finished; the round is chat 3's,
  the Size raised to 4.
- **Helpers:** none. Servers: ComfyUI and the dev server started here, both stopped.

### Chat 3 (2026-12-12, Opus 5.5, high effort; under the coordinator)

- **Sheet 1's pick** (grilling and design-lenses on each row): TOR-T33-Q8 to Q14. Read back with the user: the logo as B with
  the stylings, the climb's heading on one line, the ad button now (on sheet 2) rather than in the backlog.
- **Checked against the game:** the album's cut title and the race button's misaligned frame on sheet 1 are the sheet's
  own faults. The album hides the coin chip (`meta.css`; the title whole on the dev build at 390 by 664). The buttons: Vite
  puts `race.css`, imported by the race's screens, after the sheet's linked `style.css`, so `.race-btn`'s yellow beat
  `.plate` (computed: background-color yellow, background-image none); the game imports the race first. Sheet 2 imports the
  CSS in that order; checked on its shot, the buttons and the box whole. Failed case: the same shot with the links in the
  page drew them broken.
- **The cat in front of the cockpit** (the user's sketch: not higher, in front of the floor): `compose.py` and `places.json`,
  checked on the composed pictures (the logo's saucer, both icons, the five crews).
- **Sheet 2's pictures** (`art/generated/tor_t33/README.md`, "Sheet 2"): 6 jobs by `torui` 1250, all usable; 12 matte jobs,
  `matte.py` exit 0 with no shift; the banner's chequer period measured at 77 px; 27 WebP, 434 KB. **Sheet 2**
  (`art/sheets/TOR-T33-sheet2.html`, `.ts`, `.jpg`, 2503 by 5705), shot with `browser-game-kit`'s `shot.mjs`: every cell drawn,
  no console error; the ad row's control first drew without its plate (the colour rule matched it), fixed and shot again.
  `npx tsc --noEmit` exit 0.
- **Not done:** sheet 2's pick; the chat reached its quiet zone (260k) as the sheet was finished. The Size raised to 5.
- **Helpers:** none. Servers: ComfyUI and the dev server started here, both stopped.
