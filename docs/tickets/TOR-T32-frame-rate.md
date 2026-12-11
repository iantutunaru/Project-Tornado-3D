# TOR-T32 The frame rate, smooth in the heaviest view too

**Model:** Opus, high effort. **Size:** 1 chat, the first only; likely 3 [I] (the stand's link, the measuring round and what
costs the frames; the cuts with their round; the read of the diff and the close). The first chat writes the Size of the rest.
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
- **The game's bundle** is 8,680,160 bytes since the same read (seven models nothing drew went).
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

## Run log

- **Written on 2026-12-11** by TOR-T21's chat 12, from TOR-T21-Q15 and round 2's results.
