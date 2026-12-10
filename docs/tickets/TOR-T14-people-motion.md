# TOR-T14 People's motion: Mixamo clips on the Synty farmers, tried and measured

**Model:** Opus, high effort. **Size:** 1 chat, the first only (the build rests on two trials not yet run; this
chat writes the Size of the rest).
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
- **A farmer on the phone** is about 39 points tall at size step 1 and about 9 at step 5 [I, from the view radii
  9 and 38 m on a 390 point wide screen]: what reads at step 5 is found out on the sheet.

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

## Handoff

Starts from this file, once TOR-T12's chat 1 is committed.

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T14-people-motion.md and do it.`

## Run log
