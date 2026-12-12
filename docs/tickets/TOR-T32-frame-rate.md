# TOR-T32 The frame rate, smooth in the heaviest view too

**Model:** Opus, high effort. **Size:** 1 chat, the first only; likely 3 [I] (the stand's link, the measuring round and what
costs the frames; the cuts with their round; the read of the diff and the close). The first chat writes the Size of the rest. 4 [I] (chat 1: the stand, the list and round 1 prepared; chat 2: round 1 read, the cuts; chat 3: round 2 and a pick if a cut shows; chat 4: the read of the diff and the close).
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

## Handoff

**Where it stands (chat 1, 2026-12-12).** Done when 1 met (9bb9de7). Round 1 done and read: the table of what each part costs is
in `docs/sessions/TOR-T32-r1.md`, "Results" (Done when 2, one run per part; the look as it ships 55.9 fps standing at level 6, A, A,
A within 0.3). The servers `tor-preview` (4180) and `tor-preview-https-4444` were stopped.

**What round 1 says.** The models cost the frames, not the pixels: leaving out the things gives 60.0 (+4.1), the scenery 59.4 (+3.5),
the ground 57.1 (+1.2); fewer pixels +0.6, no edge smoothing, no shadows and no thinning nothing past the noise. The script stays at
3 ms a frame. Heaviest views (2 s scan spots): level 13 at (48, 16) 53.5, level 6 at (15, -15) 54.0, levels 10, 15, 20 at 55.0, ten
levels under 58 somewhere. The user felt micro-stutters while flying (R5, (a)); the stands' worst seconds dip to 49 to 54.

**Next, chat 2** (the frame-budget skill: predict, cut one thing, measure again on the phone; the PC does not show it):
1. Split the things and the scenery on the PC first, by numbers: triangles and draw calls each layer adds at level 6's and level 13's
   heaviest spots (`__game.info()` with `&hide=`), per kind (buildings, vehicles, farmers with their GPU clips, props), and which
   meshes have a cheaper form (Synty's own lower detail models, a farmer frozen or a plain mesh when it is a few pixels tall, merged
   or culled instances: the things are one instanced mesh a kind for the whole level, drawn whole, suspect 4).
2. More `&hide=` names where the split needs them (e.g. `farmers`, `buildings`), then a short round (holds only, a `STAND_ROWS`
   list of its own) to place the cost on the phone, or go straight to the cut the numbers point to.
3. A cut that shows goes to a sheet (Done when 5). Round 2 (Done when 3): the heaviest spot of every level under 58 (above) as
   30 s holds in Safari and Chrome, the look as it ships at level 6's stand, and the bot in play on level 20.

**Gotchas.** `&stage` and the list live in the `?test` block of `src/main.ts`: a round link needs `&test`. A page with `&seq` and no
`round=` still opens the next row; a test page with `round=` writes into `docs/sessions/`: move such files out. The browser pane's
tab may run hidden and draw no frames. A scan spot counts 2 whole seconds (3 s less the 0.5 s settle).

**Model:** Opus, high effort.

```
Read docs/tickets/TOR-T32-frame-rate.md and do it (chat 2: split what the models cost, then the cuts).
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
