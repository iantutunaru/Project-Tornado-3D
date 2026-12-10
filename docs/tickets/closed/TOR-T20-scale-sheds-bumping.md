# TOR-T20 Scale, sheds and bumping

**Model:** Opus, high effort. **Size:** 3 chats; 4 (chat 1: the round and the sheet filled it; the pick, the sizes in the game, then bumping and the read each take a chat); 5 (TOR-T20-Q11: the templates re-spaced); 6 (chat 5: the round's checks and a wall fix filled it); 7 (chat 6: the silo's sheet, TOR-T20-Q14) (the scale and the shed with their sheet; bumping with the bot and
its round; the read of the diff and the close).
**Depends on:** TOR-T16, TOR-T19 (the same sim files). **Settles:** the things' sizes against each other and the
saucer; a proper shed in the outhouse's place; buildings that block the saucer until it can lift them (TOR-Q26),
with the test bot steering round them.
**Touches:** `src/sim/` (with `place.ts`'s templates and `levels.ts`'s patch rows, TOR-Q41), `src/bot/`,
`tools/synty_models.json`, `tools/synty_build.py`, `tools/bundle_check.ts`, `src/view/models.ts`, `src/view/scene.ts`
(TOR-Q41), `src/view/cues.ts`, `src/view/cueMeshes.ts`, `art/sheets/`, `docs/design/rules.md`,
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
| TOR-T20-Q1 | **The sheet compares four scales** (the user: "agreed"): A today (one size a class); B each kind its own size, halfway between today's and its real proportion inside its class, the ladder kept (nothing bigger than the smallest thing of the class above); C the same at full real proportion inside each class; D real proportions everywhere (houses and barns at real size, the beam, saucer, camera and speed at the steps that need it grown, other house or barn models where the ladder needs them, every level laid out anew). The saucer is drawn at each step beside the things. The chat leaned to C. Measured first: any size above today's breaks today's layouts (the largest class sizes under C: levels 2, 4 and 9 cannot place their goals; D: levels 2, 3, 4, 6, 8, 9). Pillar 2; Schell ch. 12, "Objects"; Rogers lvl 11, "Form follows function". |
| TOR-T20-Q2 | **Who fixes the layouts the new sizes break is decided after the sheet's pick** (the user: "layout is fixed after sizes are picked, decided after choice"). **Then: this ticket fixes them** (the user: "A", chat 2): measured at scale C, every goal still places, but levels 5, 6, 9 and 10 fall under placement rule 7 (5: 414 points below step 4 against 504; 9: 446 against 504; 6 and 10: about 1,500 besides the landmark against 1,656); their rows in `levels.ts` are searched (`tools/row_search.ts`: density, goal counts, seeds) to meet rule 7, the patch templates unchanged; the bite batch's bands are judged once, after bumping. Pillar 3; Rogers lvl 11; Schell ch. 12. Not taken: a new ticket (the tests red until then), easing rule 7. |
| TOR-T20-Q3 | **The shed's candidates go on the sheet with props inside; Shelter_01 recommended**, open side to the camera, beside Chicken_Coop_01, Garage_01 and the outhouse (the user: "agreed"). Pillar 2; Rogers lvl 11. |
| TOR-T20-Q4 | **The shed's props are dressing**, lifted with it as the barn's hay; liftable barrels and bales stay in the backlog (the user: "decoration"). Pillar 2; Fullerton ch. 5, "Deconstructing Set". |
| TOR-T20-Q5 | **Buildings block: shed, house, greenhouse, barn, silo**; machines, people and props never (the user: "A"). Pillar 2; Schell ch. 12, "Objects"; Fullerton ch. 3, "Rules". Not taken: machines too; only houses and up. |
| TOR-T20-Q6 | **A building blocks until the saucer can lift it** (its class above the step); the lift tint marks what can be taken, so an untinted building is a wall (the user: "A"). Pillar 2; Sellers ch. 4, "Internal State". Not taken: by roof height against the saucer's (heights hard to judge from the camera); one step before the lift. |
| TOR-T20-Q7 | **The saucer stops at the walls**: each building a box turned as it stands, the saucer's disc against it, sliding along (the user: "B"); the sim learns each building's turn, today the view's alone (`src/view/turn.ts`). Pillar 2; Schell #62 Transparency, ch. 15. Not taken: the footprint circle (stops up to a metre short of a long wall). |
| TOR-T20-Q8 | **The cue before contact is flown in the bumping round: nothing added (no warm tint, the wobble on contact) against a soft dark ring on the ground round each building that blocks now**; the user picks there (the user: "agreed"). Pillar 2; Sellers ch. 8, "Providing Feedback", against Schell #63 Feedback, ch. 15. **Then: nothing added** (the user, round 1: R2 "no difference", R4 "no ring"); the ring and its flag are taken out. |
| TOR-T20-Q9 | **Scale C: each kind at its full real proportion inside its class, the ladder kept** (the user, on the sheet's PNGs `art/sheets/TOR-T20-*.png`: "C"). Shed 2.1 m, house 4.6 m, farmer 1.8 m; the tractor 1.3 m beside the farmer, said at the pick. The radii by kind are `src/sim/tuning.ts` `kindRadius`. Pillar 2; Rogers lvl 11, "Form follows function"; Schell ch. 12, "Objects". Not taken: B (the house barely taller than today's), D (the ladder broken, every level laid out anew), A. |
| TOR-T20-Q10 | **The shed is the Shelter with its props** (the user: "A"), the only candidate whose props show from the game camera. Pillar 2; Rogers lvl 11. Not taken: the chicken coop, the garage (its roof hides its props), the outhouse. |
| TOR-T20-Q11 | **This ticket re-spaces the patch templates for scale C** (the user: "A", chat 2): the templates' fixed spots were spaced for one size a class, so at C things overlap and `place.ts` drops them (sheds on level 6 22 to 10, level 10 18 to 8; fences on level 6 46 to 30, every other fence of a line; every house plot's shed; the farmstead's house hides level 6's barn wall, TOR-T10-Q13). Each template keeps its shape, its spacing worked out from the kinds' radii; the rows of TOR-T20-Q2 are checked again after. Size 4 to 5 chats. Pillar 2; Rogers lvl 11; Schell ch. 12. Not taken: leaving it to TOR-T21 (holes in fence lines until then), TOR-T21 first. |
| TOR-T20-Q12 | **The clocks wait for TOR-T30's one refit** (the user: "A, after all levels"), as TOR-Q31 planned. Until then rounds fly with `&noclock`, and a build played with clocks is too hard for a newcomer: the low bot is under its band on levels 4 to 8 and 10 (the run log, chat 5); mid and high meet theirs. TOR-T21 lays the ten levels out anew, which undoes any fit made now; no newcomer plays before TOR-T30. Pillar 3; Schell #21 Flow, ch. 10. Not taken: fitting now and again after TOR-T21; a ticket of its own. |
| TOR-T20-Q13 | **The bump's stronger reaction goes to TOR-T23** (the user, round 1's R1 and R6: "needs more reaction to bumping against things, both from saucer and the shed"; then "Q13 - B"), which owns the saucer's tilt and the things' reactions; noted there with the cause. Until then a bump shows the weak wobble. Pillar 2; Schell #63 Feedback, ch. 15. Not taken: two strengths (a nudge, a thud) flown in this ticket. |
| TOR-T20-Q14 | **The silos are lowered in this ticket, the height picked on a sheet at game size** (the user, round 1's R3: "silo looks to tall even against the largest saucer"; then "Q14 - A"): the pair is 15.24 m, the biggest saucer flies at 13 m. The same footprint, so walls, layouts and the bot stay. Pillar 1; Rogers lvl 11, "Form follows function". Not taken: the saucer raised to about 18 m at its last size; the backlog. **Then: B, 10.5 m** (the user, on the sheet `art/sheets/TOR-T20-silo.png`: "10.5 is the best choice"; the chat leaned to C, 9 m). Not taken: 12 m, 9 m, Synty's small silo at 7.1 m. |

## Handoff

None: closed on 2026-12-10 (chat 7).

## Run log

### Chat 1 (2026-12-10, under the coordinator)

- Model and effort checked against the header: Opus, high.
- Facts checked against today's code (after TOR-T19): footprints and beams as the ticket says; the build fits each kind
  to its class's radius in `finish()` (`tools/synty_build.py`), scale = class radius over the model's real radius (half
  its diagonal from above). Real against game sizes from `art/synty-converted/farm_kinds.json`: the table in the round
  (house at 0.35 of real, barn and silo 0.82, classes 1 to 3 near real). The saucer: disc radius half the beam (0.5 to
  4.0 m), flying at 3.2, 4.2, 6, 9, 13 m (`src/view/scene.ts`).
- Layout probe (scratch, `place()` with class radii raised): at the largest size each class takes under C (0.42, 1.17,
  2.45, 4.05, 5.03) levels 2, 4 and 9 cannot place their goals and 5, 6, 8, 10 fall under their point budgets; at real
  sizes (0.42, 1.25, 3.25, 6.3, 7.7) levels 2, 3, 4, 6, 8, 9 fail. An upper bound: per-kind sizes shrink some kinds.
- Question round: TOR-T20-Q1 to Q8; Q2 waits on the pick (read back to the user in one line).
- The Shelter (Blender bounds 4.94 x 3.6 m, 3.61 m tall) is closed at the back only; its roof slopes to the back.
- `npx tsc --noEmit` clean with the sheet's TypeScript. No helpers ran. Peak context about 270k (the quiet zone,
  260k, reached at the sheet's last fix); the pick moves to chat 2.

### Chat 2 (2026-12-10, under the coordinator)

- The `shed` panel looked at up close: the Shelter's props show under the front of its roof. The six panels shot to
  `art/sheets/TOR-T20-*.png` (`shot.mjs`, 390 x 844 at 3x) and shown; the user picked C and the Shelter (Q9, Q10).
- C's radii computed from the sheet bundle's realRadius by the sheet's `inClass` rule (t = 1): farmer 0.42, crop
  0.39, bucket 0.26, fence 1.16 (capped at the tractor's 1.163), crate 0.54, scarecrow 0.81, tractor 1.16, cart 1.94,
  shed 1.82, house 4.05, greenhouse 2.22, barn 5.03, silo 4.97.
- Layouts at C (scratch probe, `layout` and `levelLayout` on levels 1 to 10): every goal still places (chat 1's probe
  had given each class its largest size); rule 7 failed on 5 (414 points below step 4 against 504), 9 (446 against
  504), 6 and 10 (1,495 and 1,513 besides the landmark against 1,656). Things per level 6 to 11% fewer. Q2 answered A.
- Rows searched (scratch: one or two patches +1, other seeds): level 5 machine yards 2 to 4 (554 points), level 6
  house plots 9 to 10 and machine yards 4 to 6 (1,734), level 9 machine yards 2 to 3 (560), level 10 greenhouse rows 1
  to 2 and machine yards 4 to 5 (1,766). The level rule test passes.
- Then the wall test (TOR-T10-Q13) failed on level 6 (the house hides the barn's wall by 0.26 m), and per-kind counts
  at A against C showed the templates dropping things: sheds level 5 8 to 3, level 6 22 to 10, level 10 18 to 8; fences
  level 3 19 to 11, level 6 46 to 30. Put to the user as Q11, answered A.
- The farmstead's house moved off the barn by the sizes (7.56 m at C); the wall test passes.
- A house's share of its beam at step 4 (4.05 on 5.5) passed the barn's at step 5, so a house would have risen 0.69 s;
  the rise is capped at TOR-T19-Q10's 0.5 s with the old yardstick (`Pull.share`), so a kind of its class's mean size
  rises as picked. Not put as a question; a thing to watch in the round.
- Checks: 12 tests failed at C before the fixes, 0 after (152 pass, 1 todo); tsc clean. `templates.test.ts`' main
  test fails on today's templates (crops, fences, sheds; it is a todo until chat 3) and its fail case passes.
- Peak about 290k; stopped in the quiet zone.

### Chat 3 (2026-12-10, under the coordinator)

- Model and effort checked: Opus, high. The notes folder was empty.
- Templates (TOR-T20-Q11): `templates.test.ts` failed first on 16 patch ranges (crops, fences, sheds, the house plot,
  the farmstead's shed), then passed with every spot from the radii; its fail case (radii 1.25 times) still finds
  overlaps. A scratch probe (plans against the layout, levels 1 to 10): template items dropped 527 at scale C before,
  347 at the old class sizes, 3 loose things after. Level 8's hamlet then had no room (its third plot a side reached
  past 66 m): 69 m places it. Rule 7 held on 5, 6, 9 and 10 with the patch counts before TOR-T20-Q2, so the raises
  were undone. The fence pitch is 3.02 m; `turn.ts`' `FENCE_STEP` 4.5 still finds rows.
- The shed: the sheet's Shelter entry copied into `tools/synty_models.json`; `npm run kinds` under a minute, 39 models,
  68,543 triangles, `bundle_check` PASS. A look on the dev server (level 7, 390 x 844) showed the wider fields; the
  sheds were not reached in the few seconds looked at.
- Bumping: `walls.test.ts`, 6 of 6 pass; 6 of 6 fail on a copy of HEAD's sim with the box sizes written in. The first
  draft of the house test flew past the corner (a test error; the sim's trace showed the slide).
- The bot against the walls (scratch `stuck.ts`: levels 1 to 10, 20 seeds, three skills, open clock, stuck = in
  contact each of the last 60 ticks and under 1 m moved): with walls and no way round, 61 stuck runs (worst 294 s,
  level 10 high) and level 10 won 20, 7 and 3 of 20 (low, mid, high); with `around.ts`, 600 of 600 won, none stuck.
  20 seeds, not the ticket's 200.
- Checks: sim, bot, view and `bundle_check` tests 137 pass, 1 todo; tsc clean. No helpers ran. Context reached the
  planned size during the bot work.

### Chat 4 (2026-12-10, under the coordinator)

- Model and effort checked: Opus, high. The notes folder was empty.
- The row-of-sheds case: the way round the end shed ended with a last leg into the middle one; a block is now one
  obstacle (`wayRound`'s last leg past the block). The test passes, and fails on HEAD's `around.ts`.
- The stuck probe (`tools/stuck_probe.ts`, chat 3's scratch probe as a tool; `StuckWatch` with its own test, the held
  case stuck and a slide of over a second of contact not). First run at 200 seeds: levels 1 to 9 clean; level 10 high
  seed 175 not won in 300 s, low seeds 45 and 148 stuck 1.07 s. Causes, each from a trace: the high bot's look ahead
  lay inside the silo-barn block's grown walls, so the way round circled the block back to its first corner and the
  saucer flew to and fro past it (fixed: a target inside the grown walls is moved to their edge, a walk that never
  sees the target is no way); the low bot against the silo it was leaving took the silo as first in the way, and
  sliding along the barn every leg counted as entering it (fixed: legs judged from just outside the walls touched).
  Also: the furthest point of the way in sight is taken. Tried and undone: a corner counted as reached within half a
  think's flight (corners cut into walls: about 20 mid runs stuck on level 10).
- After: levels 1 to 10, 200 seeds, three skills, every run won, none stuck (68 s, four processes); with no way round
  on a scratch copy, level 10 at 20 seeds had 43 runs stuck and 31 not won (exit 1). Two exact tests from the traces;
  each fails on HEAD's `around.ts`.
- The bite batch at 200 seeds (129 s, four processes): the handoff's item 1.
- `bundle_check` checks each building's walls against `kindBox`: the bundle passes; three fail cases in its test.
- TOR-T20-Q8's cues: the wobble on `bump`, `&wall=ring`. Two tests, which fail on a copy with the rule inverted and
  the band doubled. The dev page at level 10 ran with no console errors; the ring was not told apart on screen.
- Checks: sim, bot, view, `bundle_check` and stuck probe tests 145 pass; tsc clean. No helpers ran. Stopped at the
  quiet zone (260k) before the round.

### Chat 5 (2026-12-10, under the coordinator)

- Model and effort checked: Opus, high. The notes folder was empty.
- **The bite batch, the part of each change** (200 seeds, the expected upgrades, three scratch exports run one after
  another, four processes each): the low bot's wins on levels 4 to 10.

  | Level (low bot's band) | Before this ticket (`fb71424`) | Sizes and templates, no walls (`86af6ce`) | Walls too (`6288226`) |
  |---|---|---|---|
  | 4 (70 to 90%) | 62% | 35% | 35% |
  | 5 (70 to 90%) | 54% | 8% | 9% |
  | 6 (35 to 55%) | 19% | 3% | 2% |
  | 7 (at least 90%) | 98% | 61% | 64.5% |
  | 8 (70 to 90%) | 52.5% | 9% | 10.5% |
  | 9 (70 to 90%) | 62% | 72% | 70.5% |
  | 10 (35 to 55%) | 5.5% | 9% | 5% |

  The low bot was under its band on six levels before this ticket (TOR-T19's pull); the sizes and the re-spaced
  templates cost the rest, the walls at most 4 points. Mid and high meet every band in all three. Levels 1 to 3: 100%.
- `--fit` at `6288226`, the screen clock each role asks for (today's in brackets): level 3 25 s (20), 4 28 (22), 5 47
  (34), 6 41 (35), 7 41 (30), 8 47 (28), 9 44 (39), 10 39 (33); 1 and 2 unchanged. Levels 6 to 9 would pass the 25 to
  40 s length rule (rules.md section 5): a thing for TOR-T30, after TOR-T21's layouts.
- The round readied: `docs/sessions/TOR-T20-r1.md` (its Automatic part has the checks); two round checks.
- **A wall bug found by round check 2 and fixed** (`8e78694`): a gap between two buildings narrower than the disc let the
  saucer creep through (15 of the 32 such gaps on levels 4 to 10): what three passes left over became the next tick's
  allowance. Now twelve passes, and a move with no clear place is not made. The test fails on the sim before; all 32
  gaps hold (the checker's `pairs.ts`); the stuck probe at 200 seeds: 6,000 runs won, none stuck, the same medians.
- Helpers: round check 1 175k tokens (6 found, 6 fixed), round check 2 92k (3 found, 3 fixed).
- The round not handed out: the quiet zone (260k) was reached as the last check finished, so it and the clocks' question
  went into the hand-over. The play check on the fixed build: all 44. The servers are stopped.

### Chat 6 (2026-12-10, under the coordinator)

- Model and effort checked: Opus, high. The notes folder was empty.
- `npx vite build` again (no change under `src/` or `tools/` since `8e78694`); `tor-preview` (4180) and `tor-preview-https`
  (4443) serve the same `index.html` as `dist` at 192.168.10.18. `ready_check.mjs` passes on the round's six pages;
  it fails on a page without `?test` and on a closed port.
- The round handed out with TOR-T20-Q12, the checklist to the phone too. Q12 answered: A.
- Round 1 flown (`docs/sessions/TOR-T20-r1.md`, Results). Q8: no ring; the ring, its flag, geometry and two tests taken
  out (`tsc` clean, the view's tests 51 of 51). `rules.md` section 3 rewritten as built.
- Why the bump reads as nothing: 602 of 640 bumps fall inside the beam's own wobble and are skipped (`scene.ts` `onEvents`;
  the script's first run, with the sim's record off, counted 0 and 0, so it was not reading events; fixed).
- TOR-T20-Q13 and Q14 answered. The silo's sheet (`art/sheets/TOR-T20-silo.png`): `dist` copied five times with the silo
  lowered in each bundle (tops read back: 12.0, 10.5, 9.0 m) or Blender's build of the small silo, three places each in
  headless Chrome at 390 x 844, 3x. Sent to the user, who picked 10.5 m; its build left to chat 7, the quiet zone (263k) reached.
- No helpers ran. The servers are stopped. Commits `5d234b3`, `a5fb1bb`, `14a3122`, `f7230d6` and the hand-over's.

### Chat 7 (2026-12-10, under the coordinator)

- Model and effort checked: Opus, high. The notes folder was empty.
- **The silo at 10.5 m** (`c4d2180`): the pick's "lower" in `tools/synty_models.json` (the height in the game, and where the
  cut starts), done by the build after the fit to the footprint, so the build and `bundle_check` read one number (the
  hand-over had it before the fit, in real metres). Pass: 10.50 m, the same footprint, no other model changed. Fail: a cut
  from 5 m, through 78 vertices, stops the build; `bundle_check` fails on the bundle before (15.24 m). Level 10 looked at
  from the sheet's three places: as option B. Play check 44 of 44.
- **The read of the diff** (`checker`, 251k tokens, `git diff fb71424..c4d2180` without the round's logs): 12 findings, all
  true; 11 fixed here (`3535f7d`), 1 passed on, none dropped.
  1. The stuck probe passed with nothing to run (`--levels 11`, `--seeds 0` or `abc`, run and seen): now it fails.
  2. The bot went round buildings it had never seen: now only those it has seen. Tested on `aroundWalls`; that the bot
     hands it what it has seen has no test of its own (not shown to fail).
  3. and 4. `rules.md`: the rise's numbers were TOR-T19's, and the too-big yellow does show just before the stop.
  5. No `bump` for a second building met while still touching a first: one a building now, for TOR-T23.
  6. The world's edge could push the saucer into a wall (no layout does today; a hand-placed house was flown straight
     through): the edge is one more wall. 5 and 6 have a test each; both fail on the sim before.
  7., 9. to 12. `tools/README.md`, stale comments, a dead field.
  8. `docs/research/layout.md` describes the sizes before scale C: outside this ticket, noted in TOR-T21.
- After the fixes: the ticket's tests 148 of 148, `tsc` clean, the play check 44 of 44; the stuck probe at 200 seeds, levels
  1 to 10: 6,000 runs won, none stuck (medians low/mid/high: L4 23.3/16.0/13.4, L6 41.3/29.9/28.9, L10 39.3/26.3/23.4 s).
  The bite batch was not rerun: the clocks are refitted in TOR-T30 (TOR-T20-Q12).
- Round 2 written and checked (`round-checker`, 135k tokens: 3 found, 3 fixed, then a second check of the two rows).
- Round 2 (`docs/sessions/TOR-T20-r2.md`, Results): R1 "fine", R2 "fine", R3 "none". With R2 the user asked for every
  lifting animation to be refined, since things pass through the saucer at the top; written into TOR-T23 as its part 6, with
  the cause, for its question round (this chat was past its quiet zone).
- **Done when:** 1 to 5 met. The level clocks stay out of fit until TOR-T30 (TOR-T20-Q12).
- **Close:** TOR-T21 and TOR-T23 ready; `metrics.md` by `usage.py table --write`; the Durations line. `tor-preview` stopped.
  Work minutes (model and tools) and peak context, chats 1 to 7: 14 (271k), 16 (280k), 18 (284k), 20 (281k), 24 (268k), 9
  (272k), 13 so far (297k). The eighth TOR-T20 row in `metrics.md`, 4b8b6f45, is the coordinator's own chat. Helpers in
  chat 7: `checker` 251k tokens, `round-checker` 141k for both checks.
