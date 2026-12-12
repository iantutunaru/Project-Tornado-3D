# TOR-T14 People's motion: Mixamo clips on the Synty farmers, tried and measured

**Model:** Opus, high effort. **Size:** 1 chat, the first only (the build rests on two trials not yet run; this
chat writes the Size of the rest); 3 (chat 1: the carry-over and its check, the player and the motion page;
chat 2: the page seen and the pick round, the picks wired into the game; chat 3: the phone round, the read of the
diff, the decision and the close).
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
2. **The cost.** An animated character is drawn and computed one by one, unlike the batched things. What up to 38
   of them cost on the iPhone 13 is not measured.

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
4. **Measured:** level 9 with its 38 farmers animated, on the iPhone 13 against the frame bar (TOR-Q06), a
   `guided-session` round.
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

## Handoff

**Done in chat 1** (run log below): the facts checked; the round, TOR-T14-Q3 to Q7 (clips played on the graphics
chip, farmers batched; candidates picked on the page; one job a character with its tool; the wave in place of the hop;
the windmill's sails to the backlog); `tools/clip_carry.py` with its check, proven both ways; `src/view/clips.ts` (the
player: parser, shader patch, instance attributes, `momentOf`, `skinOnCpu`); the motion page
`art/sheets/TOR-T14-motion.html` / `.ts`. **Not yet run in a browser:** the player and the page only type-check.

**Left for chat 2** (the page, the pick, the game):

1. Make `art/synty-converted/farm_clips.bin` if missing: `python tools/clip_carry.py --set sheet` (about 2 min,
   run in the background). The worktree's dev server uses port 5181 (TOR-Q36); `.claude/launch.json` has only
   5180, so add a `tor-dev-5181` entry there for `preview_start` (a shared file: say so in the commit).
2. Open the page on the dev server, read the console, and fix the shader or the page until all nine cells move. Then
   place the tools: the `prop` entries' `palm`, `grip` and `rot` in `tools/clip_carry.json` are first guesses (the
   spade's origin is the top of its handle, the can's grip guessed at its handle, z 0.45). Judge them close up and at
   game size (`?size=game`).
3. A test for the player (`src/view/clips.test.ts`, skipped when the bin is missing): `skinOnCpu` at a clip's frame 0
   against the parsed rest positions moved by the same bone; name its pass and fail case (SU-T20).
4. The pick round (one of the chat's two rounds): the boy's work clip, the wave, the flail, clips or poses. Log as
   TOR-T14-Q8 onward; fill the config's `game` picks; `python tools/clip_carry.py --set game`.
5. Wire it into the game, in `src/view/` only: `models.ts`, keep each part's model name (the node's extras) so a
   farmer variant finds its character; `scene.ts` `build()`, farmer parts get `clipGeometry` and `clipMaterial`
   (keep `kindModels` static: `kindPictures` draws from it), each frame `CLIP_TIME.value = this.clock`, and a farmer's
   moment from `momentOf(rising, near)` with `playClip` on a change (work starts at a random point per farmer);
   `react.ts`, expose a person's nearness and draw no hop when clips play (TOR-T14-Q6). Load the bin with
   `import.meta.glob`, so a checkout without it keeps today's still farmers. If any step needs `src/main.ts`, stop and
   ask (TOR-Q58).
6. The `AGENTS.md` Builds and Gotchas lines for `farm_clips.bin` (`--set game` once on a PC without it): `AGENTS.md`
   is not on this run's file list; ask the coordinator, or leave it for the close.

**Chat 3:** the phone round on level 20 (48 farmers, the most) against the frame bar (TOR-Q06), a `guided-session`
checklist that gets the `round-checker`'s check; the read of the whole diff by a fresh `checker` (SU-T19); the
decision TOR-T14-Qn (clips go on, or poses) to the user; the close.

**Gotchas:** GLSL has no `mix` for matrices (the player blends by hand); three's own skinning stays off, so
`skinIndex` and `skinWeight` are declared by the patch; the things' cast shadows stay the still farmer's hull; the
check's tolerance (20) is set by the hand's T-pose offset, 18.4 degrees, written in the config's `_note`.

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
