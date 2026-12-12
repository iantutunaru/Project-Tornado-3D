# TOR-T32 The frame rate, smooth in the heaviest view too

**Model:** Opus, high effort. **Size:** 1 chat, the first only; likely 3 [I] (the stand's link, the measuring round and what
costs the frames; the cuts with their round; the read of the diff and the close). The first chat writes the Size of the rest. 4 [I] (chat 1: the stand, the list and round 1 prepared; chat 2: round 1 read, the cuts; chat 3: round 2 and a pick if a cut shows; chat 4: the read of the diff and the close). 5 [I] (chat 2, TOR-T32-Q1: chat 2 research on ways that keep what is drawn; chat 3: the split and the fix or cut the research round picked, round 2 prepared; chat 4: round 2 read and a pick if a cut shows; chat 5: the read of the diff and the close). 6 [I] (chat 3: the build of TOR-T32-Q2 to Q7; chat 4: the M2 pick, round 2's list and checklist; chat 5: round 2 read and the defaults; chat 6: the play check, the read of the diff and the close).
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
3. The bar holds on the iPhone 13 in Safari and Chrome, in play and with the biggest saucer standing still in the heaviest view of every
   level there is by then (found by measuring, not taken from level 6).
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

## Handoff

**Where it stands (chat 4, 2026-12-12).** The M2 pick is made (TOR-T32-Q8: B, back faces off everywhere, `&faces=front` as
built; sheet `art/sheets/TOR-T32-m2/whole/`) and round 2's shape decided (Q9 to Q11). Built and committed (19db59d): round 2's
lists in `src/platform/stand.ts`, `ROUND2_ROWS` by `&rows=2` (38 rows: level 6's stand a, list, chunk, front, listfront,
chunkfront, a2; scan01 to scan20 with `cull=list&faces=front`; holds h06 to h20 at round 1's slowest spots; a3) and
`ROUND2_CHROME_ROWS` by `&rows=2c` (a, listfront, h06, h13, h20, a2). Every switch is still off by default: the game ships
as before. Round 2's checklist: `docs/sessions/TOR-T32-r2.md` (R1 settings; R2 Safari list ~25 min; R3 the bot on level 20 with
both on, `t32-2-bot`; R4 a one-minute flight with both on, `t32-2-fly`, the feel for Done when 4; R5 Chrome list; R6 the bot in
Chrome, `t32-2c-bot`; R7 undo; R8 anything odd). Its Automatic part lists what was checked; build `game-Ct53J0FZ.js`.

**Round 2 is done** (2026-12-13): every row, every file in; the replies are under the checklist's Results. R4: "90% smoother,
might have an occasional micro stutter?", and the user asks whether a loading screen that preloads the assets would help.

**Left, in order** (chat 5):
1. **Round 2 read**: `node tools/stand_read.ts docs/sessions/frames --round t32-2` (and
   `t32-2c`); the frames heads' `gpuTimer` (TOR-T32-Q7: true in Safari with the flag on? Chrome on iOS has no such flag:
   unknown) and each stand's GPU median; `fps_read.py` on the bot's events files (`t32-2-bot`, `t32-2c-bot`) and
   `tools/jitter_read.ts` on their frames and on `t32-2-fly`'s. Record the results under the checklist's rows.
   **The user's question** (a hypothesis to test, not a decision): the game already loads the models, compiles every
   shader and sends every texture before a level can be played (the warm-up, TOR-T12-Q82). Whether R4's stutters are first
   draws (a shader or texture met late) or something else is read from the fly frames' long frames and their parts; answer
   the user with what the frames show, and offer a fix or the backlog (SU-Q378).
2. **The defaults**: the faster M1 (list against chunk at level 6's stand, A, B, A against the noise of a, a2, a3) made the
   default with M2 (Q8); the switches kept for measures, or the loser removed (the user's call if it changes code others
   read). If chunk clearly wins, Q9 says a later round scans with it.
3. If spots stay under 58 with both on (any h-row, or a scan spot under 58 that no hold covered): TOR-T32-Q5 (more research,
   or the foliage thinned on a sheet until the heaviest view is under about 1.0 million vertices).
4. Then chat 6: the play check, the read of the diff (`checker`), the close (Done when 2 to 6; Done when 5's before and after
   shots at the same places: `docs/research/t32/m2_whole.mjs` makes whole phone-size pairs).

**Gotchas.** Chat 1's to 3's still hold. The saucer's size steps count from 1 (`&stage=x,z,0` has no view: a blank sky).
The browser pane, hidden, stalls the game's frames before ready: use headless Chrome (the kit's `lib/chrome.mjs`, as
`m2_whole.mjs` does). A list page without `round=` has no status line, so no `all rows done` text (it still pauses at the end).
Under `&faces=front` 3 to 5 bundle materials were front sided already as shipped; the switch turns 4 to 7 more a spot.
`play_check.mjs` on 34 runs took about 14 min of its 15-min `--limit 900`: give it more next time.

**Model:** Opus, high effort.

```
Read docs/tickets/TOR-T32-frame-rate.md and do it (chat 5: round 2 read, then the defaults).
```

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
