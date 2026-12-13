# TOR-T32 The frame rate, smooth in the heaviest view too

**Model:** Opus, high effort. **Size:** 1 chat, the first only; likely 3 [I] (the stand's link, the measuring round and what
costs the frames; the cuts with their round; the read of the diff and the close). The first chat writes the Size of the rest. 4 [I] (chat 1: the stand, the list and round 1 prepared; chat 2: round 1 read, the cuts; chat 3: round 2 and a pick if a cut shows; chat 4: the read of the diff and the close). 5 [I] (chat 2, TOR-T32-Q1: chat 2 research on ways that keep what is drawn; chat 3: the split and the fix or cut the research round picked, round 2 prepared; chat 4: round 2 read and a pick if a cut shows; chat 5: the read of the diff and the close). 6 [I] (chat 3: the build of TOR-T32-Q2 to Q7; chat 4: the M2 pick, round 2's list and checklist; chat 5: round 2 read and the defaults; chat 6: the play check, the read of the diff and the close). 8 [I] (chat 5, TOR-T32-Q13, Q14: chat 6: the cards made cheaper, the trees' share measured, the thinning sheet and its pick; chat 7: the pick built, round 3 prepared and run; chat 8: round 3 read, the play check, the read of the diff and the close). 9 [I] (chat 6, TOR-T32-Q15: chat 7: the played stand, the scan of every level that way, the trees' thinning and its sheet and pick; chat 8: the pick built, round 3 prepared and run; chat 9: round 3 read, the play check, the read of the diff and the close). 8 [I] (TOR-Q60: chat 7: the played stand, the scan, round 3 prepared and run; the trees only if spots beyond level 20's are heavy, and then they go to the user first; chat 8: round 3 read, the play check, the read of the diff and the close). 9 [I] (chat 7: level 18's spots go to the user, TOR-Q60; chat 8: the answer and round 3 ready and run, a thinning first if picked; chat 9: round 3 read, the play check, the read of the diff and the close). 11 [I] (chat 9, round 3: the holds at level 20 and level 18 miss in both browsers, TOR-T32-Q16: chat 9: round 3 read, the question round, the thinning's sheet and its pick; chat 10: the pick built, round 4 prepared and run; chat 11: round 4 read, the play check, the read of the diff and the close). 13 [I] (TOR-T32-Q18, lighter models first: chat 9: the simplifier measured on the five models; chat 10: the sheet against thinning and its pick; chat 11: the pick built, round 4 prepared and run; chat 12: round 4 read; chat 13: the play check, the read of the diff and the close). 14 [I] (chat 11: the pick built and checked, the quiet zone passed before round 4: chat 12: round 4 prepared and run; chat 13: round 4 read; chat 14: the play check, the read of the diff and the close). 13 [I] (chat 12, TOR-T32-Q21: round 4 prepared, run and read in chat 12, the misses accepted; chat 13: the play check, the read of the diff and the close). Ran 13.
**Depends on:** TOR-T27, or the last ticket before it that the user keeps in the release: it runs late, so that one pass covers all the
game draws, and before TOR-T28 (TOR-Q51). It moves up if the phone round of TOR-T23 or TOR-T14 misses the bar in play. **Settles:** that the game holds the frame bar on the iPhone 13 also where the picture
is heaviest, before it is published (TOR-T21-Q15).
**Touches:** `src/view/`, `src/platform/`, `src/input/drag.ts` and `src/main.ts` (the stand's link switch; the pixel ratio),
`tools/` (what measures, and the models' scripts if a model is made lighter) with a line each in `tools/README.md`, `art/sheets/`,
`docs/sessions/`, `docs/research/mobile-3d.md`, `AGENTS.md` (the Frame budget and Frame tools lines), this file, its row in
`docs/tickets/README.md`. It never runs beside a ticket that holds `src/view/`, `src/main.ts` or `tools/`: TOR-T03's build chat,
TOR-T14, T22, T23, T25, T26, T27, T28.
**Skills:** `frame-budget`, `browser-game-kit`, `guided-session`, `design-lenses`, `mattpocock-skills:grilling`.

## Goal

The user after TOR-T21's phone round 2 (2026-12-11): "all looks good, but sometimes it doesn't feel very smooth, so perhaps a
separate ticket for performance before publication should be done" (TOR-T21-Q15). Find what costs the frames by measuring on the
phone, cut that, and keep the look the user picked. A cut the user can see is the user's pick.

## Facts (2026-12-11, TOR-T21; check them again when the chat starts)

The frame bar is TOR-Q06: an average of at least 58 fps over 30 s with no second under 50. All numbers are from the iPhone 13,
build 5bccc97, `docs/sessions/TOR-T21-r2.md`, Results.

- **In play the bar holds:** level 6 flown by the bot, Safari 59.2 to 59.7 a try, Chrome 59.5 to 59.8, worst second 54.
- **Standing still it does not:** the biggest saucer in level 6's heaviest view (`&stage=-20,30,5`; 710,520 triangles, 204 calls on the
  PC), 30 s each in Safari:

  | Link | What is left out | Average | Worst second |
  |---|---|---|---|
  | `&see=0` | the trees' thinning over the saucer | 56.4 | 54 |
  | `&cast=0` | the shadows | 56.6 | 55 |
  | `&ratio=1.5` | 44% of the pixels | 59.1 | 57 |

- **Level 20, the biggest map (TOR-T22's round 1, build 8404f61, `docs/sessions/TOR-T22-r1.md`):** in play the bar holds, Safari 58.1 to 58.7 a try,
  Chrome 58.8 to 59.2, about 1 frame a second under level 6. The biggest saucer flying over the whole map (`&stage=0,40,5`) misses it: 57.3 over the slowest
  30 s, worst second 54. The user: "it's fine for now, we will review it before the publishing" (TOR-T22-Q15).
- **The windmill has a shader program of its own** (TOR-T22-Q14, `src/view/seeThrough.ts`). The warm-up runs once, at the page's load, so it may be compiled in play when
  level 15 follows level 14: not measured, since every link so far opened level 15 itself. There its goal picture took 245 ms on one first load and 20 to 23 ms on three
  others, before the game could be played (the rounds' events files, "picture windmill").
- **The look as it ships has no standing number:** the user flew in that row from second 2. So what the thinning and the shadows
  each cost is not known, only that the pixels cost the most of the three.
- **Feel:** in play the drawn saucer stalls or jumps 0.02 to 0.03 times a second (`tools/jitter_read.ts`); standing, 3 to 4 frames a second
  are missed. Which of these the user felt is not known.
- **At each start of a level** one frame of 73 to 104 ms, measured before TOR-T21's read of the diff. Since then the moving shadows'
  hulls are made once (they took 14 to 23 ms a start and a retry on the PC). Left there: the still shadows' picture, 4 to 10 ms on
  the PC at each new level, whose shader is compiled and its 2048 by 2048 target made anew each time (`stillShadows` in `src/view/cast.ts`);
  both could be kept, the stand-in meshes then disposed by hand.
- **The game's bundle** is 8,680,160 bytes since the same read (seven models nothing drew went). Chat 1: 4,682,856 bytes since TOR-T35 packed it; `farm_clips.bin` 2,084,200 bytes on disk (the lead's 0.96 MB not traced).
- **The PC does not show it:** timing the frame's drawing there gave nothing usable (TOR-T21 chat 10), so each cut is measured on the phone.
- The backlog's "A long frame where the first touch starts the sound" (149 to 236 ms, TOR-T15 round 1): look at what TOR-T26 left of it.

## First suspects, none of them measured

1. The ground's shader, which runs for every pixel of the screen (`src/view/ground.ts`, `groundPaint.ts`).
2. The `discard` in the trees' material (`src/view/seeThrough.ts`).
3. The moving shadows' blending (`src/view/cast.ts`).
4. The things' instanced meshes: one a kind for the whole level, so it is drawn whole or not at all (`src/view/scene.ts`); the scenery is
   in chunks already (`src/view/scenery.ts`).
5. A pixel ratio between 1.5 and 2 (`src/view/render.ts`, the cap is 2): the cheap way out, at a less sharp picture. Only if the cuts
   above fall short, and then the user's pick on the phone, never on a description.
6. From the read of TOR-T23's diff (2026-12-11), neither measured: `Reactions.frame` (`src/view/react.ts`) makes a copy of its list, a `Map`, a
   closure and two filtered arrays on every frame, even with nothing reacting, and `Motion.lean()` (`src/view/motion.ts`) a new object, so
   more garbage for Safari to collect; and the game's scene now always holds a haze (`daylight.ts`), while the cards' and kinds' pictures
   (`src/view/kindPictures.ts`) draw with the same renderer and no haze, so a shared material may compile a second shader at a picture's
   first draw, outside play. TOR-T23's round 3 met the bar in play with both in (TOR-T23-Q20).

## Done when

1. A link for a stand that ignores touches: with it a finger drawn across the glass leaves the saucer where it was (the
   pass case); without it the same strokes move it (the fail case).
2. A table of what each part costs on the iPhone, the look as it ships among the rows, each number from a run whose frames file
   shows that the saucer stood.
3. The bar holds on the iPhone 13 in Safari and Chrome, in play and with the biggest saucer the level reaches in play standing still in
   its heaviest view, with what the low bot has lifted by then, at every level there is by then (found by measuring, not taken from
   level 6; TOR-T32-Q15).
4. The user names no stutter they can point to in the phone round; a long frame that stays (a level's start) is told with its length.
5. The look is the one picked: shots before and after at the same places, and what differs is picked by the user on a sheet.
6. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

Two phone rounds: one that measures, one after the cuts. A pick, only if a cut can be seen.

## Decisions

| Id | Decision |
|---|---|
| TOR-T32-Q1 | Chat 2 is a research chat before any cut (2026-12-12, after round 1's read; the user, through the coordinator): "it should do 1 chat of research before continuing further to see if these problems have been solved some other ways instead of cutting things". The split and the cuts of chat 1's hand-over move to chat 3; the research goes to `docs/research/mobile-3d.md`. |
| TOR-T32-Q2 | Chat 3 builds M1 (the things, farmers and their moving shadows off screen not sent) and M2 (back faces off), each behind its own link switch, measured alone and together in round 2 (2026-12-12, the user: "M1 + M2 should have no visual impact, but biggest performance boost"; read back as "each with its own switch", not contested). |
| TOR-T32-Q3 | M1 is built two ways and round 2 measures both: (a) a list of the instances in view, packed to the front of each mesh every frame, the draws as today; (b) 32 m chunks like the scenery (a scratch count: 93 to 107 kind-and-chunk groups at levels 6, 13 and 20, against 12 to 15 today). The faster stays. InstancedMesh2 is left out (its shader patches against the farmers' skinning) (2026-12-12, the user: "try each one separately"; read back, not contested). |
| TOR-T32-Q4 | Where M2 changes pixels (at the biggest and the smallest saucer) goes on a small sheet for the user's pick; a part that shows a hole stays double sided (2026-12-12, the user: "agreed"). |
| TOR-T32-Q5 | If spots stay under 58 after M1 and M2: more research, or the foliage thinned until the heaviest view is under the bar, about 1.0 million vertices (0.5 million triangles) a frame by round 1; a thinning is the user's pick on a sheet. M3 (lighter models) is not chosen (2026-12-12, the user: "then we do more research or trim the foliage so there are less than 1 million triangles on screen"; read back as vertices, round 1's measure, not contested). |
| TOR-T32-Q6 | Safari's "WebGL Timer Queries" flag is on, on the user's iPhone 13 (2026-12-12, the user: "I switched it on"): the flag exists in iOS's Safari (C, known gap 2). |
| TOR-T32-Q7 | Round 2's frames files carry the GPU's milliseconds a frame from the timer query, with a check on the phone that the query works (2026-12-12, the user: "agreed"). |
| TOR-T32-Q8 | M2 as built: back faces off on every opaque, not alpha tested material, the corn included (option B of `art/sheets/TOR-T32-m2/whole/`; A was M2 dropped, C the corn kept two-sided). At 11 spots B changes 0.0006 to 0.035% of the phone's pixels, most of them corn leaves seen from behind (2026-12-12, the user: "Q1 - B", against the recommended C). |
| TOR-T32-Q9 | Round 2's scans and 30 s holds run with M1's list way (`&cull=list`) and M2; the chunk way is measured only at level 6's stand, and if it clearly wins there a later round scans with it (2026-12-12, the user: "agreed"). |
| TOR-T32-Q10 | Round 2 runs its full list in Safari and a short one in Chrome: level 6's stand as it ships and with both methods, the 30 s holds at the 3 slowest spots, the bot on level 20 (2026-12-12, the user: "agreed"). |
| TOR-T32-Q11 | Round 2's 30 s holds stand at the slowest spot of the 10 levels that had a spot under 58 in round 1's scan (6, 8, 10, 13, 14, 15, 17, 18, 19, 20), with both methods on; every level is still scanned with both on (2026-12-12, the user: "agreed"). |
| TOR-T32-Q12 | The list way (M1) and back faces off (M2) are on by default; the chunk way's code is removed; `&cull=off` and `&faces=both` stay to measure the game without them (2026-12-13, after round 2's read: list with back faces off 58.4 at level 6's stand against chunk's 55.9 and the shipped 55.5; the user: "Q1 - agreed"). |
| TOR-T32-Q13 | The last gap is closed by thinning the foliage at the biggest saucer only, until every measured spot draws about 520k triangles or fewer (round 2: every spot at 523,192 or fewer met the bar, every one at 575,351 or more missed, 14 spots); the strength is the user's pick on a phone-size sheet of 2 or 3 strengths at the slowest spots, after a measure of how much of those triangles are trees (option A, against B another research chat and C the misses accepted; 2026-12-13, the user: "Q2 - A"). |
| TOR-T32-Q14 | The cards' pictures, the stutters of round 2's R4 and the bot runs (14 to 59 ms each, drawn at the first lift of a kind when play starts before they are done), are drawn during the level's load, before it is playable, and made cheaper; the load is measured against TOR-Q06's 3 s (fix now, against the backlog; 2026-12-13, the user: "Q3 - fix now"). |
| TOR-T32-Q15 | Done when 3's standing check measures what a player can meet: the biggest size each level reaches in play, with the things the low bot has lifted by then (a link where the bot plays the level up to that size, then the saucer stands at the spot). Where a spot still draws over about 520k triangles (chat 6: level 20 at (18, 18) with the low bot, 588k), its trees are thinned at the biggest size only, the strength the user's pick on a sheet; Q13's thinning is kept for those spots only. Chat 6's measures: step 5 is never reached at 13 of 20 levels; the foliage alone could not bring the stand as round 2 measured it under 520k (option A, against B lighter models for the stand as it was and C the foliage cut as far as it goes; 2026-12-13, the user: "Q15 - A"). |
| TOR-T32-Q16 | Round 3 runs as prepared, with its 30 s holds at level 20's (18, 18) and level 18's (-16, 48), the heavy spots of chat 7's played scan (seed 0: level 18's 561k between round 2's last pass at 523k and first miss at 575k, level 20's 581k just past that miss); the trees are thinned only at the spots the phone misses, the strength then the user's pick on a sheet. Pillar 1, Growth you feel; Schell #63 Feedback, ch. 15 (option A, against B the thinning first with a sheet, a look change for maybe nothing, and C those spots accepted with no holds there, which loses the answer; asked by the coordinator in the user's chat with the grilling and design-lenses skills, 2026-12-13, the user: "A"). |
| TOR-T32-Q17 | Round 3's two flight stutters go to the backlog with their lengths, not fixed here: Chrome's first-touch frame (342 ms, a second of 35 frames in play) and Safari's 145 ms frame in the first 15 s of play, cause not known (option B, against A Chrome's traced and fixed here and C both fixed now; 2026-12-13, the user in this chat: "Q3 - B (as game may play differently on itch)"). Pillar 3; Sellers ch. 8, "Providing Feedback". Done when 4 is met with the lengths told (round 3, R3 "mostly smooth" with no stutter pointed to, R5 "smooth"). |
| TOR-T32-Q18 | Levels 18 and 20 are brought under the bar at the biggest size by lighter models first: simpler copies of the farmhouse, the tractor, the shed's loose things, the cart and the scarecrow, drawn only at the biggest size, every tree and thing kept in place (A, M3 of `docs/research/mobile-3d.md`, reopened: TOR-T32-Q5 had not chosen it); the woods past the wall made cheaper on top if A falls short (B); the trees inside the world thinned only if both fall short (C). What the simplifier reaches on these models is measured first; the look is the user's pick on a phone-size sheet against thinning. Pillar 1; Schell #63 Feedback, ch. 15 (against D, a softer picture; asked after the user's "can we find other ways to save polygons? cause ... to thin them we will make the levels bare"; 2026-12-13, the user in this chat: "Q1 agreed"). |
| TOR-T32-Q19 | The look at the biggest size is B of `art/sheets/TOR-T32-lighter/`: the farmhouse (with its props), the tractor, the shed's loose things, the cart and the scarecrow drawn as copies simplified to about half their triangles (meshoptimizer, welded on position, uv and colour, a 2% error cap, Permissive, normals flat), every tree and thing kept. At round 3's four heavy spots after the low bot (seed 0) half draws 475k to 493k triangles, at seeds 1 and 2's worst 469k to 496k, all under the 520k line; 0.06 to 0.07% of the phone's pixels differ (A as shipped 558k to 581k; C a quarter, 0.23 to 0.28% and the farmhouse's roof smeared at 4x; D the trees thinned instead, 28 to 49% of those in view gone). Pillar 1; Schell #63 Feedback, ch. 15 (2026-12-13, the user in this chat: "Q1 - B", as recommended). |
| TOR-T32-Q20 | The lighter copies are drawn at the biggest size on every level, not only on levels 18 and 20: one rule, the same farmhouse everywhere. Pillar 2; Schell #63 Feedback, ch. 15 (against a list of levels; 2026-12-13, the user in this chat: "Q2 - agreed"). |
| TOR-T32-Q21 | Round 4's misses are accepted and the ticket closes (option C): with the lighter models every spot gained 1 to 2 fps, but level 20 (18, 18) misses in both browsers (Safari 57.3, Chrome 57.2) and level 20 (18, 54) and level 18 (-16, 16) in Chrome (57.4, 57.6), no second under 54, only with the biggest saucer standing still; in play the bar holds at every level. Done when 3 is told at the close as missed at those three spots with these numbers. Round 2's line of about 520k triangles did not hold (476k to 497k still miss, level 6's 465k at 60.0): triangles alone do not tell the cost (`docs/sessions/TOR-T32-r4.md`, Read). Pillar 1; Schell #63 Feedback, ch. 15 (against A, a measuring round with one part left out at a time, then the cut it points to, about 4 more chats; B, TOR-T32-Q18's woods past the wall built now, 43k of 497k at the worst spot; D, a softer picture at the biggest size, refused before; 2026-12-13, the user in this chat: "Q1 - C", against the recommended A). |

## Handoff

Closed in chat 13 (2026-12-13). Done when, one by one:

1. **Met** (chat 1). With `&stand` three strokes across the glass leave the saucer where it stood, without it the same
   strokes move it; the play check's row "three strokes across the screen: the saucer still at (5, -5), the clock held"
   passes on the close's head.
2. **Met.** What each part costs at level 6's stand, the look as it ships among the rows (round 1,
   `docs/sessions/TOR-T32-r1.md`, Results: things +4.1 fps, scenery +3.5, ground +1.2, pixels +0.6 against the shipped
   55.9), each row read from a frames file whose stretch shows the saucer stood (`tools/stand_read.ts`).
