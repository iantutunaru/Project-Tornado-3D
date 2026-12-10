# TOR-T24 round 2: sheet 2's picks, the HUD and the icons (~10 min)

## Why

Sheet 2 shows what is on the screen while you play, in the kit you picked (alien tech, Fredoka), and every icon the
game will need. The goals' pictures are the game's own models. The number is what is left to take; a padlock means "too
big for you yet" and pops off when the saucer is big enough; the clock turns red for the last 5 seconds. This round
picks the goal bar, the edge arrow and the size ring, and lets you send back any icon. The next step builds them.

## Where to start

- On the PC, in your browser at 100 % zoom: http://localhost:5181/art/sheets/TOR-T24-sheet2.html (the worktree's dev
  server; the pictures of the goals take a few seconds to appear).
- Everything is at the phone's size. The clocks run and start again; `?t=4` at the address's end holds them at 4 s.
- Read-only: nothing on the PC changes.

## Rows

- **R1 The goal bar.** Section 1, the three columns. Each shows two goals in play, then four strips: the barn, one
  goal, the widest level, and a goal done. Which one: A, chips (one plate a goal); B, the client's order slip with the
  client's stamp; or C, joined (the clock and the goals in one piece)? Look for: which thing to find, how many are left,
  how much of the farm is covered.
- **R2 The goal's signs.** In the bar you picked: can you tell each picture apart, is the padlock clear, is the green
  tick clear? Pass, or name what is not (for example "the fence is hard to tell").
- **R3 The clock.** Watch one run into its last 5 seconds: red ring, big red number, one beat a second. Right, too much
  or too little?
- **R4 The edge arrow.** Section 2. A, triangle; B, bubble with the thing inside; or C, chevron?
- **R5 The size ring.** Section 3, round the light under the saucer. A, white as now, or B, cyan over a dark track?
- **R6 The icons.** Section 4, 18 of them. Any you want redrawn? Name it and what is wrong, or "none".
- **R7 Anything odd.**

Reply in one line, e.g. `R1 B · R2 pass · R3 right · R4 B · R5 B · R6 none · R7 none`.

**Recommended:** R1 B (one compact piece that covers less of the farm than C, and it tells the story: a client's order;
the stamp is decoration, which is what it costs), R4 B (it says what is over there as well as where; it is the biggest
of the three), R5 B (white then means only "goal").

## Automatic (done)

- Every bar fits its row: in all 15 rows the pause button stays 8 px inside the phone's edge. Fail case: a copy with
  four goals pushes it 53 px outside.
- The 19 new pictures passed `matte.py`'s drift guard (unchanged since chat 4, where a 4 px shift failed it); a rerun
  of `finals2.py` rebuilt kit B byte for byte (md5).
- Looked at in headless shots at 2x: the three bars, the dial at 9 s and 4 s, the three arrows, 16 of the 18 icons.
  Not looked at close up: the trophy and the star at the size used.
- Drawn by the page, not by the game: the size ring (over a shot that has the white one) and the bars.
- **The round check:** not run yet.

## Results
