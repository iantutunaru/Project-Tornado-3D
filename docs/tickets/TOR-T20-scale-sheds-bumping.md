# TOR-T20 Scale, sheds and bumping

**Model:** Opus, high effort. **Size:** 3 chats (the scale and the shed with their sheet; bumping with the bot and
its round; the read of the diff and the close).
**Depends on:** TOR-T16, TOR-T19 (the same sim files). **Settles:** the things' sizes against each other and the
saucer; a proper shed in the outhouse's place; buildings that block the saucer until it can lift them (TOR-Q26),
with the test bot steering round them.
**Touches:** `src/sim/` (not `place.ts`'s patches), `src/bot/`, `tools/synty_models.json`, `tools/synty_build.py`,
`src/view/models.ts`, `src/view/cues.ts`, `src/view/cueMeshes.ts`, `art/sheets/`, `docs/design/rules.md`,
`docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares `tools/` and the models bundle with
TOR-T14 and TOR-T22, so it never runs beside one of them.
**Skills:** `sim-patterns`, `bot-ai`, `unit-movement`, `design-lenses`, `guided-session`,
`mattpocock-skills:grilling`.

## Goal

The user (the planning chat, 2026-12-10): "replace current outhouses with proper shed + props inside them, as
outhouses as big as houses is not realistic", and: "rescale everything + if your UFO is not big enough and you try
to pass through a silo which is taller than you, then you bump into it, so it's more realistic".

1. **Scale.** A table of every kind's size in the game beside its real size, and the saucer's at each step; the
   user picks how far the game moves toward real proportions, on a sheet at game size.
2. **The shed.** A shed model in the outhouse's place, with props, on the same sheet. Whether the props are
   dressing or things the beam takes (the backlog's "barrels and hay bales as liftable kinds", TOR-T12-Q34) is a
   question of the round.
3. **Bumping.** A building the saucer cannot lift yet stops it and the saucer slides along it; small things never
   block; a blocking thing looks solid before the saucer touches it. Which kinds block, and from which step the
   saucer passes over them, is the round's question. The test bot steers round what blocks.

## Facts checked when this ticket was written (2026-12-10)

- The shed is Synty's `SM_Bld_Outhouse_01` (`tools/synty_models.json:67`); its candidates list already names
  `SM_Bld_Garage_01`, `SM_Bld_Shelter_01` and `SM_Prop_Chicken_Coop_01` (`:71`).
- Footprint radius by size class: 0.35, 0.8, 1.6, 3.0, 5.0 m; the beam's radius by step: 1.0, 1.8, 3.2, 5.5, 8.0 m
  (`src/sim/tuning.ts`). How a model is scaled to its footprint is not read yet: find it in `tools/synty_build.py`
  and `src/view/models.ts` first.
- Player 1 said the silo on the last level was taller than the saucer (TOR-T04-Q32).
- Nothing blocks the saucer today; the vision lists hazards as out of scope. A blocked way is an obstacle, not a
  hazard: it must never shrink or push the saucer.
- TOR-T16's research (`docs/research/genre-feel.md`, question 3 and the change list for TOR-T20): Hole.io's hole
  is never stopped (too-big things only wobble and block other things); blocking is Katamari's way (bigger things
  are hurdles). No hole game marks a too-big thing before contact.

## Done when

1. The scale table and the sheet are seen and picked; the kinds stand at the picked sizes in the game.
2. The shed's pick stands in the game; `npm run kinds` builds it and `tools/bundle_check.ts` passes.
3. Bumping has tests: a pass case (a step 1 saucer is stopped by a house and slides along it; a crop does not
   stop it) and a fail case (the same test fails on the sim before this ticket).
4. The test bot wins levels 1 to 10 with `&noclock` and is never stuck against a building for more than a second
   in 200 seeds a level.
5. The user has flown it on the PC and the iPhone 13; the frame bar holds. `npm test`, `tsc`, the play check and
   the read of the diff are done.

## User steps

A question round, the sheet's pick, one PC and phone round.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
