# TOR-T01 Phone check: one converted Synty block in two 3D libraries on the iPhone 13

**Model:** Opus, high effort. **Size:** 2 chats; ran 2.
**Depends on:** none. **Settles:** whether the 3D premise holds on the user's iPhone 13 (TOR-Q06), the 3D library
(the user's pick from measured numbers), the build setup the game starts from, and a working path from Synty FBX
to GLB.
**Touches:** `spikes/`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `tools/` (the
round receiver, the conversion script, their lines in `tools/README.md`), `.gitignore`, the git-ignored folder for
converted Synty files and its tracked note, `docs/sessions/`, `docs/sessions.md`, `.claude/launch.json`,
`docs/decisions/process.md` (the library's project-wide line), this file, its row in `docs/tickets/README.md`.
**Skills:** `browser-game-kit`, `frame-budget`, `guided-session`; `mattpocock-skills:grilling` for the question
round.

Why first: TOR-Q07 puts this ticket before the question round (TOR-T02), since it needs nothing from it and a
stage's first ticket tests the assumption its goal fails without.

## Goal

Build the same small 3D test scene in two 3D libraries, from one Synty block converted to GLB, and measure both on
the user's iPhone 13 against the bars in TOR-Q06 and the brief ("Platform"):

- playable within about 3 s (criterion 13), production build, over the PC's Wi-Fi;
- an average of at least 58 fps over 30 s with no second under 50, in portrait (criterion 5);
- download size of each library plus the block, reported against the brief's estimate of about 15 MB
  (criterion 14; the estimate itself is not measured yet, so this row is reported, not judged).

Out of scope here, because they do not depend on the library: pause and mute when hidden, the iframe, sound,
haptics. Sushi Parade measured those on this phone (`..\Project Sushi Belt\docs\tickets\closed\SB-T04-library-check.md`);
the grey box carries them over.

If both libraries fail the bars, the chat stops there and the result goes to the user before anything else: the
3D premise changes before anything is built on it (TOR-Q06).

## Facts checked when this ticket was written (2026-12-07)

- Synty packs on the disk: `E:\GameDev Assets\Models\FBX\POLYGON\POLYGON_Farm_SourceFiles_v6` (`FBX\` with 488
  entries, `Textures\` with 21 files, `MaterialList_PolygonFarm.txt`) and
  `POLYGON_Mini_City_SourceFiles_v2\SourceFiles` (`FBX\`, `Texture\`, a material list). Counts from `ls`; no file
  was opened (see question 6).
- Blender 4.5 is installed at `E:\Program Files\Blender Foundation\Blender 4.5\blender.exe`; it is not on `PATH`.
- The `browser-game-kit` skill has what the round needs: `round_receiver.mjs` (the phone sends its files to the
  PC), `fps_read.py` (frame rate per minute against 58 average, no second under 50), `ready_check.mjs`,
  `load_check.mjs`, `build_size.mjs`. Its contract (`contract.md`) names the test hook `window.__game` and the
  round files.
- Sushi Parade's library check (SB-T04, 2026-11-30) found the phone on iOS 27.2.1 with Safari 27.2 and Chrome 158,
  and measured both 2D libraries at 59.8 to 60.0 fps. The phone may have updated since; the round reads the
  versions again.
- Not known yet, found out in the chat: the libraries' current versions (read from npm at the start), their
  download sizes, the block's triangle and draw-call counts, and how Low Power Mode affects the frame rate (the
  round records whether it is on).

## Questions for the first round (each with a recommendation)

1. **Which two libraries.** Recommended: **Three.js and Babylon.js**. Lead, to check against npm and the docs in
   the chat: Three.js is a renderer with a small core and a large add-on set; Babylon.js brings more built in
   (loaders, particles, cameras, input). Not taken: PlayCanvas's engine, the brief's third example.
2. **What the block is.** Recommended: **one level-sized patch of the Farm pack**, laid out by a script in
   Blender (ground, buildings, fences, trees, crops, small props) at the density a real level would have, so the
   check measures the load the game will carry; one model alone would prove little. The script prints the
   triangle, mesh, material and texture counts. Not taken: both settings (Mini City adds a second conversion that
   changes nothing in the pick; it comes with the art tickets).
3. **What the scene does for 30 s.** Recommended: **a scripted run with no touch needed**, so every run is the
   same: the camera follows a point along a fixed path over the patch at a top-down three-quarter angle in
   portrait, and a few dozen props lift, spin and shrink into a cone drawn by code (the tornado stand-in). Drag
   to steer is not needed for this check.
4. **Pixel ratio and what counts as a fail.** Recommended: **measure at the phone's native pixel ratio (3) and
   at 2**; a library passes if it meets the bars at 2 or above. Before a library is called failed, one round of
   standard levers is tried and each is measured on its own (merged static meshes, instancing of repeated
   props). A fail after that goes to the user.
5. **Browsers on the phone.** Recommended: **Safari first, then one run each in Chrome**, as SB-T04 did: a
   portal visitor may use either.
6. **Synty files and the chat's own image tools.** Recommended, project-wide (a `TOR-Qnn` line): **the chat
   never opens a Synty file (models, textures, material lists) or a picture of the rendered Synty scene with its
   own tools; it checks by numbers** (counts, sizes, console errors, missing-texture errors) **and the user
   looks**. Reason: the licence forbids feeding Synty files into any AI tool
   (https://syntystore.com/pages/one-time-purchase-licence); whether a screenshot of the rendered scene counts is
   not read yet [I], and the chat reads the licence page before this round. Not taken: screenshots checked by
   the chat (it would catch render faults alone, at the risk of breaking the licence). The answer holds for every
   later ticket: the play checks, the store shots, the art rounds.
7. **Where the converted files live, and what happens to the spikes.** Recommended: converted GLBs in a
   git-ignored folder with a tracked note saying why (AGENTS.md, Safety); `spikes/` kept as measured evidence
   until the stage close, as Sushi Parade did (SB-T04-Q6).
8. **Build setup.** Recommended: **Vite and TypeScript with one root `package.json`, each spike its own page**
   (versions read from npm), the setup Sushi Parade used (SB-T04-Q4), so the grey box builds on it.

**How the pick is judged, in order** (recommended, asked with the questions): (1) the hard bars on the iPhone,
pass or fail; (2) what the one-week build gets built in: GLB loading, animation, particles, camera, input; (3)
download size past the bar. The user picks.

## Done when

1. **Start facts:** versions read from npm, the licence page read again, Blender's headless mode run once.
2. **Conversion:** a script runs Blender headless, builds the patch from the chosen Farm FBX files and textures,
   and exports one GLB into the git-ignored folder, printing the counts and the file size. Check: it passes on the
   real export and must fail, with an error and no GLB written, on a scratch copy of the pack with one texture
   renamed. A second check: `git check-ignore` passes on a file in the folder and fails on a file outside it.
3. **Two spike pages, the same scene:** shared code (scene description, path, HUD, round sender) under
   `spikes/shared/`, one page per library. Both expose `window.__game` with `ready()` and `events()` (the kit's
   contract); `ready_check.mjs` passes on both production builds on the PC.
4. **PC numbers:** `build_size.mjs` per page (raw, gzip, brotli), `load_check.mjs` (slowed processor and network),
   the PC frame rate as a reference only (the PC screen is not 60 Hz, SB-T04).
5. **Phone round(s)** by the `guided-session` skill, the checklist checked by `round-checker` before it reaches
   the user: production build on a preview server reached over Wi-Fi (`docs/sessions.md`, "On a phone"), the page
   sends its files to `round_receiver.mjs`, and `fps_read.py` reads every run. The page's frame sender is new, so
   its check passes on a real 30 s run file and must fail on a scratch file with one second under 50. Each number
   goes into a table with how it was taken.
6. **The pick** goes to the user with the numbers and a recommendation; logged as `TOR-T01-Qn` and as a project-wide
   `TOR-Qnn` line in `docs/decisions/process.md`. If both libraries fail, the chat stops at the result instead.
7. **Close** by the ticket rules: a fresh read of the whole diff by `checker`, the usage table, the hand-over.

## User steps

- Answer the question round.
- Open both pages on the iPhone 13 (Safari, then Chrome), Low Power Mode noted, and follow the checklist; say
  only what the page cannot measure (the scene looked right: textures on, no missing parts, portrait).
- Pick the library.

## Notes

- Size: chat 1 holds the question round, the conversion, both pages, the PC numbers and phone round 1 (and round
  2 if a fix is needed); chat 2 holds any round left, the pick, the fresh read and the close. A build chat holds
  at most two rounds (code profile); SB-T04 ran seven rounds in one chat before that rule.
- Side by side with the hero check (the brief puts both on day 1): `tools/README.md`, `.gitignore` and
  `docs/sessions.md` may overlap; the hero check's ticket compares its Touches line with this one.

## Decisions

| Id | Decision |
|---|---|
| TOR-T01-Q1 | **Libraries: Three.js (three 0.187.0) and Babylon.js (@babylonjs/core and @babylonjs/loaders 9.38.1)**, versions read from npm on 2026-12-07. Not taken: PlayCanvas's engine (its strength is the online editor, which this project does not use). |
| TOR-T01-Q2 | **The block: one level-sized patch of the Farm pack**, laid out by a Blender script at the density a real level would have (ground, buildings, fences, trees, crops, small props); the script prints the triangle, mesh, material and texture counts. Not taken: one model alone (proves little); Mini City too (a second conversion that would not change the pick; it comes with the art tickets). |
| TOR-T01-Q3 | **The 30 s scene: a scripted run with no touch**: the camera follows a fixed path over the patch at a three-quarter top-down angle in portrait; a few dozen props lift, spin and shrink into a cone drawn by code (the tornado stand-in). Not taken: drag to steer (not needed to measure frame rate). |
| TOR-T01-Q4 | **Pixel ratio 3 (native) and 2; a library passes if it meets the bars at 2 or above.** Before a library is called failed, one round of standard levers (merged static meshes, instancing of repeated props), each measured on its own; a fail after that goes to the user. |
| TOR-T01-Q5 | **Browsers: Safari first, then one run each in Chrome** (as SB-T04): a portal visitor may use either. |
| TOR-T01-Q6 | **The assistant may open Synty files and look at renders and screenshots of the Synty scene to write scripts and check its work; Synty files and pictures of them never go into a generative tool; only while training stays off on the account** (confirmed off 2026-12-07). From Synty support's replies of 2026-11-15/16. Project-wide as **TOR-Q13**; AGENTS.md's Safety line rewritten to match. Not taken: numbers-only checks. |
| TOR-T01-Q7 | **Converted GLBs in a git-ignored folder with a tracked note saying why** (AGENTS.md, Safety); **`spikes/` kept as measured evidence until the stage close** (as SB-T04-Q6). |
| TOR-T01-Q8 | **Build setup: Vite 8.4 and TypeScript 7.0, npm, one root `package.json`, each spike its own page** (as SB-T04-Q4), so the grey box builds on it. |
| TOR-T01-Q9 | **How the pick is judged, in order:** (1) the hard bars on the iPhone 13, pass or fail (playable within about 3 s; an average of at least 58 fps over 30 s with no second under 50); (2) what the one-week build gets built in (GLB loading, animation, particles, camera, input); (3) download size past the bar. The user picks. |
| TOR-T01-Q10 | **The pick: Three.js (three 0.187.0)**, by TOR-T01-Q9's order: both libraries pass the hard bars at pixel ratio 2, and only Three.js also at 3 (60.0 average in Safari and Chrome, playable in 0.56 to 0.58 s against Babylon's 2.0 to 2.3 s; the page logged Three's time before its first frame, where Three compiles its shaders, and Babylon's after that work, so the phone ratio is not measured (fresh read); on the PC, first frame counted, 0.65 s against 1.30 s, about 2x); Babylon brings more built in, the size is about even (brotli 1.486 against 1.566 MB with the patch). Project-wide as **TOR-Q14**. Not taken: Babylon.js (no headroom at full sharpness, a slower load). |
| TOR-T01-Q11 | **Three's phone load time is measured again in the grey box, not here.** The phone's 0.56 to 0.58 s is the time before Three's first frame (the fresh read's finding 1); the grey box's first phone round logs `playable` after the first frame, on the real game. Reason [I]: Babylon's 2.0 to 2.3 s already holds shader compiling and texture upload for the same scene on the same phone, and the scene has 3 materials, so Three's first frame is unlikely to put the 3 s bar at risk. Not taken: a short phone round now (it would not change the pick). |
| TOR-T01-Q12 | **The home Wi-Fi's name comes out of the round checklist and out of the unpushed history**: `docs/sessions/TOR-T01-r1.md` line 14 now says only "the same Wi-Fi as the PC", squashed into the checklist's commit (`git rebase --autosquash` over the 7 unpushed commits; the commits from the checklist's on got new ids). The PC's local address stays (harmless). Not taken: the file only (the name would reach GitHub in the history); leaving it. |

## Handoff

Done: all seven Done when are met (the run log). Nothing in this ticket is open. Its follow-ups are in the tickets
index Notes: the frame sender's two fixes and Three's phone load time for the grey box (TOR-T01-Q11), alpha clip
for the art conversion, the kit receiver's fix for `/setup-promote`, the UFO theme idea for TOR-T02.

Next: the tickets after TOR-T01 are not written yet. The brief's "Suggested first tickets" order is the question
round (TOR-T02, TOR-Q07), the hero check, then the grey box; the hero check may run beside the question round
(this ticket's Notes).

Gotchas:
- `spikes/` stays as measured until the stage close (TOR-T01-Q7); the grey box copies from it, it does not edit it.
- The GLB goes over the wire uncompressed (6.69 MB); mesh compression and server gzip are the levers for the load
  and size rows.

**Model:** Opus, high effort.

```
Read docs/tickets/README.md and docs/brief.md ("Suggested first tickets"), write TOR-T02, the question round, and do it.
```

## Run log

- Chat 1 (2026-12-07, Opus, high). Facts checked against the disk (Synty paths and counts, Blender 4.5, kit
  scripts): all held. Licence page read again (as at 9 July 2026). npm: three 0.187.0, @babylonjs/core and
  loaders 9.38.1, vite 8.4.1, typescript 7.0.2. Question round: Q1 to Q9 (Q6 from Synty support's reply in the
  user's mail; TOR-Q13). Blender 4.5.0 headless run.
  - Conversion `tools/farm_patch.py`: 473 nodes (408 props, 65 static) from 49 shared meshes, 303,478 triangles
    placed (79,346 unique), 3 materials, 1 texture (2048 px atlas, 351 KB), GLB 6,690,364 bytes, seed 7, ~3 s.
    Proof: passes on the real pack; on a scratch copy with `PolygonFarm_Texture_01_A.png` renamed it exits 1,
    "texture missing", no GLB. `git check-ignore`: the GLB ignored; the folder's README and
    `tools/farm_patch.py` not.
  - Pages: `tsc` clean; `ready_check.mjs` passes on both production pages (no errors, no failed requests);
    both lift the same 40 props in the same order (coordinates match). Ground tiles overlap 10% after the PC
    look showed gaps.
  - `build_size.mjs` (static, MB raw/gzip/brotli): three 7.315/1.936/1.486; Babylon 7.808/2.046/1.566 plus
    small dynamic chunks (`spikes/results/build-size.json`).
  - `load_check.mjs`, 390x844@3, CPU 4x, cache off, 3 runs, medians (`spikes/results/load-check-pc.txt`):
    network none: three 0.65 s, Babylon 1.30 s; Slow 4G: three 40.3 s, Babylon 49.5 s; bytes to playable
    6.850 and 7.209 MB.
  - Frame sender and `fps_read.py`, on a full PC run (`play_check.mjs` with `spikes/results/pc-run.scenario.json`,
    file `docs/sessions/events/2026-12-07T10-53-31_pc-run_Chrome-158.0.0.0.json`): passes, `three_dpr2` avg
    170.0, worst second 169, meets; fails on a scratch copy with one `three_dpr2` second set to 49 (MISSES).
    Headless Chrome is not held to 60 Hz (three_dpr3 avg 95.6, three_dpr2 170.0): a PC reference only.
  - Peak context about 275k (the hook's figures); helpers: licence reader 26k tokens, round-checker 124k (7 found, 7 fixed), second round-checker (4 found, 4
    fixed; its tokens not shown to the chat).
- Chat 2 (2026-12-07, Opus, high). The pick: Three.js (TOR-T01-Q10, TOR-Q14); `AGENTS.md`'s Engine, Frame budget, Frame tools and Builds lines. Fresh read by `checker` on `git diff 4da8458..HEAD`: 95,856 tokens, 9 findings, 8 true, 1 dropped (alpha clip: the GLB holds no clip material, read from its JSON; noted for the art ticket). Fixed here (5): the receiver's path escape and uncapped append (`tools/round_receiver.mjs`; a scratch test failed on the old code, passes on the new; its exit code is masked by a libuv assert on Windows, so its verdict line is read), the dev server serving `never-words.txt` (200 before, 403 after; pages and GLB still 200), the 4x load claim in Q10 and Q14, the dead line in `farm_patch.py` (rebuild byte-identical, sha256 d84468da...), the stale hand-over. Passed on (3): the frame sender's `playable` timing and first-second count, and the Three page's spin, to the index Notes for the grey box; the Wi-Fi name to the user (TOR-T01-Q11, Q12). `tsc` clean; `ready_check.mjs` ok on both production pages after the fixes. Peak context 175k (usage table); work minutes from `metrics.md` at the close: the ticket-writing chat 3, chat 1 43, chat 2 15 wall (chat 1's peak there is 297k, above the 275k its hand-over gave). Durations: a ticket chat's median 15 and longest 43 wall minutes over 3 chats that name a ticket (`metrics.md`, usage.py, 2026-12-07); full check: none yet