3. **Met in play, missed at three standing spots, accepted by the user (TOR-T32-Q21).** In play the bar holds at every
   level (rounds 3 and 4's flights, round 2's bot runs; the first seconds of play miss in both flights, item 4). Standing
   with the biggest size each level reaches in play and what the low bot has lifted by then, the bar holds at every level
   but these three spots (round 3's played scan of every level, `docs/sessions/TOR-T32-r3.md`, then round 4's 30 s holds
   at the heavy spots it found, `docs/sessions/TOR-T32-r4.md`): level 20 (18, 18) in Safari 57.3 and Chrome 57.2,
   level 20 (18, 54) in Chrome 57.4, level 18 (-16, 16) in Chrome 57.6, no second under 54. The lighter models gained
   1 to 2 fps at each spot; round 2's line of about 520k triangles did not hold.
4. **Met.** Round 4's two flights "smooth", the grow to the biggest size "clean"; no stutter pointed to. The long frames
   that stay, told with their lengths: the first touch's frame, Safari 433 ms and Chrome 179 ms in round 4 (Chrome 342 ms
   in round 3), and Safari's early-play stall of round 3 (145 ms), both in the backlog (TOR-T32-Q17).
5. **Met.** Every change on screen was the user's pick on a sheet with shots before and after at the same places:
   back faces off, `art/sheets/TOR-T32-m2/whole/` (B, TOR-T32-Q8), and the lighter models at the biggest size,
   `art/sheets/TOR-T32-lighter/` (B, TOR-T32-Q19, Q20).
