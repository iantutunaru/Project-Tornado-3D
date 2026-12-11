# TOR-T23 Saucer feel: tilt and sway, the beam's effects, the size-up moment, things that react

**Model:** Opus, high effort. **Size:** 3 chats (the saucer's motion and the beam with their round; the size-up
moment and the things' reactions with their round; the phone's frame round, the read of the diff and the close).
**Depends on:** TOR-T16, TOR-T19 and TOR-T20 (both done with the view's files), TOR-T03 (the saucer it moves,
TOR-T03-Q6). **Settles:** how the saucer, its
beam and the things around it move and answer, picked by the user from variants flown.
**Touches:** `src/view/scene.ts` and new files beside it for the saucer, the beam and the effects,
`src/input/drag.ts`; beside TOR-T25 also (TOR-Q54) the lines of `src/main.ts` that make the 3D view and pass it
events, `src/ui/pilot.ts` (when the cat calls) and new files of its own in `src/ui/`; `art/sheets/`, `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares
`src/view/scene.ts` with TOR-T14, TOR-T15 and TOR-T19, so it never runs beside one of them.
**Skills:** `frame-budget`, `browser-game-kit`, `design-lenses`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

From the user's list (the planning chat, 2026-12-10): "make the UFO tilt and sway with movement", "refine UFO
effects", "make object more reactive to the pull", "add more juice to player progression between sizes in the
level", "add more juice to the game process". View only: no rule changes.

1. **The saucer's motion:** it leans into its flight, sways when it stops, bobs while it hovers. With it the
   backlog's "turning by a short slide" (the user in TOR-T09's round 2: "too slow on turns"), which changes the
   drag in `src/input/drag.ts`.
2. **The beam and its effects:** the beam's look, what it does to the ground under it, particles on a lift.
3. **The size-up moment** (pillar 1): the backlog's smooth grow, a camera shake (criterion 3), a callout, the
   world pulling back; and the backlog's set piece when the landmark goes up.
4. **Things react:** what stands near the beam leans, shakes or looks up before it is taken; a too-big thing's
   wobble reads as "not yet".
5. **The bump against a building** (TOR-T20-Q13; the user in TOR-T20's round 1, on the PC and the phone: "right (though
   needs more reaction to bumping against things, both from saucer and the shed)", "needs more feedback to the
   player"): the saucer and the building both answer a hit, a head-on one more than a glancing one. Offered there as
   two strengths to fly: a nudge (the saucer tips against the wall and springs back, the building shakes away from the
   hit) and a thud (the same, stronger, with a puff of dust and a small camera shake). View only: the wall never
   pushes the saucer.
6. **Things pass through the saucer as they rise** (the user in TOR-T20's round 2, 2026-12-10: "all lifting animations
   need to be refined as items sometimes pass through the saucer when they get to the top spot. Perhaps scale object down
   as it flies upwards and get closer to being collected?"). The shrink is the user's idea, to fly as a variant; whether
   it is done here or sooner is a question for this ticket's round, not yet asked.
7. **A golden hour on some levels** (TOR-T22-Q3, the user, 2026-12-11; from the backlog's "a time of day per level"): a light of its own
   for some of levels 11 to 20, built here or after this ticket, since the light is read once in `src/view/scene.ts`'s constructor and
   the baked shadows take its sun. The light must not hide what can be lifted. Cost: under half a chat [I] and its own sheet at phone
   size, which picks the light and the levels.

Each part is shown as two to four variants behind a switch and picked by flying them, never from a description.

## Facts checked when this ticket was written (2026-12-10)

- **The saucer is TOR-T03's from its build on** (TOR-Q44, added 2026-12-10): built in code in `src/view/saucer.ts`
  with a see-through dome and a 2D cat inside, in place of the one cylinder the lines below describe. The tilt, the
  sway and the bump are flown on it. The cat has four poses, each with one cause, and flinches on a bump
  (TOR-T03-Q3); a call window with the cat's face slides in at a size step, and the size-up variants use it in place
  of a bubble beside the saucer (TOR-T03-Q1). Read TOR-T03's decisions before the round.
- **From TOR-T03's close (2026-12-11):** `Saucer` (`src/view/saucer.ts`) is one `group` that `GameView.frame()` puts in place and scales to half the beam's radius
  each frame (`this.saucer.position`, `.scale`); no line turns it, so a tilt is a rotation of that group. Inside it hull and lamps spin, the cat (a sprite, always
  facing the camera) and the glass do not: tilt the group and the cat leans only if its `material.rotation` is set too. `Saucer.frame(dt, mood, open)` already
  gives the cat its hop, bob, shake and the bump's flinch (`FLINCH`, about 0.2 s seen). Draw order: the cat 5, the glass 6 (`CAT_ORDER`, `DOME_ORDER`). Its shape and
  colours are the numbers in `SAUCER`; its height by size is `SAUCER_HEIGHT` in `scene.ts`.
- **The call** opens for 2 s at a size step with the cheer and stays open in the last 5 s with the alarm (`REACTIONS`, `src/ui/pilot.ts`); the size-up's variants time
  themselves against it. Only `won` and `failed` end it, and a size step in the last 5 s does not cheer (TOR-T03-Q10).
- The 3D view is one class, `GameView`, in `src/view/scene.ts` (866 lines): `frame()` at `:668`, `place()` at
  `:798` with `pull` and `tilt` parameters for a thing, `animateReach()` at `:542`. What these already do is read
  first.
- The beam, the ring and the saucer change size in one jump on the tick of a step (the backlog, from TOR-T07-Q11).
- Why today's bump reads as nothing (TOR-T20 chat 6): the beam is twice the saucer's disc, so the too-big wobble (0.35
  s) starts before the stop, and `onEvents` in `src/view/scene.ts` skips the sim's `bump` while one runs: 602 of 640
  bumps on the sim showed nothing new. The saucer has no reaction at all. The sim's `bump` carries the building only,
  not how hard or from where the saucer hit: the view works that out, or the sim's event grows.
- Why things pass through the saucer (TOR-T20 chat 7, read in `src/view/scene.ts`, the rising loop in `frame()`): a
  thing's base rises to 0.8 of the saucer's height (`RISE_TOP`) while it shrinks only to 0.8 of its size, and the rest of
  the shrink comes in the last 0.15 s (`TAKE_SECONDS`), after the rise. So any thing taller than a quarter of the saucer's
  height (3.2 m at step 1, 13 m at step 5) ends with its top above it: the 10.5 m silo at 18.8 m, a 1.8 m farmer at 4 m.
- The sim's `bump` comes once for each building met (TOR-T20 chat 7), also off one straight onto the next.
- The frame bar on the iPhone 13 was met with the Farm's art in TOR-T12's round 5 (levels 6 and 10); every effect
  here is measured against it.
- TOR-T16's research (`docs/research/genre-feel.md`, questions 5 to 7 and the change list for TOR-T23): the take
  sound is the cue the genre's designers rank first; Katamari's designer judged its size-up too weak; medium juice
  beats none and extreme; no Safari on iOS can vibrate (`navigator.vibrate`), so the iPhone is planned without
  haptics; no published numbers exist for tilt, sway or bob.

**Checked against the code again on 2026-12-11 (chat 1, at 4658b73); where a line above differs, these hold:**

- `src/view/scene.ts` has 958 lines: `animateReach()` at `:603`, `onEvents()` at `:716`, `frame()` at `:737`, `place()` at `:897`, `placeAt()` at `:903`. Find
  them by name.
- The saucer on the iPhone's 390 px wide screen is 24, 29, 35, 41 and 45 px wide at steps 1 to 5 and its beam on the ground 43 to 82 px (computed from
  `CAMERA`, `SAUCER_HEIGHT` and `TUNING`; the same 24 to 45 px as TOR-Q44): a tilt has to be large to be seen.
- The camera already eases out at a size step (63% in 0.4 s, 92% in 1 s, `easeView`, in the sim since TOR-T10-Q21). What still jumps in one tick: the
  saucer, its height, the beam and the ring.
- Every thing but the crops and the buckets ends its rise with its top past the saucer's belly (the models' heights in `farm_kinds.json`, the rise's
  0.8 and 0.8, the belly at 0.28 of the beam's radius under the seat): a crate by 0.3 m, a farmer by 1.1, a house by 3.4, the barn by 5.6, the silo by
  8.0, the windmill by 9.2.
- The drag (`src/input/drag.ts`): the direction runs from the first touch point, which never moves, with a dead zone of 8 px. After a slide of 150 px a
  turn back starts only once the thumb has come back those 150 px.
- A win's card shows on the frame of the win (`hud.showWon` in `src/main.ts`, TOR-T25's lines), so the landmark's last 0.15 s are under it.
- The goal lists seven parts, not six (the golden hour came last, TOR-T22-Q3).

## Done when

1. Each of the six parts has its variants on the page, flown and picked by the user; the picks are the defaults
   and the rest is removed.
2. The frame bar holds on the iPhone 13 in Safari and Chrome on levels 6 and 10 with the picks on.
3. A size step can be told from a lift with the sound off (asked in the round).
4. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round; two flying rounds in the first two chats; a phone round in the third.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
