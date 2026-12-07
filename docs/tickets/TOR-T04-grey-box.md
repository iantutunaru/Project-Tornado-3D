# TOR-T04 Grey box: the core loop in primitives, the bot and the clock's bite, the race module, player 1

**Model:** Opus, high effort. **Size:** 1 chat, the first only; 4 chats in all, written in chat 1 (TOR-T04-Q4; the fourth because chat 1 ran out on the high bot, the view moved to chat 2).
**Depends on:** TOR-T02 (the rules). Not on TOR-T03: the grey box uses primitives. **Settles:** the core loop
playable on the phone in primitives (`docs/design/rules.md` sections 1 to 5), whether the clock bites (the bot's
targets, TOR-T02-Q18), the race as its own module with the import test (section 7), the A/B switch and the local
event log, the frame and load bars on the real game, and the first booked player's session (TOR-Q09).
**Touches:** `src/` (new: the game), its tests, `index.html` and `vite.config.ts` (the game's page beside the
spikes), `package.json`, `package-lock.json`, `tools/` (the batch and price scripts, their lines in
`tools/README.md`), `docs/sessions/`, `docs/sessions.md`, `docs/playtests/` (new), `docs/design/rules.md` (measured
numbers that replace starting guesses, each a decision), `docs/design/backlog.md`, `AGENTS.md` (the Game design
list's Data, Levers, Batch, Tests, Bot, Bot tools, Playtests, Code map lines), `.claude/launch.json`, this file,
its row in `docs/tickets/README.md`.
**Skills:** `sim-patterns`, `bot-ai`, `balance-check`, `browser-game-kit`, `frame-budget`, `playtest-plan`,
`guided-session`, `design-lenses`; `mattpocock-skills:grilling` for the question round.

## Goal

By the end of day 2 (the brief, "Time limit"), a grey box with primitives that holds the core loop and the race:
the saucer (a disc), the beam (a cone whose width is the size), objects as coloured boxes and cylinders by size
class, the size steps and ring meter, the three goal types, the clock, relative drag, the zoom-out camera, a few
level rows from the table, win and fail with one-tap retry, the race module with its HTML screens, the A/B
switch, the event log, pause and mute when hidden. Then the bot proves the clock bites before anything is built
on it, and player 1 plays it on their own phone.

## Facts checked when this ticket was written (2026-12-07)

- Build setup from TOR-T01: Vite 8.4, TypeScript 7.0, three 0.187.0, one root `package.json` (TOR-T01-Q8, TOR-Q14);
  `spikes/shared/` holds `run.ts` (the frame sender), `plan.ts`, `hud.css`. `spikes/` stays as measured until the
  stage close (TOR-T01-Q7): the grey box copies from it, it does not edit it.
- The frame sender's two fixes for the grey box's copy (tickets index Notes): log `playable` after the first frame
  with `performance.now()`, count seconds by frame timestamps; its own pass and fail case. Three's phone load time
  is measured again here, first frame included (TOR-T01-Q11).
- The tickets index Notes: copy agent-setup's fixed `round_receiver.mjs` back over `tools/round_receiver.mjs` once
  SU-T45 is merged.
- Reuse from Sushi Parade (`..\Project Sushi Belt\src`, files exist as listed on 2026-12-07; read each before
  copying): `core/` (`sim.ts`, `events.ts`, `rng.ts`, `bot.ts`), `meta/` (`economy.ts`, `save.ts`, `progress.ts`),
  `analytics/` (`log.ts`, `levelLog.ts`), `platform/pause.ts`, `audio/haptics.ts`, `fx/motion.ts`.
- Player 1 plays on day 2, ten minutes on their own phone, by a script (TOR-Q09; the `playtest-plan` skill).
- Checked again at this ticket's start (2026-12-07, chat 1): the Sushi Parade files above exist. Sushi Parade also
  has `platform/frameRate.ts` with `frameRate.test.ts` (frames counted per whole second in 10 s windows, logged as
  `fps` events), `platform/round.ts` (sends a round's events file to the PC) and `analytics/tapFile.ts`: the frame
  sender's copy starts from whichever of `frameRate.ts` and `spikes/shared/run.ts` already has the two fixes, read
  first. This project has no test runner yet; Sushi Parade's tests run on vitest 5.1.2 (`npm test`).
  `tools/round_receiver.mjs` still differs from the kit's fixed file: this ticket touches `tools/`, so it copies the
  kit's file over it (tickets index Notes).

## Questions for the first round (each with a recommendation)

1. **Sim and view.** Recommended: **a fixed-step sim at 60 ticks in plain TypeScript with no Three.js import**
   (Sushi Parade's pattern), and a Three.js view that reads it; the bot and the batches run the sim headless in
   Node.
2. **Collision.** Recommended: **no physics engine**: circles on the ground plane (the beam's radius against each
   object's footprint); the lift is an animation in the view.
3. **The bot.** Recommended: **it steers toward the best liftable object by meter fill (and goal need) over
   distance, at three skill
   levels** set by reaction delay and steering noise; batches of 200 seeds a level a skill, run with and without
   upgrades (TOR-T02-Q12, Q18).
4. **The race as its own ticket.** The race module imports nothing from the 3D code (criterion 19), so it could
   run as its own ticket side by side in a worktree. Recommended: **split it into TOR-T05** if the user agrees,
   built against the sim's "level finished" and "level won" signals and the bot's win rates (placeholders until the
   bite batch reports). Not taken: keeping it inside this ticket (one chat longer, nothing in parallel).
5. **How a first visit reaches play** (criterion 13; rules section 8). Recommended: **a first visit opens on
   level 1 with the title as an overlay that the first drag clears; later visits open on home**. Also: how a wide
   screen shows the portrait game (rules section 1). Recommended: **a centred portrait column**, as Sushi Parade.
6. **Player 1's script.** Recommended: **the `playtest-plan` skill's ten-minute script, no help given, the session
   read from the phone's event log**; their notes are hypotheses, not decisions.

## Done when

1. **The core loop** plays on the PC and the phone with primitives; tests on the sim: growth, the size gate, each
   goal type, win, fail, retry. Each test passes on the sim and is shown to fail on a scratch copy with its rule
   broken (the size gate removed, the clock never running out).
2. **The bite batch**: the bot's results per level and skill against TOR-T02-Q18's targets, with and without
   upgrades. The batch's check passes on a level table that meets them and must fail on a scratch table with the
   clock doubled. If the clock does not bite, the chat stops there and the result goes to the user.
3. **The race module** (here or in TOR-T05): its test passes on the module and must fail on a scratch copy with
   one Three.js import; the A/B arm on every logged event.
4. **The bars on the phone** by a `guided-session` round (checklist checked by `round-checker`): an average of at
   least 58 fps over 30 s with no second under 50; playable within about 3 s with the first frame counted; pause
   and mute when hidden. The frame sender's copy (its two fixes) passes on a real 30 s run file and must fail on a
   scratch file with one second under 50.
5. **Player 1's session** read; findings as hypotheses into the playtest file and the backlog.
6. **Close** by the ticket rules: the fresh read of the whole diff by `checker`, the usage table, the hand-over.

## User steps

- Answer the question round.
- Phone round: open the grey box on the iPhone 13 and follow the checklist.
- Run player 1's session on day 2 by the script.

## Notes

- Size: the bite is a trial not yet run, so the Size counts chat 1 only (the question round, the core loop, the
  bite batch), and chat 1 writes the rest. The plan it starts from: chat 2 the race module (unless split), the event
  log, pause and mute and the phone round; chat 3 player 1's session, the fresh read and the close.
- Side by side with the hero check (TOR-T03): the Touches lists do not overlap; TOR-T03 keeps its scripts, its
  check page and its ignore rules under `art/hero/`.

## Decisions

| Id | Decision |
|---|---|
| TOR-T04-Q1 | The rules run as a fixed-step sim at 60 ticks a second in plain TypeScript that imports no Three.js; a Three.js view reads it each frame; the bot and the batches run the sim headless in Node (Sushi Parade's pattern). Round 1, 2026-12-07. |
| TOR-T04-Q2 | No physics engine: objects are circles on the ground plane, the beam a circle of the saucer's size; a lift is an overlap and a size check. The lift, the spin and a too-big thing's wobble are view animation. The user added: more juice on lifts later, to fake physics for more feedback (backlog). Round 1. |
| TOR-T04-Q3 | The bot steers toward the liftable object with the best meter fill and goal need over distance, at three skills set by reaction delay and steering noise; batches of 200 seeds a level a skill, with and without upgrades. The middle bot starts from guessed numbers and is matched to the user's own level times on levels 1 to 3 from the phone round's event log, then checked against player 1's. Round 1. |
| TOR-T04-Q4 | The race splits into TOR-T05, built side by side against the sim's "a level was finished" and "a level was won" signals, with placeholder win rates until the bite batch reports; this chat writes TOR-T05 once the batch has its first real rates. TOR-T04 plans 3 chats: (1) question round, core loop, bite batch; (2) event log, A/B switch, pause and mute, phone round; (3) player 1, fresh read, close. Round 1. |
| TOR-T04-Q5 | A first visit opens straight into level 1 with the title over it; the first drag clears the title. Later visits open on home. A wide screen shows a centred portrait column (Sushi Parade's way). Round 1. |
| TOR-T04-Q6 | Player 1's session follows the playtest-plan skill's ten-minute script: the link, no help, the after-play questions; the session read from the phone's event log; their notes are hypotheses for the playtest file and the backlog. Round 1. |
| TOR-T04-Q7 | The grey box holds the Farm's 10 levels as table rows, sized by the Farm ladder; the city's 10 rows wait for pick round 1's city pack. Round 1. |
| TOR-T04-Q8 | The bot's skill adds how far ahead it plans (beside reaction delay and steering noise, TOR-T04-Q3): the low bot picks the best thing nearby, the middle bot weighs the patch around a target, the high bot also weighs what it lifts on the way and where it goes next. Why: in the first bite batch the near noise-free high bot flew one fixed greedy route and won 1% on level 9 against the middle bot's 74%; the beam lifts what it passes, so the game's skill is route choice. The race's B arm needs a faster skill that is really faster. Round 2, 2026-12-07. |
| TOR-T04-Q9 | Levels 1 to 3 stay short; from level 6 the clocks run 45 to 60 s (bigger worlds, more of the goal's things), so the hiring reviewer meets the race, an upgrade and the ad within about 5 minutes. Replaces the rules' 45 to 90 s starting guess. Round 2. |
| TOR-T04-Q10 | With upgrades the clock still bites when, with every upgrade at its top, from level 6 the middle bot wins at most 95% and the low bot still fails at least 15%; the batch tunes the upgrade strengths to meet it. Why: the first guesses (a whole size step, +30% speed, +10 s) let every bot win every level. Round 2. |
| TOR-T04-Q11 | Replaces TOR-T04-Q10. The clock's bite is checked against the upgrades a player is expected to own: from level 6 each level's clock is fitted and checked with the upgrade levels the price table says a player has by then, in the same bands as before (middle bot wins 60 to 85%, low bot fails at least 30%, high bot wins at least 95%). Upgrades stay strong (at full: a whole step's start, +30% speed, +10 s), so a purchase is felt on the next level; a price change means fitting the clocks again. Why: chat 2 measured that no upgrade a player would notice meets Q10's full-upgrade bar (each upgrade alone at full let the middle bot win 94 to 100%; all three at 0.15 of their strength still let it win 100% on level 10), because the middle bot finishes in a narrow window, 3 to 9 s before the clock. Not taken: upgrades shrunk to a tenth (unfelt), a looser full-upgrade bar (still a quarter at most). Round 3, 2026-12-07. |
| TOR-T04-Q12 | Upgrade pacing for the price table: a player who wins every level first try with no ads can afford the first upgrade level after level 2 and has bought all 15 (3 upgrades, 5 levels each) around level 18 of 20. Credits per win are a base plus a bonus per leftover second; each upgrade level costs more than the one before; the price script prints the prices from these two targets. Round 3. |
| TOR-T04-Q13 | Credits per win grow with the level: 50, plus 20 for each level past the first, plus 2 a leftover second (a level 1 win about 100, a level 18 win about 400); upgrade prices then rise about 1.27 times a level. Why: with the same pay on every level Q12's two targets contradict each other (the cheapest upgrade must cost more than level 1 pays, about 100, so 15 cost at least 1,500, while 18 flat-paying levels earn about 1,240; the price script, chat 2). Not taken: +30 a level (steeper prices), flat pay (all 15 only around level 30). Round 4, 2026-12-07. |

## Handoff

Chat 2 (2026-12-07) built the high bot's planning (plan 2), new rows and fitted clocks, the economy and price table
(TOR-T04-Q11 to Q13, rules.md sections 5 and 6), the batch on expected upgrades, and the view's first cut. What it
measured is in the run log. Open, in this order:

1. **Rows fitted with the expected upgrades** (TOR-T04-Q11). `npm run bite -- --fit --levels 4-10` fits with
   `expectedUpgrades(level)` and prints the clock on screen and the row clock (screen less the time upgrade). With
   the current rows the screen clocks come out 42 to 50 s (Q9 wants 45 to 60) and the high bot wins 89% on levels
   6 and 7. Measured (run log, "Row search"): a bigger world at the same density does not lengthen the clock (more
   to lift, faster growth), so the levers left are the goal's counts and the density (counts not scaled with the
   area). Only level 6 at 1.1x (half 51, seed 616, counts x1.21) met every target. The search script is a scratch
   file; copy its idea (half, counts, seed variants, one process a level in parallel) into `tools/` if it is needed
   again. Then write the clocks into `levels.ts`, confirm on seeds 201 to 400.
2. **The high bot is fragile across layouts.** Plan 2 wins 0 to 100% depending on the layout seed (run log); it
   flies one near-fixed route a level. If item 1 cannot find rows where it holds 95%, the cause is the bot, not
   the rows: probe a 0% layout (`L7 half 64 seed 727`, `L10 half 74 seed 1020`) with the step-time probe before
   tuning more rows (bot-ai step 2).
3. **The pace from an expected-upgrade batch**: once 1 holds, `npm run bite -- --out r.json`, then
   `node tools/price_table.ts --batch r.json`; paste `PACE_LEFT` (and the prices if they moved) into
   `src/meta/economy.ts`; if the prices moved, fit the clocks again.
4. **The batch check's proof** (Done when 2): pass on the fitted table, fail on a scratch table with the clocks
   doubled (`--dump-table`, double, `--table`). Waits on 1.
5. **The view**: checked only to the first drag (run log). Still to see in the preview: a lift's animation, the
   ring meter, a step's zoom, the win and fail cards with one-tap next and retry, home on a later visit, the
   portrait column on a wide window. Two fixes seen: the sky shows past the world's edge (add a darker ground
   beyond it); the goal's things look like the other things of their class (tint the goal kinds, the HUD dot the
   same). Then a PC manual-test checklist (`guided-session`, checked by `round-checker`).
6. **TOR-T05, the race ticket** (TOR-T04-Q4): write it once 1 gives real win rates per skill.
7. **Size**: the ticket now needs 5 chats (chat 2 did not reach the view's check or the row fit): chat 3 items 1 to
   6; chat 4 the event log, the A/B switch, pause and mute, the frame sender's copy, the kit's
   `round_receiver.mjs`, the phone round, the middle bot matched to the user's times (TOR-T04-Q3); chat 5 player
   1, the fresh read, the close. Update the Size line when chat 3 starts.

**Gotchas.** Node runs the sources unbuilt: no parameter properties or enums, imports end in `.ts`; a scratch
script outside the repo imports by `file:///E:/...` URL with spaces as `%20`. Plan 2 made the batch slower: all
levels at 200 seeds take about 90 s, so run batches in the background. The bot's seed is `seed * 1009 + skill
index`. `docs/tickets/README.md` is CRLF in the working copy; git stores LF. `?fresh` plays as a first visit
without touching the save; `?level=N` starts on level N.

**Model:** Opus, high effort.

`Read docs/tickets/TOR-T04-grey-box.md and do it.`

## Run log

### Chat 1, 2026-12-07 (Opus, high)

- Start: ticket facts checked against the disk (the extra Sushi Parade files, no test runner, the receiver still
  to copy); row set active. Two question rounds: TOR-T04-Q1 to Q7, then Q8 to Q10 from the bite batch's results.
- Tests: `npm test` 10 pass (growth, size gate, goals a, b and c, win, fail, retry, upgrades, every row places).
  Fail cases on scratch copies: size gate removed fails the size-gate test; a clock that never runs out fails the
  win and fail tests. Typecheck refuses a parameter property (`erasableSyntaxOnly`), clean without it.
- First batch, starting-guess rows (20 seeds): every bot won every level; level 1 took the middle bot 2 s.
- Time to win with no clock (100 seeds), then the bot: re-picking every think, the high bot was slower than mid on
  levels 2, 4, 6, 7; commitment (keep the target until lifted or a step up) changed little; scoring a target by
  its patch (everything liftable within a beam radius) put high ahead on 4 and 6; exploring the nearest unseen
  patch when the goal's things are unknown helped 6, 8, 9.
- Rows lengthened (far placement for goal kinds, bigger worlds). Fitted clocks (200 seeds), then a batch at those
  clocks on fresh seeds 201 to 400: from level 6 mid won 72, 74, 72, 74, 68%; low failed 20, 69, 73, 97, 48%; high
  won 100, 68, 88, 2, 92%. With full upgrades every bot won every level, 100%.
- **Tries at the high bot** (plan 2): a look-ahead (what the flight sweeps up plus half the best next target)
  made high slower on 4, 8, 10 and left 9 at 1%; an explore-when-thin rule (best patch under 15% of the meter)
  toured the whole map, 150 to 200 s a level. Both taken out; low's single-thing pick (plan 0) kept.
- **Level length tries** (scratch tables from `--dump-table`, levels 6 to 10; non-landmark goals +1 each; barn
  and silo counts unchanged; fit on 200 seeds): half x1.15 and counts x1.3: clocks 36, 47, 45, 41, 45 s; low won
  38, 6, 30, 11, 0%; high won 100, 99, 98, 77, 100%. Half x1.3 and counts x1.3: clocks 67, 54, 65, 53, 56 s; low
  won 88, 22, 35, 14, 33%; high won 93, 78, 99, 89, 71%.
- Peak context: under 260k (the chat-size hook, which speaks past the quiet zone, stayed silent).

### Chat 2, 2026-12-07 (Opus, high)

- **High bot probe** (level 9, 20 seeds): high reached step 2 first (5.7 s) and step 3 last (16.9 s against mid's
  10.2); the trace showed it picking single crops back and forth inside the 28 things it had seen, crates and
  fences just past its view. A frontier weight alone (0.005 to 0.08) moved no level cleanly.
- **Plan 2** (straight flights in 16 directions and toward the top 3 targets, scored by what the beam sweeps per
  second over a 3 s horizon, plus 0.035 a unexplored patch in view at the end). Sweep on levels 4 to 10, 100 seeds,
  win share at the fitted clocks: frontier 0.025 gave 79 to 100%, 0.03 94 to 100%, 0.035 99 to 100%, 0.04 85 to
  100%; with mid's noise 0.3 the high bot still flew near-fixed routes (level 9 4 to 38%). Test: plan 2 scenario
  passes, fails on a scratch copy with plan 2 off.
- **Row variants** (200 seeds, mid's p72 clock): level 6 seed 616 (57 s, low wins 54%), level 8 seed 818 (50 s,
  35%), level 9 half 64 seed 919 (50 s, 37%); level 9 seeds 929 and 939 and half 60 missed. Layout alone moved a
  clock from 24 to 62 s on level 6.
- **Confirm, no upgrades**, seeds 201 to 400: from level 6 mid 70, 74, 74, 76.5, 68%; low won 57.5, 25, 33.5, 31,
  47.5%; high 100, 99, 98, 99, 100%; all no-upgrade targets passed.
- **Upgrades at full, 100 seeds, levels 6 to 10** (mid wins / low wins): start size alone 98 to 100 / 68 to 99%;
  speed alone 96 to 100 / 85 to 95%; time alone 94 to 100 / 78 to 94%; all three at 0.15 of today's strength: level
  10 mid 100%, low 82%; at 0.25 and 0.35 worse. To the user: TOR-T04-Q11 (replaces Q10), Q12, then Q13 when the
  price script showed flat pay cannot meet Q12.
- **Price table**: 50 + 20 a level + 2 a second gives prices 160, 200, 260, 330, 420 (x1.27); first purchase after
  level 2, all 15 after level 18 (PASS); the old guesses fail the check. Economy tests pass, fail on a scratch copy
  with ties and level growth broken.
- **Fit with expected upgrades** (200 seeds): screen clocks 43, 29, 50, 43, 44, 42 s on levels 4 to 9; high 89% on
  6 and 7. **Row search** (100 seeds; half x1, 1.1, 1.2 with counts x area, three seeds each): one variant of 45
  met every target (level 6 x1.1); bigger worlds did not lengthen clocks (26 to 48 s); high ranged 0 to 100% by
  layout.
- **View**: preview at 375x812, no console errors; title on a first visit, cleared by the first drag; clock started;
  drag up moved the saucer to z -0.33.
- Peak context: about 265k (the chat-size hook reported 262k at the quiet zone).