6. **Met.** `npm test` 467 of 467 and `tsc` clean on baeab11; the play check 179 of 179 on a1cdc24's build and
   179 of 179 again on baeab11's build (the read's fixes); the read of the diff in chat 13, its seven findings true and fixed (run log).

Nothing open in the ticket. Outside it: the backlog's two early-play lines (TOR-T32-Q17); the played stand freezes a
thing still rising at the bot's stop (the read's finding 4, kept as rounds 3 and 4 measured it, told in `stand.ts`).
Next: TOR-T28, whose dependencies are now all done.

## Run log

- **Written on 2026-12-11** by TOR-T21's chat 12, from TOR-T21-Q15 and round 2's results.
- **Chat 1** (2026-12-12, Opus, high; a ticket chat of the coordinator run `local_845a9207`). Facts checked: `&stage`, `&see=0`,
  `&cast=0`, `&ratio=` and `stillShadows` are as the ticket says; the bundle is smaller since TOR-T35 (Facts). Measured from
  TOR-T21 r2's and TOR-T22 r1's frames files (a scratch script on `step`, `gap`): the game's own work a frame median 2 to 3 ms,
  95th percentile 3 to 4 ms, in play and in the stands alike; the long frames' steps 1 to 15 ms. No question round: nothing
  for the user to decide before the measure (the round's R5 asks a fact). Built (9bb9de7): `&stand`, `&walk=`, `&seq=` and
  `STAND_ROWS` (`src/platform/stand.ts`), `&hide=` (`src/view/layers.ts`), `tools/stand_read.ts`, two play_check runs.
  Checked: npm test 425 of 425, tsc clean; Done when 1 by play_check (with `&stand` three strokes leave the saucer at (-20, 30);
  the same check without it fails, x -17.33); the new tests each failed on a scratch copy with one mutation; the list advanced
  by itself in the browser pane; each hide switch's shot against the plain stand (ground 50.6%, scenery 39.9%, things 3.4%,
  moving 1.7%, saucer 1.6% of pixels changed; the same shot twice 0.7%; `outside` 0.8%, not in view at level 6's stand).
  ready_check on 10 of the 31 rows at 4180: all staged, no errors. Round 1 written; see Automatic (done) in its file for
  the full play_check and the round check. Two round checks (`round-checker`, about 133k and 87k tokens): 8 and 5 findings,
  all true and fixed (98f958e, 32fdb67: the end's status wiped, a stuck upload stopping the list, the writes' undo, wording).
  Round 1 on the iPhone 13 in Safari, read in this chat: every row done, all 31 files in (results in its file). Peak context
  about 305k; helper agents: the `round-checker` twice.
- **Chat 2** (2026-12-12, Opus, high; a ticket chat of the coordinator run `local_845a9207`). A research chat (TOR-T32-Q1, the user's call relayed by the coordinator; the Size raised to 5 [I], 6 if M3 is built). Measured on the PC at the dev server with scratch probes, no game code changed: per layer calls, triangles, vertices and instances in view at level 6's, 13's and 20's stands; the back-facing share; `FrontSide`'s pixel change (pass: the same shot twice 0%; fail: one mesh hidden 0.06 to 0.28%); every scan spot of round 1 staged at the phone's 390 x 699 and joined with its fps (fail cases: a shifted join trips its check, shuffled fps fit R² at most 0.009). Three `reader` agents (about 89k, 145k and 103k tokens) gathered the sources; the cited Arm guide lines, Apple's TBDR article, WebKit's timer-query preference, ANGLE's `DisplayMtl.mm` line, the meshoptimizer README and the three files were opened here, the rest kept [S]. Written: `docs/research/mobile-3d.md` section C, the probes in `docs/research/t32/`. The question round was not opened: the chat reached its quiet zone (260k) as the research ended (the shared rules' Budget), so it is in the hand-over for chat 3. Peak context about 290k.
- **Chat 3** (2026-12-12, Opus, high; a ticket chat of the coordinator run `local_845a9207`). Facts checked against the code (one InstancedMesh a model part with its shadow and outline on the same matrices, `scene.ts`; the scenery's 32 m chunks; the clips' shader patch). A scratch count (`docs/research/t32/chunk_draws.ts`) turned the recommendation for M1 from chunks to the list; the user asked for both. Question round: TOR-T32-Q2 to Q7 (Q2, Q3 and Q5 read back, not contested). Built (30d13cc): `src/view/cull.ts` (list and chunk), `faced` (light.ts), `src/platform/gpuTimer.ts`, the `gpu` field in frame lines and `stand_read.ts`. Checked: npm test 438 of 438, tsc clean; the new tests each failed on mutated copies (`docs/research/t32/mutate.py`: 8 cull, 6 timer, 3 stand_read; 1 each for `faced` and the frame line, those two mutated in place and restored, the diff checked); in the pane, one paused page per way: the culled picture matches everything drawn to 0% of pixels, half the cull's tests dropped 2.1% (list) and 2.3% (chunk), all dropped 4.0%; the timer 39 answers in 40 frames on the PC. M2's pixels measured at 11 shots (above). No play check yet (chat 6, Done when 6). Quiet zone reached at 262k as the M2 shots were read: the M2 question went to the hand-over. Helper agents: none.
- **Chat 4** (2026-12-12, Opus, high; a ticket chat of the coordinator run `local_845a9207`). Facts checked: `faced`, `STAND_ROWS`, `cull.ts`, `gpuTimer.ts` as the hand-over says. The M2 sheet made whole and at the phone's size (`docs/research/t32/m2_whole.mjs`, `m2_diff.py`, `m2_sheet.py`; 10 spots, levels 6, 13, 20, step 1 and 5): B changes 0.0006 to 0.035%, C (corn kept) 0 to 0.008%; the corn holds 3 to 5% of the triangles drawn; the switch turns the same materials as the shots at 8 of 8 spots. Question round: Q8 (B, against the recommended C), Q9 to Q11 as recommended. Built (19db59d) round 2's lists; checked: npm test 441 of 441, tsc clean, the three new tests each failed on 8 mutated copies; `ready_check.mjs` on all 44 rows (clean, each where its row says; fail case: a row read against another row's spot is BAD); the switches reach the picture (713,429 to 523,192 triangles at level 6's stand); the Chrome list advanced and paused at its end headless; play check all 177 passed. Round 2 written; two round checks (`round-checker`, about 165k and 71k tokens): 2 and 0 found, both true and fixed (R4 keeps off level 6's barn; a test for `seqIndex`'s default list). Quiet zone reached at 261k while the round check ran; peak context about 285k.
- **Chat 5** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_845a9207`). Round 2 read by `stand_read.ts`, `fps_read.py`, `jitter_read.ts` and scratch scripts: the list way wins (58.4 with back faces off against chunk's 55.9, the shipped 55.5), h15 and h20 miss; the R4 and bot stutters are the cards' pictures (12 of 14 card marks on a long frame in each bot run; fail case, the marks moved 1.5 s: 0 of 14); triangles at 14 spots headless (level 6's numbers equal chat 4's). The stray pair moved out. Question round: TOR-T32-Q12 to Q14 as recommended. Built: the defaults (567d120; 7 mutations each fail their test; headless, the default draws 523,192 triangles with 12 of 12 opaque materials front sided, `cull=off&faces=both` 713,429 and 5 of 12), the cards at the load (2908c0a; HEAD drew 11 card pictures after playable at level 20, the fix 0 of 15 and 0 of 13 at level 6). npm test 441 of 441, tsc clean. Quiet zone passed at 263k while the fix was checked; the cheaper cards, the trees' share and the sheet went to the hand-over. Helper agents: none.
- **Chat 6** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_845a9207`). Model and effort as the header. **The
  cards** (a95e7fa): a scratch timing split a picture into its steps (one run under load: the colour loop 5 to 38 ms, the read-back
  1 to 4, `toDataURL` with the rim's drawing 2 to 13, the render 0 to 1 but a first draw's shader 17 to 54 ms once or twice a load);
  the colour loop now looks each byte up in a 65,536-entry table on (alpha, value), the same bytes (a test over every pair and
  one over a 256 by 256 target against the old loop; 5 of 5 mutations fail them, `mutate_inplace.py` of chat 5), in the saucer's
  pictures too. Headless at 390 x 699, A, B, A: level 20's 15 cards 142 to 146 ms, 72 to 75, 145 to 146; level 6's 13 cards 123 to
  131, 67 to 68, 127 to 131. The rim and `toDataURL` were left: about 3 to 5 ms a card together [I, from the one split run].
  **The trees' share** (`docs/research/t32/share.mjs`, `share_read.py`; the hook's triangles within 0.2% of the renderer's at every
  spot, and 468k against 634k when it skips the scenery, its fail case): at the five miss spots as round 2 stood them (step 5,
  nothing lifted, 575k to 688k triangles) the trees are 12.5 to 24.5% of what is drawn, trees, hedges and corn 18 to 31%, the
  things 44 to 57% (the farmhouse 14.7k triangles each, the tractor 8.9k, the shed's props 3.5k, the scarecrow 3.5k) and the
  farmers 12 to 14%. Under about 520k by the foliage alone would take all of h15's foliage, 79% of s18's, 64% of s20's, 53% of
  h20's, 40% of s10's. **The stand against play** (`share.mjs --played`; `steps.ts`, 20 seeds, three skills, with and without the
  expected upgrades): step 5 is reached in every run at levels 6, 10, 15, 19 and 20, in some at 17 (0 to 5 of 20) and 18 (0 to 14
  of 20), never at the other 13 levels; when it is first reached 29 to 61% of the level's things are lifted (the low bot at level 20 the fewest). At the same five spots after
  the high bot played: 370k to 518k (s18's bot won at step 4); after the low bot: 373k to 464k, but h20 588k (trees 131k there).
  The browser's runs agree with `steps.ts` (level 18's high bot won at step 4 in both). This changes Q13's premise: the question
  went to the user through the coordinator. Question round: TOR-T32-Q15, A as recommended. The hand-over for chat 7 is written
  with the quiet zone not reached: the played stand, its scan and the sheet are a chat's work of their own. Helper agents: none.
- **Chat 7** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_89cc33a8`). Model and effort as the header.
  Built (da0423a) the played stand (`&played`, `&botseed=`, `PLAYED_STEP`, `playedStop`, `goalInReach` in `stand.ts`, the stop
  in `main.ts`'s tick loop), round 3's lists, `played_scan.mjs`, a play_check run. Checked: npm test 448 of 448, tsc clean; 15
  mutations of `stand.ts` each fail a new test, the unmutated copy passes; the play_check run passes (level 1 played to size 2,
  three strokes leave the saucer at (5, -5)) and fails without `&played` (3 of 4). A first scan stopped levels 6, 10, 15 and 20 at
  once (their goal of one or two big things counted as "two short of the win"): `goalInReach` fixed it, the scan ran again. The
  scan: 60 runs, the hook within 0.41% of the renderer at every spot; results in the hand-over. The question went to the
  hand-over (quiet zone passed at 261k). Helper agents: none.
- **Chat 8** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_89cc33a8`). Model and effort as the header.
  TOR-T32-Q16 logged (A, asked by the coordinator in the user's chat). No code changed. Round 3 made ready: the build
  (`game-j0sLE9t5.js`) on chat 4's servers (4180, 4444), the times, the Why, Automatic; both lists run headless to their end
  (`docs/research/t32/list_run.mjs`: Safari 26 rows in 2,013 s, Chrome 5 in 373 s, no errors, every bot stop lifting what
  chat 7's seed 0 scan lifted, 0 of 31 differing). Two round checks (`round-checker`, about 161k and 93k tokens): 5 and 2 found,
  all true and fixed (in the checklist's Automatic). The round takes the user about 55 min, over SU-Q351's 45: the hand-over
  for chat 9 was committed before the round went to the user, and chat 9 reads it. Helper agents: the two round checks.
- **Chat 9** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_89cc33a8`). Model and effort as the header.
  Round 3 read (`docs/sessions/TOR-T32-r3.md`, "Read (chat 9)"): `stand_read.ts` on both lists, `fps_read.py` and
  `jitter_read.ts` on the flights, a scratch check of every row's `played_stop` against chat 7's seed 0 (31 of 31 equal;
  its fail case, the wrong field, 31 of 31 differ), a scratch `linkProgram` probe on the dev server (level 20 played to its
  win: 30 programs linked at the load, 0 in play). The holds at level 20 and level 18 miss in both browsers; the question
  round (three questions) went to the user, who answered in this chat: TOR-T32-Q17 (Q3, B) and TOR-T32-Q18 (Q1 came back as
  "can we find other ways to save polygons?", asked again with chat 6's counts per kind; A, lighter models first). The
  simplifier measured (`docs/research/t32/simplify_probe.mjs`): seams hold the models at 87 to 95% without `Permissive`, half
  at under 1% error with it; at level 20's heavy spot half saves about 88k triangles. No code changed. Helper agents: none.
- **Chat 10** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_7637eddd`). Model and effort as the header.
  Counted (6369f2a) what the lighter models save at round 3's four heavy spots after the low bot, seed 0, and at seeds 1 and
  2's worst spots (`kinds_played.mjs`, `kinds_read.py`; the hook within 0.12 to 0.17% of the renderer at every spot; its
  fail case, skipping the scenery, chat 6's): half saves 70k to 99k, a quarter 105k to 148k. The sheet
  (`art/sheets/TOR-T32-lighter/`, `lighter_page.js`, `lighter_shots.mjs`, `lighter_sheet.py`): the renderer's own count
  drops with the swapped copies (level 20's unplayed stand 624,537 to 525,114 at half) and comes back to 624,537 when they
  are put back; at every spot the second and the restored shot equal the first (the script stops if not). One bug found in
  the pane and fixed: the red marks showed with the switch off (off: block before the fix, none after). Question round:
  TOR-T32-Q19 (B) and Q20 (every level), both as recommended; Q2 of the hand-over settled by the count (half clears every
  spot, so the woods past the wall stayed off the sheet). Size stays 13 [I]. Helper agents: none.
- **Chat 11** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_7637eddd`). Model and effort as the header.
  Built (2c0f735) the pick: the copies baked by `npm run kinds` as index lists (TOR-T32-Q19; chosen here, as the hand-over
  left it to chat 11, on a scratch measure: whole copies about 1.01 MB, made at the load 108 ms on the PC and a 55 KB library,
  index lists 106,776 bytes and a few ms; the look the same in all three), `tools/lite_bake.ts`, `src/view/lite.ts`, the
  load in `models.ts`, the swap and the warm-up's stand-ins in `scene.ts`, `&lite=0`; meshoptimizer 1.1.1 a devDependency.
  Checked: npm test 463 of 463, tsc clean; 20 mutations (12 of `lite_bake.ts`, 5 of `lite.ts`, 3 of `models.ts`) each fail
  a test, the unmutated copies pass (`mut_inplace.py`, scratch). In the dev page: the game's copies equal the sheet's
  (`lighter_page.js`) by SHA-1 of position, uv, normal and colour's RGB (pass); the 4-channel colour hashes differ, the alpha
  of 1 the game keeps so the shipped program is used (the hash's fail case). Level 20 (18, 18) unplayed: 471,523 at size 4,
  525,114 at size 5 (624,537 with `&lite=0`), the copies out again at size 3; the GPU holds 88 geometries at size 4 against
  82 with `&lite=0`, both adding the same 5 at the step-up (the copies sent in the warm-up). After the low bot, seeds 0 to 2
  (`kinds_played.mjs`, `kinds_played_lite_s*.json`, the same lifts as chat 10): 481,725, 475,633, 496,640, 488,547 at round
  3's four, 495,812, 472,941, 491,188, 489,002 at seeds 1 and 2's worst; each spot saves exactly its copies' triangles times
  their instances (70,211 to 95,052), farmers and scenery equal. The hand-over's 469k to 496k came from other runs' farmers.
  The quiet zone was passed (261k) as the checks ended: round 4 moved to chat 12. Helper agents: none.
- **Chat 12** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_7637eddd`). Model and effort as the header.
  Round 4 prepared, run and read (`docs/sessions/TOR-T32-r4.md`): `ROUND4_ROWS` (`&rows=4`, 9ecce39; its test fails on 8
  mutated copies, the unmutated passes; npm test 464 of 464, tsc clean); the list headless to its end (6 rows, 477 s, the
  lifts of seed 0); play_check 179 of 179; two round checks (`round-checker`, about 147k and 69k tokens): 5 and 2 found, all
  true and fixed. The user's round: every row passed. The read (`stand_read.ts`, `fps_read.py`, `jitter_read.ts`, scratch
  reads of `played_stop` and the marks): 1 to 2 fps gained at each spot; level 20 (18, 18) misses in both browsers, level 20
  (18, 54) and level 18 (-16, 16) in Chrome; the grow to the biggest size clean on level 20's holds (the window's fail case:
  centred on the flight's 433 ms frame it finds it). The question round (one question and a read-back): TOR-T32-Q21 (C, the
  misses accepted, against the recommended A). The early-play stalls' lengths in the backlog (TOR-T32-Q17). Size 13 [I].
  Helper agents: the two round checks.
