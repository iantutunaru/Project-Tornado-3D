# TOR-T10 Table rebuild: the new Farm order, patches, goals in sight, the edge arrow, the new bands

**Model:** Opus, high effort. **Size:** 7 chats, raised in chat 1 from 2 (TOR-T06-Q14), in chat 2 from 4, in chat 4
from 5 (TOR-T10-Q10, Q11: the landmark under the goal bar, the court's second pick) and in chat 6 from 6 (TOR-T10-Q21,
Q22, the fresh read's sight and arrow fixes), since
the length question (TOR-T10-Q7) and a stuck high bot filled chat 2: (1) question round, sight, patches, rows; (2)
the arrow, the bot's seat, test upgrades, the bands, TOR-T10-Q7; (3) the rows' fit and the refit; (4) the ground
tints and their sheet, the round check, the goal bar's strip out of view and the refit; (5) the court's pick, the phone
round; (6) the round check, the phone round, its question round, the fresh read and its fixes; (7) sight eased with the
camera and the arrow at the screen's angle (TOR-T10-Q21, Q22), their round, their read, the close.
**Depends on:** TOR-T06 (closed: TOR-T06-Q1 to Q13), TOR-T08 (closed: the patch design, TOR-T08-Q1 to Q6), TOR-T09 (closed: the speed keeps two thirds of the view's radius a second at every step, 6 to 25.3 m/s, TOR-T09-Q10). At that speed, before any refit, the bite batch at 30 seeds missed 11 checks and the skilled bots won less than the weaker ones on levels 6 and 7 (high 77% on 7; mid 73% with upgrades on 6): a sign the bot overshoots at 25 m/s between thinks, to probe before fitting clocks; and the bot plans its flights by the speed before the speed upgrade (`Sim.speedAt`) while the sim moves with it (`speedNow`), so with upgrades it flies up to 30% further than it plans (older than TOR-T09; its fresh read). Both change the bot: the `bot-ai` skill's measure before and after (TOR-T09 run log).
**Settles:** the Farm's 10 levels as rules.md section 5 now describes them, fitted and checked by the bite batch
against the new bands; the arrow's look; the table TOR-T05's race batch and player 2 (TOR-T11) use.
**Touches:** `src/sim/levels.ts`, `src/sim/place.ts`, `src/sim/kinds.ts` (if a patch needs it), `src/sim/sim.ts`
(the arrow's target), `src/bot/bot.ts` (the arrow in the bot's seat), `src/view/`, `src/ui/hud.ts` (the arrow),
`src/meta/` (expected upgrades in test builds), `tools/bite_batch.ts` and `tools/row_search.ts` (bands by role),
their tests, `docs/design/rules.md` (numbers only, under new ids), `docs/sessions/`, `tools/play_check.json`, the
pick sheet's files, this file, its row in `docs/tickets/README.md`.
**Skills:** `balance-check` (the bands and the refit), `bot-ai` (the arrow in the bot's seat), `sim-patterns`,
`image-pipeline` or a plain mock-up for the arrow's sheet (the code profile, visual picks), `guided-session` (the
phone round), `mattpocock-skills:grilling` for the question round.

## Goal

Build what TOR-T06 decided (`docs/tickets/closed/TOR-T06-level-research.md`, Decisions; rules.md sections 2 and 5):

1. **The order** (TOR-T06-Q1, Q12): the 10 rows of rules.md section 5's "The Farm's level list", every level from
   step 1.
2. **Patches** (TOR-T06-Q5, Q10): the placement script builds each level from TOR-T08's patch design, small patches
   near the start, bigger ones further out, still one row a level: `docs/research/layout.md`, "The patch design"
   (the library, the eight placement rules, the ten levels as patches; TOR-T08-Q1 to Q3, Q6), with a flat ground
   tint per patch type whose colours go on a row of the arrow's pick sheet (TOR-T08-Q4).
3. **Seeing the goal** (TOR-T06-Q4, Q6, Q9): goal things in the first screen on levels 1 to 3 and on each level
   with a new kind; a landmark in sight from the start with a trail of ever bigger things toward it; an edge arrow
   to the nearest goal thing while none is in view, in the bot's seat too; its look picked from a sheet of 2 to 4
   options at phone size.
4. **Test builds give the expected upgrades** until the shop exists (TOR-T06-Q8), behind a test setting.
5. **The bands by role** (TOR-T06-Q13) in the bite batch, with pass and fail cases; the clocks fitted at TOR-T09's
   speed, with the expected upgrades, 200 seeds, and confirmed on fresh seeds (`balance-check`, "Running batches").
6. **The high bot** loses to the middle bot on today's level 10 with no upgrades (16 against 28%,
   `docs/research/level-design.md`); check whether it still does on the new rows (a bot finding, `balance-check`
   step 4).

## Facts checked when this ticket was written (2026-12-07)

- Today's rows, the fit rule and their numbers: `docs/research/level-design.md`, "Our 10 Farm levels: the numbers".
- The bite batch checks TOR-T04's bands today (`tools/bite_batch.ts` header); `--fit` prints each skill's times;
  `--upgrade 0,0,0` gives the no-upgrade times.
- Nothing in `src/view` or `src/ui` draws a direction today.
- The patch design: `docs/research/layout.md`, "The patch design" (TOR-T08, 2026-12-07). Its first-screen
  figures (25.5 m up the screen at step 1 in Safari, 32 m full screen, 9 m sideways) are computed from
  `src/view/scene.ts`, not measured: measure them with the page's `toPage` hook before a test leans on them. The
  bot's seat is the 9 m circle only (`bot.ts` line 95), so it reaches an up-screen landmark by the arrow.

## Done when

- The 10 rows build as rules.md section 5 lists them; `npm test` passes; a test fails on a row whose level 1 places
  no goal thing in the first screen, and one fails on a landmark out of sight from the start (each shown to fail on
  a scratch copy, SU-T20).
- `npm run bite` meets every band by role (the batch's verdict lines), confirmed on fresh seeds (a peak at a band's edge
  on 600 seeds pooled, TOR-T10-Q20).
- The user picked the ground tints from their sheet (the arrow's look moved to the art pass, TOR-T10-Q6).
- The user played the 10 levels on the iPhone 13 (a `guided-session` checklist, checked by its skill); what they
  report is offered as fix now or backlog (SU-Q378).
- The fresh read of the diff (SU-T19) is done and its findings settled.

## User steps

The question round; the arrow's pick sheet; the phone round on the 10 levels.

## Decisions

| Id | Decision |
|---|---|
| TOR-T10-Q1 | Until the shop exists, every build gives the upgrades the price plan expects at each level; `?ups=none` plays with none. One switch in `src/meta/`, turned off by the shop's ticket. Why: every build is a test build until then, and a round's or player 2's plain link meets the levels as fitted (TOR-T06-Q8). Not taken: off unless `?ups=expected`. Round 1, 2026-12-08. |
| TOR-T10-Q2 | The test bot sees the screen's real shape, the ground the camera shows on an iPhone 13 in Safari, portrait (measured on the page), not the 9 m circle; the arrow and the tests' "in view" use the same shape. Why: a player sees about 25 m up the screen against 9 m sideways (computed, `docs/research/layout.md`), so with the circle a landmark level is fitted for a bot that searches while the player does not. Not taken: keep the circle. Round 1. |
| TOR-T10-Q3 | The edge arrow appears after 1.5 s with no goal thing in view and goes the moment one comes into view; the bot keeps the same rule. Why: a hint when stuck (Fullerton ch. 11), without blinking as things drift off the edge. Not taken: at once. Round 1. |
| TOR-T10-Q4 | The arrow points to the nearest goal thing the saucer can lift now; when none can be lifted yet, to the nearest of any size. Why: on level 8 at step 3 a nearer house would only wobble while a cart waits. Not taken: the nearest of any size. Round 1. |
| TOR-T10-Q5 | Where each clock lands in its band: teach, the low bot's 99th percentile time times 1.2, rounded up to 5 s; build-up, the low bot wins 80%; relief, the low bot wins 95%; peak, the middle bot wins 72%, then the low and high bots are checked; clocks from level 6 within 45 to 60 s, and where a band and that limit clash the row search moves the counts, not the band. Not taken: other points in the bands. Round 1. |
| TOR-T10-Q6 | The ground tints' colours come from the user's three new references (`art/references/`, ref-6 to ref-8: bright lawn, cobbles, gravel, paving, brick-red drive), on a small sheet. The arrow is a plain placeholder now; its look is made and picked with the rest of the art later (backlog), so this ticket's Done when no longer holds the arrow's pick. Read back to the user in the chat. Not taken: an arrow sheet now. Round 1. |
| TOR-T10-Q7 | Levels get longer by slower growth and a little more to eat, and the length rule follows: each size step needs 1.5 times the lifts (meter points 12, 48, 192, 576, from 8, 32, 128, 384), the worlds hold about 1.3 times the things, and from level 6 the screen clocks lie within 25 to 40 s, replacing TOR-T04-Q9's 45 to 60 s (rules.md sections 3 and 5). Why: at TOR-T09's speed the middle bot cleared levels 6 to 10 in 14 to 18 s, a size step every 4 s; run through the design lenses (Sellers ch. 4, "A Time-Scale View"; Schell #69 Interest Curve; Fullerton ch. 11, "Fun Killers"; Schell #27 Time), a step of about 6 s lets each one register while levels stay short (pillars 1 and 3). Measured (seeds 1 to 30, chat 2): level 6 at 1.5 times the lifts with 355 things, middle bot median 25.1 s, low bot 38.8 s. Not taken: 2 to 2.5 times the lifts and twice the things at 45 to 60 s (each step about 10 s, risk of grind, twice the objects); bigger sparser worlds and goal counts (measured weak, time spent flying over grass); the levels as they play now (a step every 4 s). The phone round watches whether each step feels like an event. Round 2, 2026-12-08. |
| TOR-T10-Q8 | The peaks' clocks are set so the low bot wins 40%, and the peak's bands become: low 35 to 55%, middle at least 95%, high at least 95% (rules.md section 5; replaces TOR-T10-Q5's peak point, the middle bot at 72%, and TOR-T06-Q13's middle band of 60 to 85%). Why: the two bots' times barely overlap (level 6, seeds 1 to 100: the low bot's p10 27.4 s against the middle bot's p90 28.0 s; level 10: every low run slower than every middle run), so no clock meets both old bands; at the middle bot's 72% a first-time player, a hiring reviewer among them, would win 2 to 3%. The peaks bite a first-timer and a retry gets over them; for a practised player they play like a build-up level. Not taken: the middle bot at 72% (low wins 2 to 3%); the low bot at 20% (a new band); waiting for player 2's times (holds the refit). The phone round watches whether a peak still feels like one. Round 3, 2026-12-08. |
| TOR-T10-Q9 | The ground tints are palette D of the sheet (`art/sheets/TOR-T10-ground-tints.png`, `GROUND` in `src/view/look.ts`): ref-7's deep green lawn, soil fields, sandy lanes and gravel yards, with a pale stone court under the farmstead. Why: on the deep lawn everything on the grass stands out most (yellow 3.75:1, white goals 5.5:1) and the yards part from the grass (2.1:1); the stone court gives the red class's things 2.03:1 where ref-7's brick gave 1.09:1. Not taken: A, bright lawn (yellow on grass 2.1:1, yards on grass 1.2:1); B, ref-7 with the brick court; C, cottage yard (yards on grass 1.14:1, the court 1.08:1 against red). Pick round, chat 4, 2026-12-08. |
| TOR-T10-Q10 | The goal bar's strip at the top of the screen counts as out of view: the sight module (the bot's seat, the arrow, the tests' "in sight") stops at the bar's lower edge, 20.9 m up at step 1 where the screen reaches 26.5 m (measured on the page at 390 by 616); the farmstead moves down so the landmark shows below the bar; the bite batch reruns on all ten levels and a row that misses its band is refitted. Why: the round check found level 6's barn (25 m up) and level 10's silo (23.5 m) starting behind the goal chip, counted in view, so no arrow showed (`docs/sessions/TOR-T10-r1.md`). Not taken: moving the camera (the same refit, a bigger change to the look); the round as it was. The phone round moves to chat 5 and the ticket's size to 6 chats. Round 4, chat 4, 2026-12-08. |
| TOR-T10-Q11 | A small sheet now for the farmstead's court: D's stone beside two darker courts, shot on levels 6 and 10 with the goal on the court; the user picks again. Why: the goal's lit faces render light grey, 1.2:1 against D's stone court (the round check), where the pick's figure, 2.32:1, was worked out against pure white. Not taken: keep D's court until the art pass. Round 4. |
| TOR-T10-Q12 | The round sender reads each reply (`src/platform/round.ts`), so Chrome no longer counts the sends against its 64 KB keepalive budget. Why: in desktop Chrome every events send failed from 77 s (25 sends); with the reply read, none did. Pulled into this ticket by the user (SU-Q378). Not taken: the backlog. Round 4. |
| TOR-T10-Q13 | The farmstead's court is shorter: house and barn about 11.5 m apart (barn at v 15 of a 21 m deep court), the sheds moved toward the house clear of the silo, the yard's loose things between them; it replaces TOR-T08-Q2's 14 to 18 m for the farmstead. Why: with sight stopping at the goal bar (TOR-T10-Q10, 20.9 m up at step 1) a barn 19.5 m into the court stands under the bar; at 11.5 m it shows whole below it, at the court's far end with the trail climbing to it. Pillar 2; Fullerton ch. 5, "Information Structure"; Schell #62 Transparency, ch. 15; Rogers lvl 9 (leading the player). TOR-T08-Q2's 14 to 18 m came from a real farm shrunk 3.5 times, scale and not play. Not taken: (b) 14 m apart, the barn's far half under the bar; (c) the barn on the near side, nothing leads to it and it stands in the start path from step 1. The figures are computed until measured on the page. Round 5, chat 5, 2026-12-08. Built, measured: the grey box barn is 7.5 m tall, so its roof reaches past the bar wherever it stands (whole only with its centre 6.85 m up or less); put back to the user, who kept (a) with the house 7 m off the middle, away from the silo, so it hides none of the barn's front wall: the barn's centre 17.5 m up, its wall from 126 px to the bar. |
| TOR-T10-Q14 | The farmstead's court is F, dark slate (`#3e403b`), on the sheet `art/sheets/TOR-T10-court.png`. Why: on rendered pixels the goal's lit wall stands 4.97 and 6.25:1 on it (levels 6 and 10), the red class 2.18, the crates 3.4; the shaded sides of the house and the purple barn sink to 1.2 to 1.3:1 while their lit faces show. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Fullerton ch. 5, "Information Structure". Not taken: D, the pale stone (goal 1.10 and 1.38:1); E, grey-green cobbles after ref-8 (goal 3.0 to 3.8, red 1.33). The art pass replaces the tint. Pick round, chat 5. |
| TOR-T10-Q15 | With a silo, the barn and the silo stand either side of the court's middle, 11 m apart, and the farmstead is placed only where the goal's whole footprint lies across the screen; the other big things keep the centre check. Why: round check 2 found level 10's silo cut by the screen's left edge (56% of its width on screen, centre 10.3 m left at 17.6 m up) while the non-goal barn stood whole in the middle. Pillar 2; Fullerton ch. 5, "Information Structure" (hidden by accident); Rogers lvl 6 (the camera points at the goal); Schell #62 Transparency, ch. 15. Not taken: keep it and say in the round's text where the silo stands. Round 6, chat 5. |
| TOR-T10-Q16 | The edge arrow's placeholder is narrower, 30 px long on a 20 px base (was 32), so its tip reads. Why: round check 2 found the near-equilateral triangle's side corner reading as the tip. Pillar 2; Rogers lvl 8 (icons: the picture matches the action); Schell #66 Channels and Dimensions, ch. 15. Still a placeholder (TOR-T10-Q6). Not taken: leave it to the art pass. Round 6, chat 5. |
| TOR-T10-Q17 | The clocks stay as fitted; the user's point after the phone round, that less experienced players might need 5 to 10 s more per level, goes to player 2 (TOR-T11) as a prediction, and the clocks are refitted only if a first-time player's tries and times show it. Why: the user, experienced, won all ten first try with 4.5 to 12.6 s left, between the two bots and at the low bot's median on levels 1 to 3 and 7 (`docs/sessions/TOR-T10-r1.md`, Results), which backs the point; but 5 s more lifts the low bot to about 95 to 100% everywhere and ends the peaks, and 10 s breaks level 9's length (TOR-T10-Q7), before anyone has measured a first-timer. Pillar 3; Schell #21 Flow, ch. 10 (for more time: match the target player); Rogers lvl 11 (against: easy wins give no pleasure). Not taken: (b) 5 s on every clock now (about 1 chat, new bands); (c) easier build-up and teach points only (about half a chat). Round 7, chat 6, 2026-12-08. |
| TOR-T10-Q18 | TOR-T10-Q8 stands: the peaks bite a first-timer and a practised player clears them like a build-up level, as the user found (R4 no, R5 not by a lot). TOR-T11 watches whether a first-timer feels levels 6 and 10 as hard; a peak for practised players by more than the clock goes to the backlog. Pillar 3; Schell #69 Interest Curve, ch. 16; Sellers ch. 4, "Arousal and Performance" (the expert effect). Not taken: tighter peak clocks now (the low bot at 25%), harder for the target player. Round 7. |
| TOR-T10-Q19 | The round log's win line logs the time used from the clock the level started with, the time upgrade included (`Sim.secondsUsed`, `clockSeconds`), and the clock itself (`screenClock`; the test hook's `clock` stays the row's clock). Why: it took the row's clock less the time left, 2 to 4 s short from level 5 on since every build gives the expected upgrades (TOR-T10-Q1), and player 2's times are read from it. A purely technical question, no lens. Not taken: the backlog, corrected by hand. Round 7. |
| TOR-T10-Q20 | A peak whose clock sits at a band's edge is confirmed on 600 fresh seeds pooled, not one set of 200; level 10 keeps 29 s (its low bot 41.5% over seeds 1 to 600, TOR-T10-Q8's point; one set at 34.5% under the band's 35%). Why: a 200-seed set swings about 7 points by chance; three pooled measure the point three times more tightly. A purely technical question, no lens. Not taken: 30 s (51 to 58.5%, a set over 55); leaving it to the next refit. Round 8, chat 6, 2026-12-08. |
| TOR-T10-Q21 | Sight (the bot's seat, the page's arrow, the tests' "in view") eases to a new size step's view radius at the camera's rate, on sim ticks, instead of jumping on the step-up tick; the fit is measured before and after, and the rows refitted and confirmed only if a clock moves. Why: the fresh read found the seat 9 to 13 m across at once at the first step-up while `scene.ts` eases over about a second (63% at 0.4 s), against TOR-T10-Q2's "the ground the camera shows"; player 2's predictions (TOR-T11) are read against the low bot. Pillar 3; Schell #62 Transparency, ch. 15. Not taken: the backlog, with the next refit. Round 8; a 7th chat. |
| TOR-T10-Q22 | The page's arrow points at the target's screen position, projected through the camera, not at the ground's angle (up to about 5 degrees off under the 58 degree tilt), with a test. Why: the fresh read; the tip is what TOR-T10-Q16 sharpened. Pillar 2; Rogers lvl 8 (icons: the picture matches the action); Schell #62 Transparency, ch. 15. Not taken: the art pass. Round 8; with Q21. |

## Handoff

Chat 6 ran the round's second check (5 found, wording only), the phone round (every row passed; the peaks no harder for
an experienced player; all ten won first try), question round 7 (TOR-T10-Q17 to Q19: clocks stay, the user's 5 to 10 s
point is a TOR-T11 prediction; the win line's time used fixed), the fresh read of the whole diff (11 found, 10 true, 7
fixed) and question round 8 (Q20 to Q22). Left, in order:

1. **TOR-T10-Q21, sight eased with the camera.** The camera eases in `src/view/scene.ts` (`frame`: `zoom += (want -
   zoom) * min(1, dt * 2.5)`, per frame). Put one eased view radius in the sim, stepped per tick at the same rate
   (dt = 1/60, so it stays deterministic), read by the bot's seat (`bot.ts`, `seat()`), the arrow (`arrow.ts`,
   `update`) and, best, by `scene.ts` too, so camera and sight share one number; `Sight` objects are rebuilt per radius
   today (cache them by step or make the radius a parameter). A test: just after a step-up the seat is narrower than the
   new step's, and reaches it within about 1 s; shown to fail on a scratch copy with the jump. Measure first: `npm run
   bite -- --fit --seeds 200` in the four parts (1-3, 4-6, 7-8, 9-10) before and after; chat 5's clocks are rows 15, 30,
   20, 22, 32, 33, 28, 25, 35, 29 s. If a clock moves: refit, confirm on seeds 201 to 400 (a peak at its edge on 600
   pooled, TOR-T10-Q20), `tools/price_table.ts --batch`, `PACE_LEFT`, `tools/play_check.json`'s clocks, `levels.ts`'s
   header.
2. **TOR-T10-Q22, the arrow at the screen's angle.** `main.ts` calls `hud.pointArrow` with the ground direction;
   project the saucer and the target through the camera (`view.toPage(x, 0, z)`) and point along the screen
   difference; a target behind the camera's near plane needs a fallback (the ground direction with z scaled by the
   tilt). A test that fails on the old angle (a play-check row via the test hook, or a unit test on a pure function).
3. **Their round** (both change what the user sees): rebuild, `ready_check.mjs`, `play_check.mjs` (24 checks today), a
   short `guided-session` checklist `docs/sessions/TOR-T10-r2.md` (the arrow's tip toward the goal, the arrow not
   flashing right after a size step), its `round-checker`, then the phone round.
4. **The fresh read of chat 7's diff** (SU-T19: a `checker` on `git diff <chat 7's first commit's parent>..HEAD`), its
   findings settled, then **the close**: the row in `docs/tickets/README.md` done, the ticket to `docs/tickets/closed/`,
   `usage.py table --write`, TOR-T05 and TOR-T11 marked ready.

Watch: level 10's low bot sits at its band's lower edge (Q20). The phone round showed one second at 49 fps only as the
page came back from the background.

Gotchas: the preview server's receiver writes real round files into `docs/sessions/`: probes that send round files use
their own receiver (`round_receiver.mjs <dir> --port 4198 --serve <a copy of dist>`), or leave `?round` off. A fail case
for a page change: build HEAD's `index.html` and `src` in a scratch folder with the vite API (`configFile: false`,
`three` aliased to the project's `node_modules`) and serve it on 4198, as chat 6 did. The test hook's `clock` is the
row's clock; the win line's `screenClock` has the time upgrade.

**Model:** Opus, high effort. Start line: `Read docs/tickets/TOR-T10-table-rebuild.md and do it.`

## Run log

### Chat 1, 2026-12-08 (Opus, high)

- **Start:** model and effort matched the header; the ticket's facts held (the bot's seat at `bot.ts` line 95, no
  direction drawn in `src/view` or `src/ui`, `planHeading` on `speedAt`). Another chat had written in the project in
  the 30 minutes before; git was clean at bda2792.
- **Question round 1:** TOR-T10-Q1 to Q5 as recommended; Q6 the user's own (ground references, the arrow a
  placeholder), read back in the chat. The three references saved to `art/references/screens/` (out of git) and
  listed.
- **The screen's shape, measured:** the page caps its column at 9:16, and the iPhone reported Safari viewports of 390
  by 616, 645 and 699 (TOR-T09's round files), so the seat is 9:16, not the assumed 390 by 664. On the page (dev
  build, 390 by 616, column 346.5 by 616, step 1, the new `ground()` hook): 26.62 m up, 14.61 m down, 9 m to the
  side at the saucer, 12.7 m at the top edge, 6.97 m at the bottom. `sight.test.ts` passes on these and fails on
  390/616 (23.66 m up) and on pitch 55 (scratch copies).
- **Patches and rows:** `place.ts` rewritten from TOR-T08's design; `levels.ts` holds the ten rows by role. Fixed
  on the way: level 6 under rule 7's budget (976 points, raised to about 1,200 with a fifth house plot and a third
  machine yard); level 8's hamlet ran off the edge (plots now stack per side, never down the screen); level 10's
  silo was out of sight (the farmstead's check now covers every class 5 thing). The first-screen and landmark
  tests failed on scratch copies: no farmer near level 1's start (with the lanes' crumbs moved out too, since a lane
  carries a farmer 8 m out), and the farmstead moved 30 to 34 m up. `npm test` 60/60, `tsc` clean.
- **Not done here** (the chat reached the quiet zone at 262k): the hand-over's items 1 to 7.

### Chat 2, 2026-12-08 (Opus, high)

- **Start:** model and effort matched the header; 3 other chats had written in the project in the 30 minutes before;
  git clean at 1e6f121.
- **The arrow** (`src/sim/arrow.ts`, TOR-T10-Q3, Q4): a reader with no sim state, owned by the page (its aspect) and
  the bot (the seat's); a yellow triangle at the screen's edge (`src/ui/hud.ts`). Five tests; each failed on a broken
  copy (no delay, nearest of any size, kinds no longer needed, in-view ignored). On the dev page, level 2, flown away
  from the crates, it showed and pointed back (`arrow` in the test hook's state).
- **The bot's seat** (TOR-T10-Q2): perception, explored patches and the frontier by the screen's shape (`Sight`);
  lost with the arrow showing, it steers along it; plans by `speedNow`. Measured on seeds 1 to 30, open clock,
  expected upgrades (`--fit --seeds 30`): with the seat alone the high bot trailed the middle bot on 5, 6, 10 (6:
  21.4 against 17.4 s median); a frontier count now covers 3.2 times the circle's ground, so its weight went from
  0.035 to 0.011, and its horizon from 3 to 2 s; then its median beat the middle bot's on 4 to 10. Two tests (the
  seat, steering by the arrow), each failed on a broken copy.
- **Test upgrades** (TOR-T10-Q1): `TEST_UPGRADES` and `buildUpgrades` in `src/meta/economy.ts`, `?ups=none`;
  level_start logs `ups`. Its test fails with the switch off.
- **The bands by role** (`tools/bands.ts`, TOR-T06-Q13, TOR-T10-Q5): one table and the fit points, read by the bite
  batch and the row search; the length rule judged from level 6. Tests with pass and fail cases; three broken copies
  failed them.
- **Question round 2:** at TOR-T09's speed the middle bot cleared levels 6 to 10 in 14 to 18 s. Probes on level 6:
  1.5 times the world's width 17 to 21 s; level 7's goals doubled 7.5 to 14.7 s; 2.5 times the lifts with 480 things
  40.7 s; 1.5 times the lifts with 355 things 25.1 s. Run through `design-lenses` at the user's request, which
  changed the recommendation from 2 to 2.5 times the lifts to the middle option; the user picked it (TOR-T10-Q7).
- **A stuck high bot:** on level 9 (seeds 20, 21) it turned between two headings every think and hovered for a minute
  with 81 crops left. A flight hold (`commit`, Graham, "Inertia"): held to its end, level 6's high bot won 45% at the
  fitted clock; swept 0, 0.5, 1 and 2 s on levels 2, 4, 6, 9, 10 at 40 seeds: 1 s had no unwon run and the best level
  6 (p90 29.3 to 27.9 s). Its scenario test fails on a copy without the hold.
- **Checks:** `npm test` 75/75, `tsc` clean at 1d56cdc. Not done here (quiet zone at 261k): the hand-over's items.

### Chat 3, 2026-12-08 (Opus, high)

- **Start:** model and effort matched the header; git clean at f4cecea. `balance-check` run.
- **Row search at 40 seeds** (seeds 1 to 40): level 7 met every band with 3 more of each goal and 1.5 times the
  patches; level 9 with 4 greenhouses at spread 1.3 (39 s; spread 1.0 or 1.15 also passed); on levels 6 and 10 no
  variant (density 0.6 to 1.5, two layout seeds each) gave the low bot more than 5% at the middle bot's 72%.
- **Question round 3, the peaks** (probe on seeds 1 to 100): the low and middle bots' times barely overlap (level 6:
  low p10 27.4 s, middle p90 28.0 s; level 10: low p10 31.1 s against middle max 28.2 s). The user picked the low bot
  at 40% (TOR-T10-Q8); `tools/bands.ts` and its test changed, and a scratch copy with the old point and band failed the
  two peak tests.
- **The lost silo:** the farmstead put the silo 10.6 m from the barn, inside two class 5 radii and the gap (10.4 m)
  plus the jitter (0.3 m), so some layout seeds dropped it (1011, 1012, 1014, 1016). Moved to 11 m; a test over layout
  seeds 1000 to 1029 failed before the fix (1014, 1016) and passes after.
- **Level 10's trim:** 0.8 times its patches broke rule 7 (1,602 points against 1,656); four house plots, four machine
  yards, five fields, three yards meet it (35 s at 40 seeds).
- **The refit** (`--fit --seeds 200`, seeds 1 to 200): every band and length met. Confirmed on seeds 201 to 400: 27 of
  27. **Pace and prices:** `tools/price_table.ts --batch` on that batch solved prices 120, 170, 240, 350, 490 (was 160
  to 420) and a new `PACE_LEFT`; levels 6, 7, 8 and 10 then expect one more upgrade level, so they were refitted (7
  and 8 changed: rows 28 and 25 s). Confirmed again on seeds 201 to 400: 26 of 27, level 10's low bot 55.5%; at 34 s
  on screen (row 30) it won 37.5% (1 to 200), 44% (201 to 400) and 42% on unseen seeds 401 to 600. The price table on
  the second batch gave the same prices and expected upgrades for levels 1 to 20 (`PACE_LEFT` updated to it).
- **The final rows** (screen clocks with the expected upgrades): 15, 25, 20, 21, 34, 31, 30, 29, 40, 34 s; on seeds
  201 to 400 the low bot wins 100, 100, 100, 82.5 to 83, 81, 51, 98, 83, 86.5% on 1 to 9, the middle bot 95.5 to 100%.
- **The high bot on level 10 with no upgrades** (Goal 6): now 76% against the middle bot's 70% (seeds 201 to 400),
  so it no longer loses there. On sparse variants it still trails (backlog: "The high bot in sparse worlds").
- **Play check:** `tools/play_check.json` with the new clocks, `ups=none` on the speed run, a run for the expected
  upgrades (level 4 at 1/1/0, 6.36 m/s): 23 of 23 on the preview build; a scratch copy with the old values (30 s on
  retry, 39.9 s, a 40 s clock, no upgrades and 6 m/s on the plain link) failed them.
- **Checks:** `npm test` 76/76, `tsc` clean. Batch time: four parallel parts at 200 seeds, 7 to 104 s. Probes and
  merge script: `C:/Users/Admin/AppData/Local/Temp/claude/s/105818419330/scratchpad/t10c3/` (may be cleared).

### Chat 4, 2026-12-08 (Opus, high)

- **Start:** model and effort matched the header; 1 other chat had written in the project in the 30 minutes before;
  git clean at f78c939.
- **The ground tints** (TOR-T08-Q4): `levelLayout(row)` in `place.ts` gives the page one layout for the sim's things
  and the view's ground; `src/view/ground.ts` turns patches and lanes into flat polygons (lanes 3 m wide under the
  patches, a round cap only where two or more lanes meet, since a cap at a lone end stuck out of a patch's side on
  level 10), one unlit mesh with a colour per vertex, one draw call. The grass and the ground past the edge are
  unlit too. Three tests; each failed on a broken copy (patches in the grass's tint; lanes narrow and at the
  patches' height; a cap at every lane end; a fan short a triangle).
- **The sheet** (`art/sheets/TOR-T10-ground-tints.png`): colours from ref-6 to ref-8 by a script that clusters their
  pixels (the pictures were not opened by the chat: the references' README keeps them out of AI tools); three
  palettes, then a fourth, D (B with a stone court), after contrast ratios showed B's and C's courts at 1.09 and
  1.08:1 against the red class. Shots by the kit's `shot.mjs` at 390 by 616 on levels 2 and 10. The user picked D
  (TOR-T10-Q9); the other palettes and the `?tints` switch were removed.
- **Before the phone round:** `npm test` 79/79, `tsc` clean, `npx vite build` of 971c3c2 on `tor-preview`,
  `ready_check.mjs` clean, `play_check.mjs` 23 of 23. Checklist `docs/sessions/TOR-T10-r1.md`.
- **Round check 1** (`round-checker`, 181k tokens, 12 min): 5 findings, all checked here. True and held the round:
  the barn and silo under the goal bar at the start (measured here too: the bar covers 20.9 to 26.5 m up at step 1;
  `L06_start.png` shows the barn behind the chip) and the lit goal at 1.2:1 on the stone court; both went to the user
  (question round 4: TOR-T10-Q10, Q11, Q12). True, fixed in the checklist: R5 asked two things (now R5 and R6); the
  arrow shares the smallest things' yellow (noted). True, noted: fields against the grass differ in hue only. True,
  fixed: the round sender (TOR-T10-Q12; 46 sends over 140 s, none failed, where the old build failed from 77 s). None
  dropped.
- **Sight at the bar** (TOR-T10-Q10), on branch `tor-t10-sight` (90ce104), not merged: `HUD_TOP` in `sight.ts`; the
  sight test on the page's 20.91 m up and 11.91 m to the side at the bar fails on a copy with no bar. With it, levels
  6 and 10 cannot place their farmstead and level 8's houses stand 0 in sight from the start; the farmstead's question
  waits for chat 5 (the chat reached its quiet zone at 261k).
- **Checks:** `npm test` 79/79 on main, `tsc` clean.

### Chat 5, 2026-12-08 (Opus, high)

- **Start:** model and effort matched the header; 3 other chats had written in the project in the 30 minutes before;
  git clean at af4e219. The hand-over's farmstead facts checked against `place.ts` (house v 3.5, barn v 19.5, d 24).
- **Question round 5:** the user picked (a); built, it showed the hand-over's "whole below the bar" cannot hold: the
  grey box barn is 7.5 m tall (`look.ts`, 1.5 times its 5 m radius), so its roof reaches past the bar wherever the court
  stands; by the camera's projection (checked: ground at 20.91 m lands on 50 px) it shows whole only with its centre
  6.85 m up or less, and the 20 m silo never. Put back to the user with shots; picked (a) with the house 7 m off the
  middle (read back, the answer "A" fitted two options): TOR-T10-Q13.
- **The farmstead:** court 21 m deep, barn at v 15, sheds at v 7, ring 13 to 15 m and the nearest spot that fits:
  the barn's centre 17.5 m up on levels 6 and 10 (sim), the silo 17.6 m; the barn's front wall shows from 126 px to the
  bar. Level 10 got a sixth field (rule 7 one point short, 1,655 against 1,656). Level 8 needed no fix: it brings no
  new kind, so the new-kind test does not ask for its houses in sight (the hand-over's step 2 was wrong there).
  New test: nothing class 4 or bigger between the start and the landmark; passes, and failed on a scratch copy with the
  house in the middle. The merge: another hand committed the open merge of `tor-t10-sight` at 12:45 with git's
  default message (7751f83, the two sight files) before this chat's commit (dfa2847); left as is. Branch deleted.
- **The refit** (`--fit --seeds 200`, four parts, 43 s): every band and length met; row clocks changed on level 2
  (25 to 30 s; the bot now sees less up the screen), 4 (21 to 22), 6 (29 to 33) and 9 (36 to 35).
- **Confirmed on seeds 201 to 400** (four parts one after another, 147 s): 27 of 27; level 10's low bot 54% at 30 s,
  borderline (95%: 47 to 61), and 53.5% on seeds 401 to 600. The fit rounds the clock up and the low bot's times bunch
  near it: at 29 s it won 40, 39 and 40% on seeds 1 to 200, 201 to 400 and 401 to 600 (95%: 33 to 47), TOR-T10-Q8's
  point, middle and high 100%; level 10 set to 29 s. **Final row clocks:** 15, 30, 20, 22, 32, 33, 28, 25, 35, 29 s
  (screen 15, 30, 20, 22, 34, 35, 30, 29, 39, 33 s). Low bot with the expected upgrades, seeds 201 to 400: 100, 100,
  100, 86, 81, 43, 99, 84, 82, 39%; middle bot 100% on all ten.
- **Pace and prices:** `tools/price_table.ts --batch` on the merged confirmation batch: the same prices and the same
  expected upgrades on levels 1 to 20, so no second refit; `PACE_LEFT` updated. `tools/play_check.json`: level 2's
  retry clock 25 to 30 s.
- **The court picked:** F, dark slate (TOR-T10-Q14); the `?court` switch removed (a link with it draws the same court).
- **Before the phone round:** `npm run build` of 3938aaf on `tor-preview`; `ready_check.mjs` clean; `play_check.mjs`
  23 of 23, the changed check (level 2's retry at 30 s) failed on a copy with 25. Checklist `docs/sessions/TOR-T10-r1.md`
  rewritten (R3 the goal at first sight on levels 6 and 10; nine rows).
- **Round check 2** (`round-checker`, 148k tokens, 10 min): the two held findings of check 1 fixed on the page (the
  barn and silo centres at 82 and 83 px, below the bar; the goal 4.97 and 6.12:1 on the court). 6 found, all checked
  here and true: (1) level 10's silo cut by the screen's left edge, 56% of its width on screen, and (2) the arrow's tip
  unclear (30 px on a 32 px base): to the user, TOR-T10-Q15 and Q16, both fixed; (3) the message lacked "Where to
  start": the file goes to the phone with the round; (4) every level starts with a goal thing in view, so R6 and R7 got
  `not seen`; (6) the Why's barn wording: fixed in the checklist; (5) a two-row goal bar on levels 3, 7, 8 (82 px against
  `HUD_TOP`'s 50): backlog. None dropped.
- **TOR-T10-Q15 built:** with a silo, barn at u -5.5 and silo at u 5.5; the farmstead placed only where the goal's
  whole footprint lies across the screen: level 10's silo 5.3 m left, the barn 5.8 m right, both 17.5 m up; level 6
  unchanged. The landmark test now also asks for the whole footprint; it failed on a copy with the old placement
  ("level 10: the silo cut by the screen's side at the start"). **Level 10 refit:** the fit keeps 29 s (low 49% on
  seeds 1 to 200); fresh seeds 201 to 400 gave 34.5%, a borderline miss under 35, and 401 to 600 41%: 249 of 600 pooled,
  41.5%, TOR-T10-Q8's point. At 30 s: 58.5 (a miss), 52, 51%. Kept 29 s. Middle and high 100% throughout.
- **Checks:** `npm test` 80/80, `tsc` clean. The build on `tor-preview` is 3938aaf, older than Q15 and Q16: rebuild.

### Chat 6, 2026-12-08 (Opus, high)

- **Start:** model and effort matched the header; 1 other chat had written in the project in the 30 minutes before
  (chat 5's hand-over); git clean at b983af8.
- **Rebuild:** `npm run build` of b983af8 (its code is 4105a99's) on `tor-preview`; `ready_check.mjs` no errors, no
  failed requests; `play_check.mjs` 23 of 23 (suite unchanged).
- **Round check 2b** (`round-checker`, the round's second and last, 121k tokens, 9 min): 5 found, all checked here
  (the shot `L10_first.png` read; `arrow.ts` read) and true, none held the round. Fixed in the checklist and message:
  the bite line still said 27 of 27 (after TOR-T10-Q15 level 10's low bot won 34.5% on seeds 201 to 400, as chat 5
  logged); "both whole" (the barn runs past the screen's right edge, Q15 asks only for the goal's footprint); the
  arrow points to the nearest thing the saucer can lift (TOR-T10-Q4), not simply the nearest; level 10's contrast now
  6.39:1. Noted: level 10's red cart (class 3) stands 7.4 m in front of the silo and covers the middle of its base
  rim in the first screen; the landmark test looks only for class 4 and up; R3 settles whether it matters.
- **The phone round** (`docs/sessions/TOR-T10-r1.md`, Results): every row passed (R1 clear, R2 event, R3 yes, R6 and
  R7 yes, R8 and R9 nothing); R4 no and R5 not by a lot (the peaks no harder for an experienced player). All ten won
  first try, 4.5 to 12.6 s left, times between the low and middle bots (`bite --seeds 100 --fit`); 59.8 fps over
  237 s, one second at 49 as the page came back from the background. Found reading it: the win line's `seconds` left
  out the time upgrade.
- **Question round 7:** TOR-T10-Q17 (the clocks stay; the user's 5 to 10 s point is a TOR-T11 prediction), Q18 (Q8
  stands; the practised-player peak to the backlog), Q19 (the log fixed now).
- **TOR-T10-Q19 built:** `Sim.clockSeconds` and `secondsUsed`, the win line logs both. The upgrades test's new
  asserts pass and failed on a scratch copy with the old sum (-9 against 1); the new play-check row (level 5's win
  logs clock 34) failed on a scratch build of HEAD (`clock` undefined) and passes on the rebuild: 24 of 24.
  `npm test` 80/80, `tsc` clean.
- **The fresh read** (SU-T19; `checker` on `git diff bda2792..704006d` less the round files, 172k tokens, 5 min): 11
  findings and 3 "cannot tell". Checked here: 10 true, 1 dropped. Fixed: `levels.ts`'s header (level 10's numbers
  before TOR-T10-Q15); rules.md section 5 (the arrow's target and delay, TOR-T10-Q3, Q4; every build gives the
  upgrades, Q1; the stale "until then TOR-T04's rows"); `row_search.ts` (a variant that cannot place is skipped where
  it stopped the search, and MEETS ALL now needs `layoutErrors` too: the old tool crashed on level 2 at goal +500 and
  printed no error for level 10 at density 0.8, the new one skips and prints "under twice the 828 budget"); the win
  line's field renamed `screenClock` (the test hook's `clock` is the row's; the play-check row failed again on the
  scratch build of HEAD and passes, 24 of 24); `bot.ts`'s header on when it follows the arrow; `PACE_LEFT`'s note
  (level 10's entry predates Q15, it feeds only levels 11 to 20). To the backlog: `HUD_TOP` as a fixed share counts
  too much as hidden on taller screens (added to the two-row bar's line). To the user: level 10's confirmation miss
  (finding 1), sight jumping to the new view radius while the camera eases over about a second (finding 3), the arrow
  drawn at the ground's angle, up to about 5 degrees off on screen (finding 6). Dropped: the references README's "not
  named" against the file names (the user's choice in TOR-T10-Q6, not a target). "Cannot tell" A, the start patch at
  a float edge: 20,000 layouts (ten rows, seeds 1 to 2,000) threw nothing; C is chat 5's logged 34.5%.
- **Question round 8:** TOR-T10-Q20 (a peak at its band's edge confirmed on 600 seeds pooled; level 10 keeps 29 s),
  Q21 (sight eased with the camera, measured before a refit) and Q22 (the arrow at the screen's angle), both in a 7th
  chat; the size raised to 7.
- **Checks at the hand-over:** `npm test` 80/80, `tsc` clean, `play_check.mjs` 24 of 24 on the build of ace3e5d; the
  preview server stopped.

### Chat 7, 2026-12-08 (Opus, high)

- **Start:** model and effort matched the header; 1 other chat had written in the 30 minutes before (chat 6's
  hand-over); git clean at 9ae57ad.
- **TOR-T10-Q21 built:** `Sim.view` (and `pview`) eases to the step's view radius on every tick (`easeView` in
  `sight.ts`: 2.5 a second over 60 ticks, snapped under 1 mm), before the move, so the step-up tick itself still
  shows the old radius; the camera draws `between(pview, view, owed)` and has no ease of its own; the bot's seat and
  the arrow read `sim.view` (a `Sight` rebuilt while it changes). Tests: the ease (63% at 0.4 s, 92% at 1 s, exact
  after); the bot's seat and the arrow (`Arrow.seen`, new) do not see a thing 11 m to the side just after a step-up
  and do within 1 s. The ease test failed on a scratch copy whose `easeView` jumps; the seat and arrow tests passed
  there (the jump lands a tick after the step) and failed on a copy whose readers take `viewRadius[step - 1]`, as
  before.
- **The fit before and after** (`bite --fit --seeds 200`, four parts): before, chat 5's clocks exactly (rows 15,
  30, 20, 22, 32, 33, 28, 25, 35, 29 s); after, level 4 23 s and level 8 24 s, the rest unchanged. Confirmation on
  seeds 201 to 400 with 23 and 24: level 4's low bot 91.5% (over the build band's 90%); everything else passed.
  Level 4 at 22 s on seeds 1 to 600: 79, 83, 81.5% (81.2% pooled, the fit point 80%); at 23 s: 90, 91.5, 88.5%. So
  level 4 keeps 22 s (the fit's 23 came from 79.0% on seeds 1 to 200, a point under the line) and level 8 takes 24 s
  (82 and 77%). Seeds 201 to 400 on the final rows: all 27 targets met. Level 10's low bot 47, 36, 37.5% on seeds 1
  to 200, 201 to 400, 401 to 600: 40.2% pooled (TOR-T10-Q20). `price_table.ts --batch` on the merged confirmation:
  the same prices and expected upgrades on levels 1 to 20; `PACE_LEFT` level 8 7 to 6. `play_check.json` names no
  clock of levels 4 or 8. `levels.ts`'s header and `PACE_LEFT`'s note updated.
- **TOR-T10-Q22 built:** `screenDir(dx, dz)` in `sight.ts` returns (dx, dz sin pitch): the camera never turns or
  rolls and looks at the saucer, so a ground point's screen offset is that over its depth times one focal length on
  both axes; behind the camera's plane it is the limit, so no fallback is needed. `main.ts` passes it to
  `hud.pointArrow`, which now takes a screen direction. The test hook's state gained `arrowAt`. The unit test
  (against a Three.js camera placed as `scene.ts` places it, six points) failed on a copy with the ground angle. On
  the page (390 by 664, level 6, dragged away for 2.5 s at 150 degrees, the target 59 degrees off the axes): the
  ground under the arrow 0.04 degrees off the saucer-to-target line; 3.97 degrees on a scratch build with the old
  angle (served by `round_receiver.mjs --serve` on 4198).
- **Checks:** `npm test` 84/84, `tsc` clean; the build of d5de782: `ready_check.mjs` clean, `play_check.mjs` 24 of
  24. Committed as d5de782.
