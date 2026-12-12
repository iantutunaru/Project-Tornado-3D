# TOR-T14 People's motion: Mixamo clips on the Synty farmers, tried and measured

**Model:** Opus, high effort. **Size:** 1 chat, the first only (the build rests on two trials not yet run; this
chat writes the Size of the rest); 3 (chat 1: the carry-over and its check, the player and the motion page;
chat 2: the page seen and the pick round, the picks wired into the game; chat 3: the phone round, the read of the
diff, the decision and the close); 4 since chat 2 (its two pick rounds and the fixes they asked for filled it: chat 3,
the picks wired into the game and seen on the PC; chat 4, the phone round, the read, the decision and the close).
5 since chat 4 (the phone round with a baseline run, and the read's fixes, reached the quiet zone: chat 5, the decision
and the close).
**Depends on:** TOR-T12 chat 1 (the farmers stand in the game as models). **Settles:** whether Mixamo clips,
carried onto the Synty farmers, play in the game within the frame bar on the iPhone 13; or that people move by
poses taken from the clips (the fallback).
**Touches:** `tools/` (the carry-over script and its check, a line each in `tools/README.md`),
`art/synty-converted/` (git-ignored), `src/view/` (how people are drawn), `art/sheets/`, `docs/sessions/`,
`docs/design/backlog.md`, this file, its row in `docs/tickets/README.md`. It shares `src/view/` and `tools/` with
TOR-T12, so it never runs beside one of TOR-T12's chats.
**Skills:** `frame-budget`, `browser-game-kit`, `design-lenses`, `mattpocock-skills:grilling` for the question
round.

**Added on 2026-12-10 (the planning chat):** the user's list asks to "finish animations on NPCs and other
objects"; which other things move (machines, the scarecrow, animals) is a question of this ticket's round. It
shares `src/view/scene.ts` with TOR-T19 and TOR-T23 and `tools/` with TOR-T20 and TOR-T22, so it never runs beside
one of them.

Why: the user has a Mixamo clip library on the disk (TOR-T12's question round, 2026-12-09), and the tone rule
asks that people wave and flail comically (TOR-T02-Q17).

## Goal

Farmers work in place (dig, water, pick), wave when the saucer is near and flail in the beam, as real clips on
people near the saucer; far ones hold a pose (TOR-T14-Q1). The first chat tries the two things this rests on:

1. **The carry-over.** A clip sits on Mixamo's skeleton and has to be carried, bone by bone, onto Synty's in
   Blender by script. How clean it comes out is unknown.
2. **The cost.** An animated character is drawn and computed one by one, unlike the batched things. What up to 48
   of them (38 when this was written) cost on the iPhone 13 is not measured.

If either fails, people move by poses taken from the same clips, swapped by the game and still batched.

## Facts checked when this ticket was written (2026-12-09)

- **The clips:** `E:\GameDev Assets\Animations\FBX\Mixamo`, 733 FBX files in 25 packs. The Farming Pack holds 25
  clips (box idle, dig and plant seeds, watering, pick fruit, pull plant, kneeling idle, plant a plant,
  wheelbarrow walk and more) and an `X Bot.fbx`; Gestures Pack Basic 15; the Free Test Pack an idle, a walk and a
  jump; the Male Injured Pack an "injured wave idle". **No clip for flailing was seen** in these four; the other
  21 packs are not listed yet.
- **The skeletons differ** (read in headless Blender 4.5): `box idle.fbx` has 65 bones named `mixamorig:Hips`,
  `mixamorig:Spine` and so on, no mesh, one track of frames 1 to 180 at 30 fps; `SK_Chr_Farmer_Male_01.fbx` has
  55 bones named `Pelvis`, `spine_01`, `UpperArm_L` and so on, 1,473 triangles, one track of frames 1.8 to 67.4 at
  24 fps (pose or motion: not read).
- **Mixamo's terms: not read.** Until they are, the clip files are treated like the Synty files: out of git,
  shipped only inside the build.
- **No upload.** The clips are on the disk already; a Synty character is never uploaded to an outside service
  (`AGENTS.md`, Safety).
- **People a level** (`node tools/layout_print.ts`): 10 on level 1 to 38 on level 9.

**Checked on 2026-12-12 (chat 1, before the question round):**

- **People a level, now** (`node tools/layout_print.ts`, 20 levels): 11 on level 1 to 48 on level 20; level 9 has
  35. The phone measure (Done when 4) runs on level 20, the most farmers.
- **The other 21 packs** (`ls`, 2026-12-12): 733 files, every pack with its own `X Bot.fbx`. Flail candidates:
  `falling idle` (Action Adventure Pack), `fall a loop` (Pro Longbow Pack), `jump loop` (Pro Rifle Pack),
  `zombie agonizing` (Not So Scary Zombie Pack). Wave candidates beside `injured wave idle`: `goalkeeper directing`
  (Soccer Game Pack), `happy hand gesture` and `acknowledging` (Gestures Pack Basic), `standing taunt battlecry` (Pro
  Melee Axe Pack). None seen moving yet.
- **Mixamo's terms** (the FAQ, https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html, last updated 2021-09-14,
  read in the browser on 2026-12-12) [V]: characters and animations are royalty free for personal, commercial and
  non-profit projects, video games named. It says nothing on sharing the raw files, on a credit, on clips carried
  onto other characters, or on training. So the rule above stands: the clips stay out of git and ship only inside the
  build.
