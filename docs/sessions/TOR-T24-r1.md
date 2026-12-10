# TOR-T24 round 1: sheet 1's pick, the kit's style (~10 min)

## Why

Sheet 1 shows the game's eight screens at the phone's size over shots of the Farm, painted three ways: A, space
toy (our own style model, chunky gloss on sci-fi shapes); B, alien tech (the style model, metal rim, glass face,
cyan glow); C, the control (the base model on A's words, without our style model). Every word on the screens is
text drawn by the page; the pictures carry none. Last time the pictures' cut-outs were rough: outlines and glows
shaved off, grey left in corners and shadows, cracks in the pause bars. They are now cut a new way: each picture
was redrawn once on black and once on white, and the difference between the two gives the see-through edge, so
glows and soft shadows stay and no grey is left. This round picks the option, the typeface and the panels' colour;
sheet 2 then draws the HUD and the icons in the picked style.

## Where to start

- On the PC, in your browser at 100 % zoom: http://localhost:5181/art/sheets/TOR-T24-sheet1.html (the worktree's
  dev server, already running).
- The page shows the three options one under another, eight screens each. The links at the top ("Type: Fredoka,
  Lilita One") switch the typeface on every screen. To see one screen of all three side by side, add `?screen=N`
  to the address (N from 1 to 8; the screens' captions give the numbers), for example
  http://localhost:5181/art/sheets/TOR-T24-sheet1.html?screen=4
- The cut-outs up close, every piece on the panels' navy and on light grey at about three times its size on the
  page: http://localhost:5181/art/sheets/TOR-T24/cuts-after.jpg , and the old cuts for comparison:
  http://localhost:5181/art/sheets/TOR-T24/cuts-before.jpg
- Read-only: nothing on the PC changes.

## Rows

- **R1 The cuts.** Open cuts-after.jpg, then look at the HUD (screen 3: the clock dial, the pause icon), the win
  card (screen 4: the coin, the yellow button) and the pause card (screen 7: the panel, the sound and gear icons) of
  each option on the page. Are the edges clean now: full outlines, B's cyan glow kept, no grey patches in corners
  or under shadows, no cracks in the pause bars? Pass: nothing rough you would fix. Fail: name the piece and the
  option (e.g. "B gear: outline bitten at the top").
- **R2 The option.** Which option do you pick: A, B or C? Look at all eight screens of each; the kit's job is to
  read at a glance over the sunny farm, with the yellow button the one thing that says "tap here".
- **R3 The typeface.** With the links at the top, compare Fredoka and Lilita One on the title (screen 1), the win
  card (screen 4) and the HUD (screen 3). Which one?
- **R4 The panels' colour.** The panels (pause, race results, the upgrade rows) are dark navy, drawn by each option
  a little differently: A `#242f47` (a greyer navy), B `#1f2c42`, C `#171c33`; on the sheet all three are solid. The
  plan was `#16243a`, a little see-through (TOR-T24-Q14). (a) the plan's navy, made a little see-through in the
  build, (b) the option's own drawn navy, or (c) another colour (name it)?
- **R5 Anything to change in your pick.** Piece by piece in the option you picked: the yellow button, the round
  buttons, the panel, the clock dial, the coin, the gear, pause, sound and plus icons. Any piece you want redrawn
  or taken from another option (e.g. "A, but B's gear")? Or "none".
- **R6 Anything odd.** Anything else that looks wrong or that you noticed.

Reply in one line, e.g. `R1 pass · R2 A · R3 Fredoka · R4 a · R5 none · R6 none`.

## Automatic (done)

- The new cuts (`art/generated/tor_t24_kit/matte.py`, from two edits of each pick on black and on white, 54 edits
  with ComfyUI, the base model): all 27 pictures pass its drift guard (no edit shifted against its pick; the solid
  object's colour within 20 levels). The guard's proof: a copy of A's coin edit shifted by 4 px stopped it with
  exit 1; the real pair passed with exit 0. The wide buttons first came back 22 px off and smaller; padded to a
  square before the edit, they pass.
- Looked at every final on navy, light grey and green, and the corners of B's gear, C's pause, B's plus, A's coin
  and the three buttons at 3x: full outlines, no grey, no cracks. Fixed on the way: a faint haze widened every crop
  (now cut by a floor measured in the picture's border), an orange speckle on C's button face (the solid object now
  keeps the original picture's pixels), lone specks that set C's round button's crop, and a pale cream halo that the
  black edit added round A's and C's buttons (cleared on A and C, whose prompts asked for no glow; B keeps its glow).
  The halo rule's proof: cut at 90 % alpha it bit into C's cream frame (seen at 3x); at 50 % the frame is whole and
  A's halo is gone.
- All panel and button faces are solid on the sheet (after the round check's fix, below). Measured drawn navies:
  A `#242f47` is 21.0 (protan) from the purple size class `#7a4ab0` by `palette_check.py`, under the 24 of
  TOR-T24-Q14; so is B `#1f2c42`, 22.2; C `#171c33` passes, 25.9 (the plan's navy 24.1). The build can recolour the face in code if R4 keeps `#16243a`.
- A rerun of `matte.py` and `finals.py` rebuilds all 27 pictures byte for byte (md5). The pictures are on screens 2
  to 8; screens 3, 4 and 7 were looked at in the browser.
- **The round check** (one `round-checker` run, 9 checks, 27 pieces and the page's CSS): 9 findings, 7 fixed, 2 open.
  Fixed: R1 sent the user to screens without the pause icon, dial or plus (now screens 3, 4, 7); R4 said every
  panel was `#16243a` and see-through (now each option's drawn colour and the plan); the faces of B's round button,
  B's and C's plus were 84 to 96 % opaque, and A's gear faintly tinted (the face's ring is now drawn at 80 %, and
  50 to 90 % alpha stretched to solid at 90 %: all centres 100 %); C's button rim had bands and ragged steps where
  the pick's pixels met the rim (a feathered switch; looked at 3x, smooth); the message's rows were cut short and
  named repo paths (the rows go in full, with the server's links); "screens 3, 4 and 7" (now 2 to 8); "looked at on
  green" (the checker's own green renders, and mine of C's button, C's round and the faces). Open: C's dial has a
  1 px dark ring at its outer edge on light grounds (not on the navy or the farm's green; at page scale about a
  third of a pixel); A's sound icon keeps the pick's own light grey shadow patch between speaker and wave (6 x 5 px
  of 128, about 1 px on the page). The buttons' crops keep 5 to 11 px of near-empty margin: the button sits about
  2.5 CSS px inside its box (minor, not changed). The checker's proof lines: the drift guard returned DRIFT for A's
  coin edit shifted 4 px, 1 px and scaled to 97 %, and passed the real pairs; the halo rule at 90 % removed 9.9k
  pixels of C's frame, at 50 % none; the 9-slice numbers equal `finals.py`'s rule; all 32 picture links on the page
  answer 200. 
- **The second check run** (chat 5, the first check's fixes only; 27 pieces against their version before the fixes,
  8 screens): the pictures hold, 6 findings, all true and fixed: B's panel colour was the old see-through one (now
  `#1f2c42`); B too misses the 24 bar; R4's list named the fail card, which has no panel, and its reply "keep" fitted
  two choices; the coin pill's plus sat on a second green disc drawn by the page (the disc removed); the race card's
  panel pinched to points at 60 px (its corners drawn at 15 px instead of 26; the small price buttons, 14 instead of 22); this bullet. Cannot tell: the page in
  the user's own browser window.
- **Lines across the buttons and panels** (found by chat 5 in the app's browser pane): the nine slices of a button
  picture show hairlines between them when the page is drawn at a fractional scale. Each button and panel is now
  drawn once into a single picture (`bakeSlices` in the page). Proof: the same pane at the same scale showed the
  lines before and none after.

## Results

2026-12-10, in the chat. The user's reply: "Q1 - B, Q2 - Fredoka, Q3 - A, R5 - all good, R6 all good".

- **R1 The cuts:** not answered by its own number; nothing named under R5 or R6, both "all good", so taken as a pass.
- **R2 The option:** B, alien tech (TOR-T24-Q16).
- **R3 The typeface:** Fredoka (TOR-T24-Q17).
- **R4 The panels' colour:** "A", read as choice (a): the plan's navy `#16243a`, a little see-through, set in the
  build (TOR-T24-Q18).
- **R5 Anything to change:** none.
- **R6 Anything odd:** none.
