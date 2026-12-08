# TOR-T10 Table rebuild: the new Farm order, patches, goals in sight, the edge arrow, the new bands

**Model:** Opus, high effort. **Size:** 4 chats, raised in chat 1 from 2 (TOR-T06-Q14), since the patch placement
and the screen's shape filled chat 1: (1) question round, sight, patches, rows; (2) the arrow, the bot's seat, test
upgrades, the bands, the refit; (3) the ground tints and their sheet, the phone round; (4) the round's fixes, the
fresh read of the diff and the close.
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
- `npm run bite` meets every band by role (the batch's verdict lines), confirmed on fresh seeds.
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

## Handoff

Chat 1 built the sight module, the patch placement and the 10 rows (0598a53); left, in order:

1. **The arrow** (TOR-T06-Q9, TOR-T10-Q3, Q4): a pure reader, e.g. `src/sim/arrow.ts`, with no sim state of its own:
   after 1.5 s (90 ticks, by `sim.tick`) with no goal thing `inSight`, it points to the nearest liftable goal
   thing still needed, else the nearest of any size. `main.ts` owns one for the page's aspect, the bot one at
   `SEAT_ASPECT`. A plain placeholder at the screen's edge in `src/ui/hud.ts` (its look goes to the art pass,
   backlog). A scenario test with pass and fail cases.
2. **The bot's seat** (TOR-T10-Q2): in `bot.ts`, perception, explored patches and `frontierAt` by
   `inSight(dx, dz, view)` with `forNear` over `sightReach(view)`; when it is lost and the arrow shows, it steers
   along the arrow. `planHeading` plans by `sim.speedNow`, not `speedAt` (TOR-T09's fresh read). First probe the
   overshoot at 25 m/s: plan 2's horizon is 3 s, 76 m at step 5, past what it sees. `bot-ai`: a baseline batch
   before, the same seeds after.
3. **Test upgrades** (TOR-T10-Q1): one switch in `src/meta/economy.ts`; `main.ts` gives `expectedUpgrades(level)`
   unless `?ups=none`; a `tools/play_check.json` row on the speed with upgrades.
4. **The bands by role** (TOR-T06-Q13): one table by `row.role` used by `tools/bite_batch.ts` and
   `tools/row_search.ts`, with pass and fail tests. `--fit` by TOR-T10-Q5 (the tool still holds TOR-T04's 1.4x,
   90th and 72nd percentile rules). The no-upgrade columns stay as information only.
5. **The rows' size.** An unfitted 20-seed `--fit` on the new rows (old fit rules): the middle bot's median win is
   5 to 12 s on levels 1 to 3 and 7, and 14 to 20 s on 4 to 6 and 8 to 10, far under the 45 to 60 s clocks from
   level 6 (TOR-T04-Q9). The high bot trails the middle bot on 9 (30% against 90% at the mid's clock) and 10 (70
   against 85%), so check goal 6 again after the bot work. Levers: more ring patches, wider rings (`spread`),
   bigger worlds, goal counts, seeds (`tools/layout_print.ts` prints each layout; `layoutErrors` keeps rule 7).
   `PACE_LEFT` in `economy.ts` feeds the expected upgrades: print it again (`price_table.ts --batch`) after the
   refit, and refit once more if the upgrades change.
6. **The refit** at 200 seeds with the expected upgrades, confirmed on fresh seeds (`balance-check`); rules.md
   section 5 numbers only, under new ids.
7. **The ground tints** (TOR-T08-Q4, TOR-T10-Q6): `layout(row)` returns `patches` (rects by type) and `lanes`;
   the view draws flat tints under the things. The sheet (chat 3) takes its colours from `art/references/` ref-6
   to ref-8, at phone size, with 2 or 3 palettes.

Gotchas: the page's column is capped at 9:16 (`#app`), so every screen is 9:16 or narrower; a hidden Browser pane
stops the frame loop (show it before reading the page); the farmstead is placed before every other patch, and its
silo at u 10.6 needs it near straight up to stay in sight; a test that borrows a level's row for something else
(as `smooth.test.ts` did) breaks when the row changes.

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