- **The farmer's own track:** a range-of-motion test, no standing pose (TOR-T12-Q9, `tools/synty_models.json`'s
  `_note`); the game draws each farmer in the pose `arms-down`, made by script, one material, 1,891 to 2,131
  triangles (`farm_kinds.json`).
- **How farmers are drawn now** (`src/view/scene.ts`, `build()`): one `InstancedMesh` per character, three draw
  calls for every farmer on a level; TOR-T23's reaction (`src/view/react.ts`) turns a person to the saucer and hops
  them within 0.4 of the view's radius. The bundle loads in `scene.ts`, so a clips bundle can load there too,
  without `src/main.ts`.
- **The frame bar** (TOR-T32's facts): it holds in play on level 6, and misses standing still in level 6's heaviest
  view at 204 calls. A draw call per animated farmer adds up to 48.
- **A farmer on the phone** is about 19 points tall at size step 1 and about 4.5 at step 5 (corrected in chat 2:
  the game frames the view radius across the narrow side of a 9:16 column, 616 points high, from 58 degrees above,
  `src/sim/sight.ts`, so the camera stands 34.3 m off at step 1 and a 1.83 m farmer shows 0.97 m of height; the first
  figure, 39 and 9 [I], left the pitch out). The motion page's game size draws them so (`?size=game&step=`).

## Questions for the first round (each with a recommendation)

1. **Which clips.** Recommended: two or three work loops from the Farming Pack, one wave, one flail (from a pack
   not listed yet, or made by script if none fits).
2. **Who animates.** Recommended: people within the view play clips; past it they hold a pose. The numbers come
   from the phone measure.
3. **The far pose and the fallback's poses**, taken from the same clips.

## Done when

1. **Start facts:** Mixamo's terms read and their source noted; the other 21 packs listed; the farmer's own track
   read (pose or motion).
2. **The carry-over script** with its check: at sampled frames each mapped bone points within the tolerance of
   its source bone. Pass: a carried clip. Fail: a scratch bone map with the left and right arms swapped.
3. **Seen moving:** three clips on one farmer in the game on the PC, beside the same moments as swapped poses,
   on a page the user watches; the user picks clips or poses.
4. **Measured:** level 20 with its 48 farmers animated (level 9's 38 when this was written; Facts, 2026-12-12), on
   the iPhone 13 against the frame bar (TOR-Q06), a `guided-session` round.
5. **The decision** to the user, logged as `TOR-T14-Qn`: clips go on, or poses; and the Size of the rest written
   here.

## User steps

- Answer the question round; watch the motion page and pick; the phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T14-Q1 | **People move by real clips, with poses from the clips as the fallback**: farmers work in place, wave when the saucer is near and flail in the beam; the clips play on people near the saucer and far ones hold a pose. Why: farmers busy at work until the beam arrives make the comedy the tone rule asks for, and a lift is the moment to show most strongly. Pillar 2 and TOR-T02-Q17; Sellers ch. 8, "Providing Feedback". Not taken: code motion only (one rigid pose that bobs). The user, 2026-12-09, in TOR-T12's question round. |
| TOR-T14-Q2 | **People's motion is its own ticket**, after TOR-T12's chat 1. Why: it rests on two trials not yet run, so it keeps TOR-T12's size honest, and motion can be delayed or cut alone if the time box presses (TOR-Q20). Walking farmers would be moving targets, a rule change: the backlog. |
| TOR-T14-Q3 | **Clips are baked into a texture and played on the graphics chip, the farmers still batched** (2026-12-12, chat 1, the user: "Q1 - A"). Every frame of every clip is stored as bone matrices in a texture; each farmer reads its own clip and moment, so all of them move and a level's farmers stay three draw calls. The phone measure (Done when 4) measures this. Pillar 3 (the frame bar); a technical question, no design lens bites. Not taken: one animated character per farmer (three.js `SkinnedMesh`; up to 48 more draw calls and 55 bones a farmer on the processor, so only near ones could play); poses swapped (stop-motion; the fallback, shown beside the clips on the motion page). Every farmer plays, so no far pose (TOR-T14-Q1's far pose falls away). |
| TOR-T14-Q4 | **Three moments, candidates picked on the motion page** (2026-12-12, chat 1, the user: "agreed"): work from the Farming Pack (`dig and plant seeds`, `watering`, `pick fruit`, `pull plant`), the wave (`goalkeeper directing`, `happy hand gesture`, `injured wave idle`), the flail (`falling idle`, `fall a loop`; made by script if none reads at phone size). Pillar 2 and TOR-T02-Q17; Sellers ch. 4, "Player Behaviors and Cognitive Load" (an animation reads faster than an icon). |
| TOR-T14-Q5 | **One job a character, with Synty's own tool fixed to the hand** (2026-12-12, chat 1, the user: "A"): the old man digs with the spade, the woman waters with the can, the boy picks or pulls bare-handed; still three draw calls. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: every job on every character (nine meshes); no props (miming). |
| TOR-T14-Q6 | **Near the saucer a person turns to it and waves; the wave takes the place of TOR-T23's hop** (2026-12-12, chat 1, the user: "A"). Pillar 2; Schell #64 Juiciness against #62 Transparency, ch. 15. Not taken: the wave and the hop together; the hop with no wave. |
| TOR-T14-Q7 | **Of the other things, only the windmill's sails would turn, slowly; the scarecrow, tractors and carts stay still** (2026-12-12, chat 1, the user: "agreed"). The sails need the build script (`tools/synty_build.py`), outside this run's files (TOR-Q58), so they go to the backlog with their cost. Pillar 2; Rogers lvl 6, "the camera points at the goal". |
| TOR-T14-Q8 | **The boy pulls plants** (`Farming Pack/pull plant`; 2026-12-12, chat 2, the user: "Q1 - agreed"). From the game's camera, 58 degrees down, his whole shape folds and rises, where a raised arm (`pick fruit`) barely changes it at 19 points. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Sellers ch. 4, "Player Behaviors and Cognitive Load". Not taken: `pick fruit` (the user: it would need a bucket to put the fruit in). |
| TOR-T14-Q9 | **The flail is `Pro Longbow Pack/fall a loop`** (2026-12-12, chat 2, the user: "Q3 - fall a loop"): the spread fall with the arms moving, over a 1.1 s loop; the beam's own tip and spin add to it. Pillar 2 and TOR-T02-Q17; Schell #64 Juiciness against #62 Transparency, ch. 15. Not taken: `falling idle` (nearly a held pose); a flail made by script (to the backlog if the phone round finds it too calm). |
| TOR-T14-Q10 | **Clips, smooth, not held poses** (2026-12-12, chat 2, the user: "Q4 - agreed"); the poses stay the fallback if the phone round misses the frame bar. Pillar 3; Sellers ch. 8, "Providing Feedback". |
| TOR-T14-Q11 | **The old man digs with the Farm spade scaled to 0.22, a 32 cm hand trowel** (2026-12-12, chat 2, the user: "Q6 - A"): the full spade did not fit the kneeling dig (the user). At game size any tool is 2 to 3 pixels, so the Town pack's real trowel (46 cm, on the Town atlas, about a third of a chat to move its colours onto the Farm one) would show only close up; this keeps the farmers on one pack. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: the Town trowel or garden fork; the seed packet; nothing in hand. |
| TOR-T14-Q12 | **The wave is `Waving/Waving`**, the user's own download (2026-12-12, chat 2, the user: "Q5 - Waving"; the clip in `E:\GameDev Assets\Animations\FBX\Mixamo\Waving`, added by the user after none of nine library candidates fitted): both arms high over the head, waving, with a short arms-down pause in its 3.2 s loop. From the 58 degree camera two raised arms change a farmer's shape the most, and the saucer is overhead. Pillar 2; Rogers lvl 10, "State on the model"; Sellers ch. 4, "Player Behaviors and Cognitive Load". Not taken: `Waving (1)` (one small arm, nonstop), `Waving (2)` (long rest), `throw in`, and the first round's six (`goalkeeper directing`, `happy hand gesture`, `injured wave idle`: the user, "neither is good"). |
| TOR-T14-Q13 | **Round 1 is played on the phone, not the PC** (2026-12-12, chat 3, the user: "Let's do the round on the phone instead", after the PC checklist was handed over). The PC checklist `docs/sessions/TOR-T14-r1.md` was never played; chat 4 rewrites it for the iPhone 13 and may join it with the frame measure on level 20 (Done when 4) in one phone round. A technical question of where the round runs; no design lens bites. |
| TOR-T14-Q14 | **The flail keeps its fast blend, 0.08 s** (2026-12-12, chat 4, round 1, the user: "R6 - fast"; R5: the flail "too short to be seen, however that's ok as it's a necessary state (being beamed up)"). `FLAIL_BLEND` stays; the round's `&flailblend` switch is removed. Pillar 2; Schell #64 Juiciness against #62 Transparency, ch. 15. Not taken: the soft blend at 0.25 s, the other clips' (R6); a longer flail (the lift's length is the sim's, a rule). |

## Handoff

**Done** (run log below): chats 1 to 3, the carry-over, the motion page, the picks (Q3 to Q12) and the game wiring.
Chat 4: round 1 on the iPhone 13 (`docs/sessions/TOR-T14-r1.md`, its Results), every row passed; Q14 (the fast flail,
`&flailblend` removed); the read of the whole diff and its fixes (2f80e95); `AGENTS.md`'s lines for `farm_clips.bin`.

**Left for chat 5:**

1. **The decision (Done when 5)**, put to the user as a question round (`mattpocock-skills:grilling` and
   `design-lenses`), logged as `TOR-T14-Q15`. The facts, from round 1's R1 and R2 (both bot runs on level 20, the old
   build first): tries 2 to 4 meet the bar's 30 s window in both builds (58.6 to 58.8 fps before, 58.1 to 58.3 with the
   clips, worst seconds 52 to 55); over each whole 40 s try the old build meets it (58.1 to 58.5) and the clips just
   miss (57.6 to 57.8); the screen rate 58.43 Hz against 58.06 Hz, about 0.1 ms a frame, on a phone 3 min warmer; the
   first try misses in both builds (the load's stall, a backlog lead for TOR-T32). Recommended: **clips go on** (the
   user's Q10 pick; the cost sits inside the bar's window; held poses would not cut it, since the pose path in
   `clips.ts` still skins every vertex on the graphics chip, and a pose mesh of its own would save at most that 0.1 ms).
   Pillar 2 and TOR-T02-Q17; Sellers ch. 8, "Providing Feedback". Not taken: poses (TOR-T14-Q10's fallback).
2. **The close:** this row in `docs/tickets/README.md` (closed, the chats run: 5), the run log's chat 5 line,
   `usage.py table --write --metrics metrics.md` (a worktree, `AGENTS.md` Gotchas), the ticket to `docs/tickets/closed/`
   as the README's rules say. No code is left; the read is done (its line is in the run log, chat 4). The coordinator
   rebases onto `main` and merges.

**Gotchas:** a `--set sheet` bake now goes to `farm_clips_sheet.bin` and the game refuses any bake but the game set
(still farmers, a console warning). The read's finding on a clip missing a bone (`clip_carry.py`, `fail` in place of
a `KeyError`) is not shown to fail: it needs a Blender run on a clip without that bone.

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T14-people-motion.md and do it.`

## Run log

### Chat 1, 2026-12-12 (Opus 5.5, high; a worktree beside TOR-T34, TOR-Q58)

- Facts checked and corrected in the ticket: people a level now 11 to 48 (level 20); the other 21 packs listed with
  their flail and wave candidates; Mixamo's FAQ read in the browser (the agent's fetch got a 403); the farmer's track
  is a range-of-motion test (TOR-T12-Q9); how farmers are drawn (three `InstancedMesh`es, `scene.ts`).
- The round: TOR-T14-Q3 to Q7, the user's "A, agreed, A, A, agreed".
- `tools/clip_carry.py`: the arms-down fit measured here equals `farm_kinds.json` for all three farmers (0.4132 /
  1.8, 0.4078 / 1.809, 0.4154 / 1.7986); the shade taken from `farm_kinds.glb` at 0.0 cm, min 0.451 (aoMin 0.45). The
  check: pass, the config's map, every clip's worst bone 18.4 to 18.8 degrees, always a hand (the T-poses' own offset,
  18.4); fail, a scratch map with the arms swapped, 176.2 degrees at `lowerarm_l`, exit 1, no file written. The sheet
  set: 14 clip bakes, 2,219 frames, 3,888,264 bytes. `goalkeeper directing` walks 390 cm, so it is held in place
  (`inPlace`); the work clips move the hips 12 to 33 cm.
- `src/view/clips.ts` and the motion page: `npx tsc --noEmit` passes; not run in a browser.
- Stopped at the quiet zone (266k at the last build step), so the page's first look and the game's wiring move to
  chat 2. Peak context about 275k. Helpers: one `web-fetch` agent, 10,325 tokens (the FAQ, refused with a 403).

### Chat 2, 2026-12-12 (Opus 5.5, high; the worktree beside TOR-T34, TOR-Q58)

- The page seen for the first time: it drew and moved, the farmers black-faced. The cause: `clip_carry.py` wrote
  Blender's V; the game's farmer UVs are one minus the bake's on all three (0.0118 against 0.9882, a scratch compare
  of `farm_kinds.glb` and the bin); fixed. The spade hung along the T-pose's up, so it stuck out sideways with the arm
  down; the frame read in Blender (the thumb toward -y, forward). Game size had used 39 points a farmer; the game's
  framing (`sight.ts`) gives 19 at step 1 and 4.5 at step 5; the page now uses it and the Facts are corrected.
- Shots with the browser kit's `shot.mjs` (1600 by 1100 and 1500) and eight held moments a candidate (`&t=`) made the
  strips the user saw; the Town pack's trowels rendered in headless Blender beside the scaled spade.
- Round 1 (the user): Q1 agreed, Q2 none of the three waves, Q3 fall a loop, Q4 agreed; the can backward, the spade
  wrong for the kneeling dig, pick fruit wants a bucket. Round 2: six more waves baked; the user added three `Waving`
  clips to the library and picked `Waving`; Q6 A, the spade at 0.22.
- Bakes: the sheet set four times (19, 24, 18 bakes; the check passing on each, worst 18.4 to 18.8 degrees, a hand),
  the game set once (9 bakes, 853 frames, 2,084,200 bytes).
- The test: pass 6 of 6 on the real bake; fail cases in a scratch copy, each failing its own test (V unflipped, bone
  moves times 10, a swapped matrix read). It found `parseClips` crashing on a short file; it now refuses one.
- Stopped in the quiet zone (264k when the test ran), so the game's wiring moves to chat 3; Size raised to 4.

### Chat 3, 2026-12-12 (Opus 5.5, high; the worktree beside TOR-T34, TOR-Q58)

- The game wiring (f40dc7d), in `src/view/` only, `src/main.ts` untouched: `models.ts` keeps a part's model name;
  `scene.ts` loads the bin by `import.meta.glob` (eager, `?url`) beside the bundle in one `Promise.all`, so the
  warm-up compiles the clip shader; `clips.ts` `ClipPlayer`, `workStart` (golden-ratio phases), `WAVE_HOLD` 0.6 s,
  `iMix` now (start, seconds); `react.ts` `near` and `hopless`. Each farmer model is one part in `farm_kinds.glb`
  (read from its JSON), so draw calls are unchanged.
- Found in play: the flail hardly showed. A farmer's rise is `0.5 * min(1, (0.42 / beam / 0.625)^2)`: 0.23 s at step
  1, 0.07 s at step 2, plus the 0.15 s take, under the 0.25 s blend. A frame-by-frame record of a lift on level 20 (a
  canvas copy each frame after the game's draw): taken at about 250 ms; with a 0.08 s flail blend the flail reads
  from about 70 ms. The blend is put to the user in round 1, R4, with `&flailblend=0.25` for the other.
- Tests: `clips.test.ts` (the player), `react.test.ts` (near, no hop), 15 of 15 with `models.test.ts`; `tsc` clean.
  Fail cases: eight mutations in a scratch copy (a junction to `node_modules`, removed after), each failing its own
  test; the restored copy passing.
- Seen on the PC (dev server 5181, level 20): work loops moving, the woman's wave with the saucer 3 m off, the flail.
  Production build: `ready_check.mjs` clean on 4183; `play_check.mjs` with `tools/play_check.json`, all 122 passed.
  Port 4181 was held by TOR-T30's scratch preview (another session's, left running), so the round uses 4183; a
  `tor-preview-4181` entry is in `.claude/launch.json` (a81d157).
- Round 1's checklist, `docs/sessions/TOR-T14-r1.md`, checked by the `round-checker` (126k tokens): 5 findings, all
  true and fixed (a farmer waving at level 1's start, the shadows unchanged, the flail blend's test passing at 0.25,
  the wave's rest, "a third of a second"); the test's new bound passes at 0.08 s and fails at 0.25 s in a scratch copy.
  A second check on the fixes (65k tokens): 3 findings, all true and fixed (two table rows cut in two, the wave's
  half-second lead-in and 1.5 s rest, where the waving farmer stands).
  Stopped at the quiet zone (260k when the play-through ended). The PC checklist was handed to the user, who asked
  for the round on the phone instead (TOR-T14-Q13, 284k): too big for this chat, so it moves to chat 4. The preview
  on 4183 was stopped.

### Chat 4, 2026-12-12 (Opus 5.5, high; the worktree beside TOR-T34)

- Draw calls on level 20 before the clips (b8c6e19, a scratch worktree on 5182) and after (5256cf0, 5181), the dev
  build at 390x664, `__game.info()`: the same in six views (79 to 196); triangles 13,590 more, one texture more.
- Round 1 rewritten for the phone (TOR-T14-Q13), with the frame runs; `tor-preview-https-4444` in `.claude/launch.json`;
  b8c6e19's build served from a scratch worktree on 4445 (a temporary launch entry, not committed). `play_check.mjs`
  all 122 passed; `ready_check.mjs` clean on every link (http, since headless Chrome does not trust the authority).
  Round check (164k tokens): 3 findings, 3 true and fixed, the main one that a miss could not be put on the clips, so
  the baseline run was added. Second check (124k): 6 findings, 6 true and fixed (the order of the two runs, now the old
  build first; R1's file to the project; a hand-over row number; the geometry count; "tree clean"; the Goal's 38).
- Round 1 (the user): every row passed (Results in the checklist); R2's answer "reads" fits no answer of that row and
  the user is to be read back in chat 5; its file arrived and was sent. R6 fast: TOR-T14-Q14.
- Without `farm_clips.bin` (moved aside, put back): level 20 loads with no error, drawn as b8c6e19 draws it.
- The read of the whole diff (`checker`, 134k tokens): 10 findings; 8 true and fixed in 2f80e95 (a sheet bake at the
  game's path stopped every level building; the tool defaulted to that; the real-bake test passed on it; the header's
  bounds; a switch mid-blend jumped; the shader untested, now a text pin and a renamed test; a missing bone's traceback;
  old text), 1 true and passed on (the outline cue keeps the standing pose: the backlog, with the shadows), 1 false and
  dropped (the pelvis never moving: Blender shows `Pelvis` has no parent bone on all three farmers, so the hips' motion
  applies). Tests 18 of 18, `tsc` clean; four broken copies each fail their own new test, the restored copy passes.
- Stopped at the quiet zone (261k when the read's fixes began): the decision goes to chat 5; Size raised to 5.
