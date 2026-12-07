# TOR-T07 Smoothness and mobile 3D: research, then measure, then fix

**Model:** Opus, high effort (TOR-T04-Q23). **Size:** 2 chats: (1) the research; (2) the measuring on the
iPhone, the fix and its phone round (TOR-T04-Q21, the user's order: research first, measure second, fix third);
3 from chat 1 (TOR-T07-Q5): (2) the measuring and its phone round; (3) the fix, its phone round and the fresh read;
ran 3.
**Depends on:** TOR-T04 (closed). **Settles:** why the game felt jittery on the iPhone 13 while it drew 58 to 60
frames a second, the fix and its proof on the phone; and the mobile optimisation methods the Synty art will need,
written down before pick round 1 adds it.
**Touches:** `docs/research/mobile-3d.md` (new), this file, its row in `docs/tickets/README.md`; chat 2 also
`src/main.ts` (the loop), `src/view/`, `src/sim/sim.ts` (only what the view needs to draw between ticks),
`src/platform/frameRate.ts` and its tests, `docs/sessions/`, `tools/play_check.json`. As built: `src/platform/`
(`frameLog.ts`, `smooth.ts` and their tests, new), `tools/jitter_read.ts` and its test (new), `tools/README.md`;
outside the line, small: `src/platform/round.ts`, `src/ui/style.css` (chat 2), `AGENTS.md`'s Frame tools line and
three backlog lines (chat 3). Not the level table: it runs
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
| TOR-T07-Q5 | The ticket's Size goes from 2 chats to 3: chat 2 the measuring and its phone round, chat 3 the fix, its phone round and the fresh read; the code profile counts one build step with its round per chat (SU-Q368). The user's yes, 2026-12-07, after chat 1. |
| TOR-T07-Q6 | Chat 2's frames file records every frame (the rAF timestamp as received, gap, the game's step, ticks run, the time owed, pointer down, move and up since the last frame, ms since the last down and up), sent to the PC in batches every 5 s; the frame that sends is marked, so a hitch the send causes can be left out (chat 2 round 1, 2026-12-07). |
| TOR-T07-Q7 | The runs, each on level 7 in Safari and in Chrome: (1) the test bot, no touch at all, with the phone's Auto-Lock set to Never for the round and back after; (2) the user by touch; (3) the test bot while the user taps without sliding about once a second (chat 2 round 1). |
| TOR-T07-Q8 | A blind feel comparison in the same round, Safari only: two probe modes behind a link parameter, off by default, not the fix (snap: a frame within 2 ms of 16.667 ms counts as exactly one; draw between ticks: the saucer and camera drawn between the last two ticks by the share of a tick owed); the user plays level 7 by touch under links A, B and C (off, snap, between, in a shuffled order) and says how smooth each felt and which was smoothest (chat 2 round 1). |
| TOR-T07-Q9 | The round runs from its own build folder and preview port 4181, apart from TOR-T06's 4180 (chat 2 round 1). |
| TOR-T07-Q10 | The cure: the view draws the saucer, beam, ring and camera between the last two ticks by the share of a tick owed, as the game's default; drawing between ticks with snap added (a frame within 2 ms of 16.667 ms counts as exactly one) is built beside it as a second candidate, and chat 3's blind phone round picks which stays (chat 3 round 1, 2026-12-07). |
| TOR-T07-Q11 | Nothing else is drawn between ticks for the fix: lifted things already follow the drawn saucer and objects on the ground never move; the step-up's one-tick jump in beam and saucer size is a look, noted in the backlog (chat 3 round 1). |
| TOR-T07-Q12 | After chat 3's round the `?feel=` letters and the losing mode are removed: the game draws one way, with no off switch; the frames file, `tools/jitter_read.ts` and `&again` stay as round tools (chat 3 round 1). |
| TOR-T07-Q13 | Chat 3's phone round: level 7 by touch, about 60 s a link, three blind links in a shuffled order (off as the game was, between, between with snap), in Safari and then in Chrome; the frame bar read from the same files; done when the cure feels smooth in both browsers and the bar holds (chat 3 round 1). |
| TOR-T07-Q14 | Round 1's squashed picture in link B: a row of chat 3's round asks whether it shows again; with no repeat it goes to the backlog as unexplained. The touch-down frame (WebKit) goes to the backlog as a line for the product note (chat 3 round 1). |
| TOR-T07-Q15 | Round 2's pick: drawing between ticks alone (link Z) stays as the game's only way of drawing; snap+between (X), the game as it was (Y) and the `?feel=` letters are removed (TOR-T07-Q12). The user's read-back of R2 ("a little jittery?", read as a little jittery) and R6 ("smoothest?", read as Z smooth and smoothest in Chrome): "I agree" (chat 3, 2026-12-07). |

## Handoff

Done (2026-12-07, chat 3). The cause of the felt jitter was lead 1, the sim's 0/2 ticks drawn as a stall and a jump
(round r1); the cure, drawing between the last two ticks, holds on the phone (round r2: no stall or jump in either
browser, felt smooth and smoothest, the frame bar met); lead 2, the frame a finger touching down costs, is WebKit's
and has no page-side cure (backlog: a line in the product note).

