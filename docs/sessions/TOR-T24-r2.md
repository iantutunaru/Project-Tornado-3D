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

- **R1 The goal bar.** Section 1, the three columns. Each shows two goals in play, then four strips: the silo, one
  goal, two goals with bigger numbers, and a goal done. Which one: A, chips (one plate a goal); B, the client's order slip with the
  client's stamp; or C, joined (the clock and the goals in one piece)? Look for: which thing to find, how many are left,
  how much of the farm is covered (with two goals A is 158 to 177 px wide, B 210 to 229, C 290, of the phone's 390).
- **R2 The goal's signs.** The dark row under section 1 has all eleven goal pictures at the size used, numbered: can you
  tell each one? Then check yourself: 1 farmer, 2 crop, 3 crate, 4 fence, 5 tractor, 6 cart, 7 shed, 8 house, 9 greenhouse,
  10 barn, 11 silo. The fence (three loose planks, as in the game) and the shed (an open shelter) are the weakest. Is the padlock
  clear, is the green tick clear? Pass, or name what is not. The padlocks pop off and come back in a loop on this sheet;
  in the game each pops off once.
- **R3 The clock.** Watch one run into its last 5 seconds: red ring, big red number, one beat a second. Right, too much
  or too little?
- **R4 The edge arrow.** Section 2: it points to the nearest goal thing when none is on the screen. A, triangle; B, bubble with the thing inside; or C, chevron? All three
  nudge the same way here; B's picture stays upright whichever way it points.
- **R5 The size ring.** Section 3, round the light under the saucer. A, white as now, or B, cyan over a dark track?
- **R6 The icons.** Section 4, 18 of them. Any you want redrawn? Name it and what is wrong, or "none". The three to look
  at twice: the album (a cyan slab with a cat's face), the shop bag (its dark handle is faint on navy) and the trophy
  (shinier than the rest, with no dark outline).
- **R7 Anything odd.**

Reply in one line, e.g. `R1 B · R2 pass · R3 right · R4 B · R5 B · R6 none · R7 none`.

**Recommended:** R1 B (it tells the story, a client's order, and goes with "Order filled!" on the win card; it covers less
than C, but A covers the least, and B's stamp is decoration, which is what it costs), R4 B (it says what is over there as
well as where; it is the biggest of the three), R5 B (white then means only "goal").

## Automatic (done)

- Every bar fits its row: in all 15 rows the pause button stays 8 px inside the phone's edge. Fail case: a copy with
  four goals pushes it 53 px outside.
- The 19 new pictures passed `matte.py`'s drift guard (unchanged since chat 4, where a 4 px shift failed it); a rerun
  of `finals2.py` rebuilt kit B byte for byte (md5).
- Looked at in headless shots at 2x: the three bars, the dial at 9 s and 4 s, the three arrows, 16 of the 18 icons.
  The trophy and the star, at the size used: looked at by the round check.
- Drawn by the page, not by the game: the size ring (over a shot that has the white one) and the bars.
- **The round check** (chat 7): 15 findings, all fixed on the sheet, in the pictures or in these rows. The farmer's picture
  is now the bearded man in overalls (it was a boy in a T-shirt); the fence and the shed are seen from a better side; the
  trophy's scrap of shadow is gone; the goals shown can happen in the game; all eleven goal pictures are on the sheet.
  **Cannot tell from a sheet:** how the beat and the size ring feel in motion, the arrows pointing left, up and down, and
  what the pictures cost at a level's load on the phone (about 100 ms for all 13 on this PC). The built game settles them.
- **The second check** (the touched rows): nothing open. Three small findings, fixed: the names under the eleven pictures
  gave R2's answer away (now numbers), the bars' widths were the top example's only, the still cut off the last icons.
  The bars' fit again: 15 of 15 rows pass, its own fail case (four goals in B) 86 px outside.

## Results

2026-12-10, the user's words, and what each settles:

- **R1** "B": the client's order slip (TOR-T24-Q26).
- **R2** "yes, all good": the eleven pictures, the padlock and the tick stay.
- **R3** "all good": the clock's last 5 seconds as shown (TOR-T24-Q24 stands).
- **R4** "B (but remove the arrow from inside of the bubble and center the icon of the item inside and give it some space
  from the inner boundary": the bubble; its glass becomes a plain round window, only the metal rim keeps the pointed tip,
  the thing's picture stands in the window's middle with a gap round it (TOR-T24-Q27).
- **R5** "A": the size ring stays white, as now; nothing to build (TOR-T24-Q28).
- **R6** "all look good except speed rocket has flames coming out of the sides, and ad's triangle is lopsided, trophy is also
  drawn in different style to the rest of the icons": those three are redrawn (TOR-T24-Q29).
- **R7** "none".