- **Chat 13** (2026-12-13, Opus, high; a ticket chat of the coordinator run `local_7637eddd`). Model and effort as the
  header. The close. Play check 179 of 179 on a1cdc24's build (`ready_check.mjs` clean first), and 179 of 179 again on baeab11's build after the read's fixes.
  The read of the diff (`checker`, about 171k tokens, on `git diff 9bb9de7~1..HEAD -- src tools`, 28 files): 7 findings,
  7 true, 7 fixed, 0 passed on, 0 dropped. (1) `stand_read.ts` read a walk's 5 s settle (where it was staged, or where
  the bot stopped) as a scan spot: every walk file of rounds 1 to 3 had one; fixed, and the three rounds read again give
  the same levels under 58 and the same slowest spots wherever a decision rested on them; round 1's fit without those 20
  rows holds (vertices R² 0.727 against 0.716, `docs/research/t32/README.md`). (2) The GPU timer never timed again
  after a lost context: `restart` on `webglcontextrestored`. (3) GPU answers that came in on a frame that only starts the
  count were lost: carried to the next line. (4) The played stand freezes a thing still rising at the bot's stop
  (`sim.ts` returns before the rises when not playing): kept as rounds 3 and 4 measured it, the comments in `stand.ts`
  and `main.ts` now say so. (5) A `farm_kinds.glb` baked before the lighter copies throws at load and the level never
  becomes playable: a Gotchas line in `AGENTS.md`. (6) The walk grid's and the hold's comments said the biggest size and
  the page's ready: now the size it stands at and, played, the bot's stop. (7) `stand.test.ts` read its file from the
  working folder: now from the test's own. The reader's four cannot-tell items: the full check (passes); finding 1 in the
  reader's output (shown, round 1's `stand 0,0,5` of 4.99 s); whether two primitives of a lighter-copy mesh share one
  POSITION accessor (they do not: each mesh's are distinct, each shared only with its own `_lite` copy, as the copies are
  built; the scratch probe flags a made-up shared case); finding 2 in a real browser (not run; the stand-in test instead).
  Fixes in baeab11; the three new tests each fail on a scratch copy of the old code and pass on the new (finding 7: the
  old test fails when run from another folder). Checked: npm test 467 of 467, tsc clean. The close: `AGENTS.md`'s Frame
  tools line (`&rows=4`, `&cull=off`, `&faces=both`, the GPU timer) and Gotchas, `usage.py table --write`, the Durations
  line, the index row, the ticket to `closed/`. Work minutes (`metrics.md`, usage.py at the close): 15 chats name TOR-T32,
  704 wall minutes, $114.20, this chat's row taken mid-close (15 minutes, peak context 206k by then). Helper agents: the
  checker.