- **Open for the user:** `docs/research/mobile-3d.md` line 110 names a studio as a source (a GDC 2018 talk on frame
  timing, by its studio's name); AGENTS.md's Safety list forbids naming any studio without the user's OK. Keep it,
  or cite the talk by author and title only (recommended: nothing is lost). Raised by the fresh read past chat 3's
  quiet zone, so not asked there; in the tickets index's Notes.
- **Merging into main:** `AGENTS.md` (Durations), `metrics.md` and `docs/tickets/README.md` changed on main too
  (TOR-T06): take main's lines and this branch's TOR-T07 row and Frame tools line, then run `usage.py table --write`
  again; `docs/design/backlog.md` gained lines on both sides at different places.

## Run log

- Chat 1 (2026-12-07, Opus, high; worktree `claude/confident-galileo-400daf`, beside TOR-T06). Facts checked
  against the code: 60 ticks (`src/sim/tuning.ts`), whole ticks from the time owed (`src/sim/sim.ts`,
  `advanceTicks`), the view drawing `sim.x`, `sim.z` with no interpolation (`src/view/scene.ts`): all held. Skills
  read: frame-budget (and its three.js and Phaser engine files: Sushi Parade's iPhone 13 findings), sim-patterns
  (`view-frame.md`), browser-game-kit (round files, `frame_read.py`), grilling. Round 1: TOR-T07-Q1 to Q4.
  - Helpers: reader A (part A, WebKit frame pacing) 112,592 tokens; reader B (part B, mobile 3D) 112,190 tokens;
    web-fetch (WebKit bugs 273336 and 149578, read in full) 27,533 tokens. Every claim labelled [V] from a reader
    was re-read here: WebKit `Performance.cpp` line 74, `Page.cpp` lines 2562 to 2619, the iOS drawing-area proxy's
    display link, `EventDispatcher.cpp`'s touchmove merge, `AnimationFrameRate.cpp`'s half-speed reasons, the
    thermal preference, Godot's `ProjectSettings.xml`, MDN compatibility JSON, three r187's `InstancedMesh.js`,
    `KTX2Loader.js`, `MeshLambertMaterial.js`, `WebGLShadowMap.js`, `GLTFLoader.js` and the manual pages. Claims
    seen only through a fetch summary are [S]. Two corrections: `LocalDOMWindow.cpp` was not among the fetched
    files, so its line stays [S]; bug 273336's 2026 comment leaves template placeholders unfilled, so its numbers
    are a lead.
  - `docs/research/tick_pattern.ts` on the game's `Sim.advanceTicks`: its cases pass (steady 0 pairs; one early
    frame just past a tick 1 pair, the case it must catch; mid-tick 0); the table in A2 from its output
    (`tick_pattern.out.txt`); the worst floored run printed as a repeating 0, 1, 2.
  - The Farm patch's glTF JSON read by a scratch script: 473 mesh nodes, 49 meshes, 53 primitives, 303,478
    triangles, 3 materials, one 2048 px PNG atlas (matches TOR-T01's run log).
  - No fresh read: this chat changed only docs, research and a research script (the code profile, SU-T19).
  - Peak context: not shown to the chat (the size hook stayed quiet, so below its 260k quiet zone).
- Chat 2 (2026-12-07, Opus, high; worktree `claude/confident-galileo-400daf`, beside TOR-T06). Facts checked against
  the code at the start: held. Round 1: TOR-T07-Q6 to Q9. Built (`src/platform/frameLog.ts` and `smooth.ts`, new;
  `src/main.ts`, `src/sim/sim.ts`, `src/view/scene.ts`; outside the Touches line, small: `src/platform/round.ts`'s
  status flag and `src/ui/style.css`'s outline on the status line, from the round check): the frames file, the
  probe modes, `&again`, `tools/jitter_read.ts`. `npm test` 47 pass; each new check failed on a scratch copy with its
  rule broken (14 copies in all). Headless: play_check 18 of 18, the frames dry run, ready_check clean.
  - Round checks: `round-checker` 145,911 tokens (6 found, 6 fixed), then 183,772 tokens (4 found, 2 fixed, 2 left
    as named in the checklist).
  - Phone round r1: 18 files, read with `tools/jitter_read.ts` and a scratch script; results and the user's
    read-backs in the checklist; known gaps 1, 2, 3 and 5 closed in the research.
  - No fresh read in this chat: chat 3 reads the ticket's whole diff once, after its last work commit (Size,
    TOR-T07-Q5).
  - Peak context: about 265k (the size hook's note past the quiet zone); the hand-over written there.
- Chat 3 (2026-12-07, Opus, high; worktree `claude/confident-galileo-400daf`, beside TOR-T06). Facts checked against
  the code at the start: held. Round 1: TOR-T07-Q10 to Q14; after round 2, TOR-T07-Q15. Built: `between` as the
  view's way of drawing (`src/platform/smooth.ts`, `src/view/scene.ts`), snap+between and the old drawing behind
  blind letters for the round, then removed; `tools/jitter_read.ts` reads the drawn saucer's step a frame; the
  fresh read's fixes. `npm test` 52 pass; each new check failed on a scratch copy with its rule broken (8 copies);
  play_check 18 of 18 after each code change.
  - Round checks: `round-checker` 153,276 tokens (5 found, 5 fixed), then 86,470 tokens (4 found, 4 fixed).
  - Phone round r2: 12 files, read with `jitter_read.ts` and `fps_read.py`; results in the checklist.
  - Fresh read of `ca38897..c4bf3b8` (the round data files left out): `checker` 120,414 tokens, 8 findings, 8 true:
    6 fixed here (the put-back's cap under the receiver's 2 MB, frame lines in time order in the reader, two
    `LONG_MS` told apart, the sim tests moved to `smooth.test.ts`, a comment, the ticket's stale text at the close),
    1 fixed at the close (the round's `tor-t07` launch entry removed), 1 passed to the user (a studio named in the
    research); 0 dropped.
  - Work minutes (`metrics.md`, usage.py): chat 1 141 wall (129 model), chat 2 63, chat 3 57 by the table's run
    before the close.
  - Peak context: about 275k (the size hook's notes past the 260k quiet zone); the close written there.
