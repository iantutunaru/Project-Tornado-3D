# TOR-T23 Saucer feel: tilt and sway, the beam's effects, the size-up moment, things that react

**Model:** Opus, high effort. **Size:** 3 chats; 4 (TOR-T23-Q9); 5 (chat 1); 6 (chat 2): the question round and the versions' parts; their wiring; their round and the picks; the
size-up moment, the things' reactions, the bump and the level's end with their round; the golden hour with its sheet; the phone's frame round, the read of
the diff and the close; 7 (chat 6): the phone round, its picks, the read of the diff and the close go to chat 7, since chat 6 reached its quiet zone as the round was ready.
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
| TOR-T23-Q1 | 2026-12-11. **The saucer's motion is flown in three strengths beside today's** (the user: "agreed"): it tips into its flight and bobs while it hovers; A calm (about 12 degrees, no swing), B springy (about 20, swings once past level on a stop), C loose (about 30, two or three swings). The beam stays upright, since it shows the reach; the cat leans along. Pillar 1; Schell #64 Juiciness, ch. 15. |
| TOR-T23-Q2 | 2026-12-11. **Turning by a short slide: the point the drag is measured from follows the thumb on a 60 px leash** (the user: "B"; read back as: this version is built, flown beside today's). The flying speed and the clocks stay. Pillar 3; Schell #34 Skill, ch. 12. Not taken: 35 px (quicker, a shaky thumb steers more). |
| TOR-T23-Q3 | 2026-12-11. **The beam: bands of light that rise in it, with a soft pool on the ground ending at the beam's circle** (the user: "B"; no reference named; read back as TOR-T23-Q2's). The pale blue stays: white is the goal's, yellow the too-big things'. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: a plain soft light, a swirl. |
| TOR-T23-Q4 | 2026-12-11. **On a lift: a puff of dust and grass where the thing leaves the ground, a small flash under the saucer and a blink of the size ring when it is in** (the user: "B"). Pillar 2; Sellers ch. 8, "Providing Feedback". Not taken: "+1" numbers (the order slip counts; TOR-T16's candidate 4). |
| TOR-T23-Q5 | 2026-12-11. **A rising thing is sucked in: it shrinks so its top stays under the saucer and stretches thin toward it near the end** (the user: "B"), done in chat 1. The lift's time stays the sim's. Pillar 2; Schell #64 Juiciness, ch. 15. Not taken: the shrink alone. |
| TOR-T23-Q6 | 2026-12-11. **The size-up moment is a pop** (the user: "A"), chat 2: the saucer swells past its new size and settles in about 0.4 s, a ring of light runs out over the ground, the cat's call cheers as now; no word on screen. Pillar 1; Schell #68 Moments, ch. 16. Not taken: a camera shake and an outline of the old size (so criterion 3's camera shake has no place yet but the bump's thud, TOR-T23-Q7: told to the user with chat 1's round). |
| TOR-T23-Q7 | 2026-12-11. **Things react, and the bump, each at two strengths** (the user: "agreed"), chat 2: small things just outside the beam tremble and tip toward it, people turn to the saucer and hop, too-big things lean toward the beam and fall back in place of today's wobble; the bump as a nudge and as a thud with dust and a small camera shake. Waving arms stay TOR-T14's. Pillar 2; Sellers ch. 8, "Providing Feedback". |
| TOR-T23-Q8 | 2026-12-11. **Every win's card waits about a second while the saucer takes the last thing with a flash; on a fail what hangs in the air drops** (the user: "A"), chat 2. The card's wait is a line of TOR-T25's in `src/main.ts`, so it is added after that ticket's merge. Pillar 1; Schell #69 Interest Curve, ch. 16. Not taken: the landmark levels only. |
| TOR-T23-Q9 | 2026-12-11. **The golden hour gets a chat of its own in this ticket, the third, before the phone's frame round** (the user: "A"): its sheet picks the light and the levels; the Size goes from 3 to 4. Pillar 4; Sellers ch. 7, "Habituation and Utility". Not taken: a ticket of its own later. |
| TOR-T23-Q10 | 2026-12-11. **The versions are flown on the iPhone in one round, switched by buttons on the page** (the user: "A"; `?feel`). No lens bites: how we test. Not taken: the PC first, then the phone. |
| TOR-T23-Q11 | 2026-12-11. **The reading of Q2 to Q5 holds** (the user confirmed it through the coordinator): for turning, the beam, the lifts and the rise only version B is built, and it is flown beside today's before it stays. |
| TOR-T23-Q12 | 2026-12-11. **Round 1's picks, flown on the iPhone 13: motion A (calm), the short slide, the soft beam, the new lift, the new rise** (the user: "R1 - A, R2 - new, R3 - soft, R4 - new, R5 - new, R6 - no, all good, R7 - all good"). They are the game now; the other versions, today's and the buttons are gone from the code. Pillars 1 to 3, as Q1 to Q5. Not taken: motion B and C, the strong beam, each part as it was. |
| TOR-T23-Q13 | 2026-12-11. **The camera shake of the brief's criterion 3 goes on a hard bump into a building** (the user: "A"), in the bump's thud (Q7); the size step keeps its pop without one (Q6). Flown in round 2; if the nudge is picked there, where the shake goes is asked again. `docs/design/rules.md` section 10 says so. Pillar 2; Schell #66 Channels and Dimensions, ch. 15: a shake means one thing. Not taken: on the size step, when the landmark goes up. |
| TOR-T23-Q14 | 2026-12-11. **The new rise stands** (the user: "yes, it stands"), though no house was lifted with the old one in round 1: the old one is what every earlier round flew, and things passing through the saucer was the user's own complaint (TOR-T20's round 2). Pillar 2; Schell #64 Juiciness, ch. 15. |
| TOR-T23-Q15 | 2026-12-11. **Round 2's picks, flown on the iPhone 13: the pop at a size step, the soft reactions, the thud** (the user: "R1 - new, R2 - soft, R3 - thud, R4 - right, R5 - no, all good, R6 - nothing"). They are the game now; `nudge`, `strong`, today's wobble and the buttons are gone from the code. The thud keeps the camera's shake on a hard bump (Q13), at its strength (R4). Pillars 1 and 2, as Q6 and Q7. Not taken: each part as it was, the strong reactions, the nudge. |
| TOR-T23-Q16 | 2026-12-11. **A growth can be told from a lift with the sound off** (the user, round 2's R1: "yes"), with the pop (Q15): Done when 3 is met. No lens bites: a test result. |
| TOR-T23-Q17 | 2026-12-11. **The golden hour has no reference of the user's; it should feel casual** (the user: "none, it should be casual feel though"; read back as: warm and friendly, not a deep, moody dusk, with the sheet spanning that range). The references are the project's own lighting research (`docs/research/lighting.md`: a warm sun against cool shade, shadows cool and never black, a time of day as one row of light colours, L4); what must survive: what can be lifted, the too-big yellow and the goal's white marks read at a glance. Pillar 2; Schell #66 Channels and Dimensions, ch. 15, against Sellers ch. 7, "Habituation and Utility". |
| TOR-T23-Q18 | 2026-12-11. **The golden hour's sheet is drawn on level 15, the windmill** (the user: "agreed"); which levels get the light is still picked on the sheet (Q9). Pillar 1; Schell #69 Interest Curve, ch. 16. Not taken: level 11 (calm), level 20 (the last). |
| TOR-T23-Q19 | 2026-12-11. **The golden hour's light is B, and the day goes on across the levels** (the user, on `art/sheets/TOR-T23-golden.png`: "Q1 - B, Q2 - agreed"). Read back and confirmed (the user: "Yes, A, B and C"): levels 11 to 15 in A (warm afternoon, `G1`), 16 to 19 in B (golden hour, `G2`), 20 in C (sunset, `G3`), as drawn; levels 1 to 10 keep today's L1s. Not taken either: B alone on 16 to 20. Pillar 4; Schell #69 Interest Curve, ch. 16. Not taken: the big-goal levels only, today's light everywhere. |
| TOR-T23-Q20 | 2026-12-11. **Round 3 passed on the iPhone 13** (the user: "R1 - sent, R2 - sent, R3 - sent, R4 - sent, R5 - yes, R6 - yes, R7 - right, at once, R8 - none"): the frame bar holds in play on levels 6 and 10 in Safari and Chrome with every pick on (each try after the first with 30 s of windows, 13 tries: 58.4 to 59.8 fps, worst second 52 to 58; the three shorter ones 59.2 to 59.5, worst 56 to 57; the first try holds the page load, as in TOR-T12's round 5, and in Chrome also one second under 50 after it, 45 on level 6 and 47 on level 10, the latter with a 214 ms frame of 1 ms of the game's work [I]; none in a later try), so Done when 2 is met and TOR-T32 keeps its place (TOR-Q51); the yellow, the white marks and what can be lifted read at a glance in the golden hour (16) and the sunset (20); the win's card's wait of about a second is right. No lens bites: a test result. |
| TOR-T23-Q21 | 2026-12-11. **The fail's card opens at once** (the user: "agreed"); only the win's waits (Q8). Pillar 3; Fullerton ch. 11, "Tuning and Balance": a lost level ends soon after the moment that matters. Not taken: the fail's card waiting too (Schell #68 Moments, ch. 16). |
| TOR-T23-Q22 | 2026-12-11. **A win is saved on the frame of the win, and its card opens a second later** (the user: "save at the win"; asked by the coordinator): the unlock, the coins and the race's turn no longer wait for the card, so a tab closed in that second keeps the win. Pillar 3; Fullerton ch. 3, "Rules": a rule that works against the player without their knowing why. Not taken: saving when the card opens. |

## Handoff

Chat 6 (2026-12-11) built the light per level (Q19): `LEVEL_LIGHT` and `levelLookId` in `src/view/light.ts`, the sky fill, the sun, the shadows' slope and the haze set
again at each level's load by `src/view/daylight.ts`, one line in `src/main.ts` (`view.lightByLevel`). Branch `claude/tor-t23-055c3b`; TOR-Q54 says which lines of
`src/main.ts` and `src/ui/` were ours beside TOR-T25. Then, on the coordinator's word, the branch was rebased onto `main` at 62489db (TOR-T25 closed) and the win's
card's wait built (Q8, `src/ui/cardWait.ts`, commit ee73756). The coordinator's full check passed at b484beb (371 of 371, `tsc` clean) and it said to put the phone
round to the user. Chat 6 wrote the round's checklist, `docs/sessions/TOR-T23-r3.md`, and stopped at its quiet zone before the round check.

**Open, in order:**

1. **The round check** of `docs/sessions/TOR-T23-r3.md` (`round-checker`; not run yet): `npx vite build`, then `npx vite preview --host --port 4181 --strictPort`
   for the checker (http) and `npx vite preview --mode https --host --port 4443 --strictPort` for the phone, both from this worktree. Check also that a fresh
   level 1 win leads by **Continue** and **Next level** to level 2 (the Upgrades screen opens by itself only with an upgrade in reach) and that 1 min 50 s and
   2 min 20 s still give two whole 10 s windows each. Fix, then a second run on what changed.
2. **The round to the user**: every row in full in the message, each link in its own box, the file sent to the phone too, and these two questions (run
   `design-lenses` and the grilling format again):
   - **Q1, does the fail's card wait too?** Today a win's card waits about a second; at a fail `Time's up` comes at once and what hangs in the beam drops under
     it. Recommended: at once (Pillar 3; Fullerton ch. 11, "Tuning and Balance", end soon after the peak; against it Schell #68 Moments, ch. 16).
   - **Q2, when is a win saved?** (asked by the coordinator.) The win, the unlock and the coins are saved when the card opens, a second after the win, so a tab
     closed in that second loses the win. Recommended: save at the win, show the card a second later (Pillar 3; Fullerton ch. 3, "Rules": if a rule works against
     the player, will they know why?). Cost: a few lines in `src/main.ts`'s win block, the play check again.
3. **The results**: `fps_read.py` on each events file and `tools/jitter_read.ts` on the frames, against the bar (TOR-Q06) and round 1's numbers in
   `docs/sessions/TOR-T23-r1.md`; the answers logged as decisions; Q2's change if picked.

**After it:** the read of the diff (`git diff $(git merge-base main HEAD)..HEAD`, by the `checker`), the close.

**How it is built:** `grow.ts` gives the drawn beam, hull and height and the ring of light; `bump.ts` the saucer's tip, its way back from the wall and the camera's
shift; `react.ts` a lean, a hop and a turn for each thing, which `placeAt()` lays on every placement. The sim's `bump` event carries `hit`, for the view only. The
light: a page with `lightByLevel` keeps a haze in the scene on every level (pushed past the camera's far plane where a level has none), so the shaders compile with
it once and no level's first frame compiles them again; what a look compiles into the shaders (the baked shade, the ramp, the blobs, the cast shadows) stays the
page's.

**Gotchas:**

- `react.ts` never clears a person's turn: they stay turned to where the saucer was last.
- Look at anything short with `docs/sessions/TOR-T23-look.mjs`, which steps the page's clock (`until`, `burst`, `stage`, `eval`); `window.__game.ground(px, py)`
  gives the world point under a page point. Two runs of one build can start a tick apart: compare shots only of runs that end on the same spot. The page has no
  level switch: a level change inside one page comes only through the win card.
- Headless Chrome refuses the https server's certificate: check the pages over http on 4181. `npx vite build` rewrites `dist/` under a running preview.
- Stopping a background `npx vite` leaves its node process on the port: end it by its process id, after a look at its command line.

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T23-saucer-feel.md and do it.`

## Run log

- **Chat 1** (2026-12-11, Opus high): the ticket's facts checked against the code, the question round (ten answers), the versions' parts: `feel.ts`, `motion.ts`,
  `rise.ts`, `beam.ts`, `puffs.ts` in `src/view/`, the leash in `src/input/drag.ts`. 12 new tests pass and `tsc` is clean; on broken copies each of the four test
  files failed (the swing's damping, one spring step a frame, no cut at the belly, a cut with a jump, `?feel` on every link, no leash). `beam.ts` and
  `puffs.ts` have no test and have not been drawn. The full check was not run (the coordinator's). Size 4 to 5: the wiring and its round are a chat of their
  own. Peak context about 300k [I, the hook read 268k before the last steps]; no helpers.
- **Chat 2** (2026-12-11, Opus high): the parts wired into `src/view/scene.ts`, the five buttons (`src/ui/feelPanel.ts`), every version looked at in headless
  Chrome, round 1's checklist. Found by looking and fixed: the sucked-in rise went behind the hull at 40% of its way (its foot now lags, `FOOT`), the flash
  covered the whole saucer, the dust looked like stones, the strong beam hid the crates. Measured with scripted touches: a turn back takes 72 px of slide with
  the leash, 162 without. 117 view and input tests pass, `tsc` is clean, each new test fails on a broken copy; the play check 59 of 59 (on 709dcc7). The
  round check, two runs (about 196k tokens for the first): 6 found, 6 fixed, then none; the worst was the loose motion standing the saucer on its edge (89 degrees) when
  flown to and fro. Size 5 to 6: the round itself goes to chat 3. Context 261k at the end of the checks.
- **Chat 3** (2026-12-11, Opus high): round 1 sent and flown (the phone, 3 page loads); its picks made the code, `feel.ts`, its test and `feelPanel.ts` removed
  (Q12). The frame bar holds in play after each page's first 10 s (59.5 and 59.3 fps, worst seconds 56 and 55); the first 10 s miss it, as before this ticket. 114 view and
  input tests pass (117 less the three of `feel.test.ts`), `tsc` is clean; a leash of 600 px and a loose spring each fail theirs. The new default against the
  build flown: the motion's numbers are the same over 60,000 random frames (motion B's are not); on shots of runs that end on one spot the closest pair differs by 41 to 52 pixels in
  flight, motion B's never by less than 229; with the big saucer the shots cannot tell, `rise.ts` and `puffs.ts` are unchanged. A turn back takes 68 px
  of slide on a plain link, 160 before. The play check: 59 of 59.
- **Chat 4** (2026-12-11, Opus high): round 2's versions built behind `?feel` (the size-up pop, the reactions at two strengths, the bump as a nudge and a thud) and the
  level's end (Q8) without the card's wait, which is TOR-T25's line. 143 view, input, wall and pilot tests pass, `tsc` is clean, each new test file fails on a broken copy.
  The play check 59 of 59. The round check (179k tokens): 6 found, 6 fixed, the worst the hull's jump between two walls. The round is not flown: TOR-T25's phone round holds 4443.
- **Chat 5** (2026-12-11, Opus high): round 2 served on 4444 beside TOR-T25's servers and flown (2 pages reached the PC; R2's link never did, its rows were flown
  in R1's page). Its picks made the code (Q15): `feel.ts`, its test, `feelPanel.ts`, the nudge, the strong reactions and today's wobble removed. 141 view, input, wall
  and pilot tests pass, `tsc` clean; a shake on every hit and things tipping away each fail theirs. The play check 59 of 59; the test bot wins level 6, nothing logged;
  a growth and a bump looked at headless on links that still name the old switches (they now change nothing). R1's second answer not given: asked again.
  After it, the golden hour (Q16 to Q19): R1's second answer, yes; G1 to G3 behind `?look=` and `art/sheets/TOR-T23-golden.png` on level 15, tuned three times
  by eye (the unlit ground carries the time of day, so its tint did more than the sun); picked B, and the day goes on, A, B and C. Not built: the room left.
  Peak context about 240k [I].
- **Chat 6** (2026-12-11, Opus high): the light per level built (Q19). 4 new tests in `src/view/daylight.test.ts`; on a scratch copy whose `Daylight.set` keeps the
  first level's light two of them fail, and on one with 16 to 19 in G1 the table's test fails. 128 view and input tests pass, `tsc` clean. Headless at 390 x 664:
  levels 10, 11, 15, 16 and 20 drawn on fresh pages; each level against the same level with `?look=` naming its light differs only in a box round the saucer's beam
  (8 to 4,244 of 1,035,840 pixels off by more than 8), level 16 against `?look=L1s` on 963,462. The play check: 59 of 59 (commit 16d5d22).
  After the coordinator's word: rebased onto `main` (22 commits; `src/main.ts`'s imports clashed in 4 of them, where the feel buttons came and went; the result is the
  same tree as a plain merge of the old branch, checked with `git merge-tree`), again onto 62489db (one docs commit, clean). No placeholder id was in use. The card's
  wait (Q8): `src/ui/cardWait.ts` (2 tests; both fail on a copy with no wait) and 7 lines of `src/main.ts`; a `carded` field in the page's state and a play-check row
  that the card is not up at the win, which fails on a scratch build with a wait of 0. This ticket's 136 tests pass, `tsc` clean, the play check 116 of 116 (ee73756).
  Then the phone round written (`docs/sessions/TOR-T23-r3.md`: the frame runs on levels 6 and 10 in Safari and Chrome, levels 16 and 20 flown for the light,
  level 1 won and level 2 lost for the card), the https server started and stopped again; the round check and the round go to chat 7 (the chat-size hook: 263k,
  past the quiet zone). Size 6 to 7.
