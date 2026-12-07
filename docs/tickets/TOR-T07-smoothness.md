# TOR-T07 Smoothness and mobile 3D: research, then measure, then fix

**Model:** Opus, high effort (TOR-T04-Q23). **Size:** 2 chats: (1) the research; (2) the measuring on the
iPhone, the fix and its phone round (TOR-T04-Q21, the user's order: research first, measure second, fix third).
**Depends on:** TOR-T04 (closed). **Settles:** why the game felt jittery on the iPhone 13 while it drew 58 to 60
frames a second, the fix and its proof on the phone; and the mobile optimisation methods the Synty art will need,
written down before pick round 1 adds it.
**Touches:** `docs/research/mobile-3d.md` (new), this file, its row in `docs/tickets/README.md`; chat 2 also
`src/main.ts` (the loop), `src/view/`, `src/sim/sim.ts` (only what the view needs to draw between ticks),
`src/platform/frameRate.ts` and its tests, `docs/sessions/`, `tools/play_check.json`. Not the level table: it runs
beside TOR-T06 (the tickets index, rule 4).
**Skills:** `frame-budget`, `browser-game-kit` (the round files, `fps_read.py`, `frame_profile.mjs`,
`frame_trace.mjs`), `sim-patterns` (the seam between the fixed-step sim and the view), `guided-session` (chat 2's
round), `mattpocock-skills:grilling` for the question round.

## Goal

TOR-T04's phone round r2 met the frame bar in both browsers (level 7: Safari average 60.0, worst second 59; Chrome
59.9, worst 58), yet the user felt the frame rate "sometimes jittery" (`docs/sessions/TOR-T04-r2.md`, Results). The
round's two leads, both unmeasured [I]:

1. The sim runs 60 fixed ticks a second (`src/sim/tuning.ts`, TOR-T04-Q1) and the view draws the sim's latest state
   with no interpolation (`src/view/scene.ts` sets the saucer, beam and camera from `sim.x`, `sim.z`); a frame
   whose timestamp lands a little early runs 0 ticks and the next runs 2, a stall and a jump at a full 60 fps, and
   the camera carries it to the whole world.
2. Frames over 34 ms come with the user's touch play (34 in 173 s in Safari) and almost never in the bot's runs
   on the busier level 7 (0 in Safari, 4 in Chrome), while the game's own step per frame is 1.6 to 2.5 ms on
   average.

Chat 1, research: frame pacing on iOS Safari and WebKit (requestAnimationFrame timing, the 0/2 tick pattern, fixed
step with interpolation, input event delivery and its cost on iOS, garbage collection pauses), and the mobile 3D
optimisation methods for Three.js with a low-poly asset pack (draw calls, instancing and merging, texture atlases
and compression, shadows and lights, pixel ratio, culling, LOD), each with its source and what it would cost here.
Done when (stated at the chat's start): a finite list of questions, each answered or NOT FOUND, and a known-gaps
list. Chat 2: measure what the research names (ticks per frame per second, each long frame with what came before
it, touch against the bot) on the iPhone in Safari and Chrome; fix what the measurement shows; a phone round
proves it.

## Done when

- `docs/research/mobile-3d.md` holds the question list, each claim with its source and label ([V], [S], [I],
  [C], NOT FOUND), the known-gaps list, and a short list of methods for the art ticket with their expected gain.
- The measurement names the cause of the felt jitter, or shows neither lead holds, with its files committed.
- Each new check names the case it must pass and the case it must fail, and was run on both (for example, a
  counter of ticks per frame that shows the 0/2 pattern on a timestamp series with jitter and none on a steady one).
- The fix, if any, holds on the phone: the user reports no jitter in a `guided-session` round, and the frame bar
  still holds.

## User steps

The question round; chat 2's phone round (measuring), and its check of the fix.

## Decisions

| Id | Decision |
|---|---|
| TOR-T07-Q1 | Chat 1's "done": the finite question list A1 to A7 (why 60 fps feels jittery: rAF timing on WebKit, the 0/2 tick pattern with our numbers, the cures and their cost, touch on iOS, garbage collection in JavaScriptCore, other causes, what WebKit lets a page measure) and B1 to B7 (draw calls, textures, shadows and lights, pixel ratio, culling and LOD, material cost, load size), each with what the game does today; every item answered with a source or NOT FOUND, plus a known-gaps list (round 1, 2026-12-07). |
| TOR-T07-Q2 | Chat 1 may read the Three.js r187 source and run offline scripts in scratch files (the game's tick counter fed jittered and steady timestamp series); no game code changes, no phone. A script that becomes a lasting check gets its pass and fail case in chat 2 (round 1). |
| TOR-T07-Q3 | Two `reader` helpers read the web in parallel, one for part A and one for part B; the chat checks every claim labelled [V] against its source (round 1). |
| TOR-T07-Q4 | The research file ends with a measurement plan for chat 2 (what the per-frame log records, the runs, which result points to which lead), a proposal for chat 2's question round (round 1). |

## Handoff

Not started. **Model:** Opus, high effort. Start line: `Read docs/tickets/TOR-T07-smoothness.md and do it.`

## Run log
