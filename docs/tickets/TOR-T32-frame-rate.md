# TOR-T32 The frame rate, smooth in the heaviest view too

**Model:** Opus, high effort. **Size:** 1 chat, the first only; likely 3 [I] (the stand's link, the measuring round and what
costs the frames; the cuts with their round; the read of the diff and the close). The first chat writes the Size of the rest. 4 [I] (chat 1: the stand, the list and round 1 prepared; chat 2: round 1 read, the cuts; chat 3: round 2 and a pick if a cut shows; chat 4: the read of the diff and the close). 5 [I] (chat 2, TOR-T32-Q1: chat 2 research on ways that keep what is drawn; chat 3: the split and the fix or cut the research round picked, round 2 prepared; chat 4: round 2 read and a pick if a cut shows; chat 5: the read of the diff and the close).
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

## Handoff

**Where it stands (chat 2, 2026-12-12).** Research done (TOR-T32-Q1): `docs/research/mobile-3d.md`, section C, with its
probes in `docs/research/t32/`. No game code changed. The question round below was **not opened**: the chat reached its
quiet zone (260k) as the research ended, so chat 3 opens it first (grilling and `design-lenses`, each recommendation with
its pillar and lens, or a line that no lens bites), logs the answers as TOR-T32-Q2 on, then builds.

**What the research says** (section C). The phone's frame loss follows the geometry sent, not the draws: over round 1's 233
scan spots the vertices drawn explain it (R² 0.72), calls add nothing; no spot under 1.0 million vertices a frame missed
58, almost every spot over 1.4 million did (C2). The things are drawn whole: 41 to 62% of them are off screen at the
biggest saucer, 90% at closer views, yet sent every frame (C1). Half of all triangles face away and are drawn, since
every material is double sided; turning that off changed 0.013 to 0.017% of the pixels at three stands (C1). A few models
(farmhouse 14,828 triangles, tractor 8,914, barn 8,156, scarecrow 3,518) are about 12 to 40 pixels wide at the biggest
saucer: about 5 triangles a pixel, where Arm asks for 10 to 20 pixels a triangle (C1, C3).

**Chat 3's question round** (the methods in C4; savings [I] until round 2):
1. *Which methods does chat 3 build?* Recommended: M1 (the things, farmers and their moving shadows culled per
   instance: nothing changes on screen, 0.4 to 0.6 million vertices fewer at the heaviest spots, which C2's table puts
   at or near the bar) and M2 (back faces off: about 200 pixels a screen change, saves up to half the tiler's triangles or
   nothing, unknown), each behind its own link switch so round 2 measures each alone (A, B, A). Part of chat 3 and its
   round. Others: M1 only; or M1, M2 and M3 at once (one fix between measures is lost).
2. *How is M1 built?* Recommended: our own chunks for the things, 32 m like the scenery (`src/view/scenery.ts`,
   `sceneryMeshes`), each chunk's sphere grown by the lift's height; one more draw a chunk and kind, culling by three.
   Other: a list of the visible instances rebuilt when the camera moves (finer, more script a frame); or the
   InstancedMesh2 library (MIT, maintained; it patches three's shader chunks for every material, a risk to the farmers'
   skinning in `src/view/clips.ts`).
3. *M2's pixels:* recommended: chat 3 finds where the 0.013 to 0.017% lie, at the biggest and the smallest saucer, and
   shows them on a small sheet for your pick (code profile: a change the user can see is the user's pick); parts that
   show a hole stay double sided.
4. *If M1 and M2 leave spots under 58?* Recommended: M3, lighter models at the big size steps (the six heavy models
   simplified about half with meshoptimizer, baked into the bundle, swapped by size step; about 2 chats with a sheet
   pick at the size seen), before any cut. Other: cuts of what is drawn (fewer things or scenery on the biggest maps,
   a sheet each); a 30 fps cap (smooth but slower motion everywhere).
5. *Round 2's extra row:* recommended: look in Settings > Apps > Safari > Advanced > Feature Flags for "WebGL Timer
   Queries" (M5); if it is there, rounds can read the GPU's milliseconds instead of a frame rate capped at 60.

**Then** (Done when 3 to 6, unchanged): build what the round picks with tests, the play check, a `round-checker` pass,
round 2 (the heaviest spot of every level under 58 as 30 s holds in Safari and Chrome, each method's switch alone and
together, the look as it ships at level 6's stand, the bot in play on level 20), the read of the diff, the close.

**Gotchas.** Chat 1's still hold (`&stage` needs `&test`; a test page with `round=` writes into `docs/sessions/`; the pane's
hidden tab may draw no frames). The probes in `docs/research/t32/` import three by Vite's hashed URL: take the current
hash from the page's resources. A browser-pane script over 45 s times out but keeps running in the page. The phone's
Safari viewport is 390 x 699, not 844 (the frames files' head): size the pane so for counts that should match the phone.
Measure each method on the phone; the PC showed none of it (TOR-T21 chat 10).

**Model:** Opus, high effort.

```
Read docs/tickets/TOR-T32-frame-rate.md and do it (chat 3: open the question round in the hand-over, then build what it picks).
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
