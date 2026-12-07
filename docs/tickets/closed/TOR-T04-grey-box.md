# TOR-T04 Grey box: the core loop in primitives, the bot and the clock's bite, the race module, player 1

**Model:** Opus, high effort. **Size:** 1 chat, the first only; 6 chats in all (TOR-T04-Q4; chat 1 wrote 4, the fourth because chat 1 ran out on the high bot; chat 2 wrote 5, since it reached neither the view's check nor the row fit; chat 3 wrote 6, since the high bot's fixes came before the rows).
**Depends on:** TOR-T02 (the rules). Not on TOR-T03: the grey box uses primitives. **Settles:** the core loop
playable on the phone in primitives (`docs/design/rules.md` sections 1 to 5), whether the clock bites (the bot's
targets, TOR-T02-Q18), the race as its own module with the import test (section 7), the A/B switch and the local
event log, the frame and load bars on the real game, and the first booked player's session (TOR-Q09).
**Touches:** `src/` (new: the game) except `src/race/` (TOR-T05's), its tests, `index.html` and `vite.config.ts` (the game's page beside the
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
| TOR-T04-Q14 | Until the sound pass, each lift plays a placeholder blip made in code with Web Audio (no sound file), on the one AudioContext the real sounds will use, so the phone round checks mute when hidden (criterion 12) now. Not taken: the pause alone now and mute in another phone round with the sound ticket. Round 5, 2026-12-07 (chat 5). |
| TOR-T04-Q15 | A first visit with no `?ab=` in the link is put in arm A or B at random, 50/50, and keeps it; `?ab=A|B` sets and keeps the arm (for checks and for showing a reviewer either arm). Replaces rules.md section 7's "`?ab=A|B`" alone. Why: with A as the default every real player lands in A and the B arm collects nothing. Not taken: Sushi Parade's A unless the link says B. Round 5. |
| TOR-T04-Q16 | A paused game comes back on a tap ("Paused, tap to continue"), never by itself: Sushi Parade's `platform/pause.ts`, measured on the iPhone 13 in Safari, Chrome, a frame and on itch.io. The clock, the frames and the sound stop while paused; the AudioContext resumes inside the tap. Round 5. |
| TOR-T04-Q17 | The phone round (iPhone 13, production build over Wi-Fi, Safari then Chrome): a cold first visit in a private tab (load time, first frame counted); levels 1 to 3 played by the user (the middle bot's match, TOR-T04-Q3); a trip to another app mid level (pause, clock, mute, tap to resume); the test bot on level 7, the level with the most things (244), for its whole length, read against the frame bar; R5 (the win card's seconds against the clock). About 10 minutes a browser. Round 5. |
| TOR-T04-Q18 | A session runs from the page's opening to its being hidden or closed, logged then with its seconds; coming back starts a new session. Not taken: joining a trip away under 30 s into one session (can be done when reading the log). Round 5. |
| TOR-T04-Q19 | Chrome's resume after a pause (round r2's R8) is not in its events file, against the user's yes; it is checked again in chat 6's round with player 1, not in a round of its own. Round 6, 2026-12-07. |
| TOR-T04-Q20 | A research ticket on levels and progression, TOR-T06: how arcade and casual mobile games build levels (teaching, the curve's shape, the clock's tightness, when new things come), the 10 Farm levels rated against it and the `design-lenses` skill with real players' times, ending in a change list for the user; rebuilding the table is a later build step it sizes. It takes over matching the middle bot (TOR-T04-Q3): the user's round r2 times beat it on level 1 and trail it on levels 2 and 3. 1 chat. Why: the user found the progression "a bit random" in round r2, and the clocks bite hard from level 3. Not taken: tuning the clocks alone, which fixes the tightness, not the randomness. Round 6. |
| TOR-T04-Q21 | A ticket on smoothness and mobile 3D, TOR-T07, in the user's order: research first (frame pacing on iOS, fixed step and interpolation, input hitches, and the optimisation methods the Synty art will need), measure second (on the iPhone: ticks per frame, long frames with touch against the bot), fix third, with a phone round. 2 chats. Why: the user felt jitter in round r2 while the frame counts held 58 to 60. The user changed the recommendation (one ticket: measure and fix first, research second). Round 6. |
| TOR-T04-Q22 | Order: this ticket's chat 6 first (player 1 on the game as it is, the fresh read, the close); then TOR-T06 and TOR-T07 side by side (the research and the level ratings against the loop and the view); both before TOR-T05's race batch and before pick round 1, since each changes numbers those use. Round 6. |
| TOR-T04-Q23 | TOR-T06 and TOR-T07 run on Opus at high effort; if TOR-T06's rating finds the level design needs rethinking from the ground up, it says so and the user may move its next chat to Fable. Round 6. |
| TOR-T04-Q24 | Player 1 plays today at the user's place, on their own phone on the user's Wi-Fi, so the page sends its log to the PC's receiver and the chat reads it while both are there. Not taken: remote on a private itch.io page (the log could not reach the PC), a later day (a fresh chat would read it). Round 7, 2026-12-07 (chat 6). |
| TOR-T04-Q25 | Player 1's session asks three things, each with its prediction written before play: (1) they start dragging within 5 s of level 1 showing, with no help (`first_tap` minus `playable`); (2) they win level 1 on the first try in under 15 s and say afterwards they could tell what was too big by level 3; (3) their first "Time's up" falls on level 3 or 4, they tap Retry within 5 s, and still want to play at 10 minutes. Their level times go to TOR-T06. The race and the shop wait for player 2. Round 7. |
| TOR-T04-Q26 | The user sits beside player 1, gives no help, and tallies confused, surprised, frustrated and bored moments with the level on a sheet; after about 10 minutes reads out seven after-play questions (the playtest-plan skill's six and one on what could be swallowed) and types the answers into the chat word for word; player 1's suggestions are hypotheses. Round 7. |
| TOR-T04-Q27 | Player 1's link is `?round=p1` in a private or incognito tab, a true first visit, with no `?ab=`: a random arm as a real player gets, recorded on every event. The user types or messages it. Round 7. |
| TOR-T04-Q28 | Chrome's resume (TOR-T04-Q19) is re-checked on the user's iPhone 13 in Chrome after player 1 is done, with `?round=r3`: level 2 started, the home screen for 5 s, back, one tap, a few lifts, read from the file. Not on player 1's phone (maybe not an iPhone with Chrome; more instructions in a no-help session). Round 7. |
| TOR-T04-Q29 | Level 1's title shows the name only: the pulsing "Drag to fly" line goes, so level 1 teaches without text as rules.md section 5 says (TOR-T02-Q6), and player 1's first question tests that rule. If players stall, a wordless cue (an animated finger) is the backlog's fix. Why: the fresh read found the line against the rule. Not taken: keep the line and allow one hint by a new decision. Round 8, 2026-12-07 (chat 6). |
| TOR-T04-Q30 | Player 1's "too slow" and "too hard" (the playtest file's notes 1 and 2) go to TOR-T06 as inputs: its rating takes player 1's times and the landmark levels 4 and 7, and rates each level with and without upgrades (the grey box sells none); a faster base speed refits every clock, so it is part of the table rebuild TOR-T06 sizes. Not taken: raise the speed and refit the clocks now (about a chat, which the rebuild may redo). Round 9, 2026-12-07 (chat 6). |
| TOR-T04-Q31 | "What to collect is unclear" (note 3) goes to TOR-T06 as level 1's teaching problem; the backlog's goal marker and wordless start cue entries get player 1's evidence. Not fixed now: a cue is a look, picked from a sheet. Round 9. |
| TOR-T04-Q32 | "The silo was taller than the UFO" (note 4) is a backlog candidate for the view (the saucer hovering higher as it grows, or the beam lighting what it can lift), picked with the Synty pass. Not taken: half a chat and a sheet on primitives that will be replaced. Round 9. |
| TOR-T04-Q33 | The looks (note 5) bring nothing new: the grey box's looks are placeholders; the goal marker's backlog entry gets player 1's quote. Round 9. |

## Handoff

Closed in chat 6 (2026-12-07): every Done when is met (the core loop and its tests; the bite batch and its check;
the race split to TOR-T05 with its own test there; the bars on the phone by round r2; player 1's session read in
round r3; the fresh read and the close). Nothing of this ticket is open. What it leaves to others:

1. **TOR-T06 and TOR-T07, side by side** (TOR-T04-Q22; both `ready`): TOR-T06 rates the levels with player 1's
   inputs (its section "Inputs from player 1", TOR-T04-Q30, Q31); TOR-T07 measures the felt jitter (round r3 shows
   the same pattern as r2 on player 1's phone: full frame counts, 112 frames over 34 ms in 641 s of touch play).
   TOR-T07 runs in its own worktree (the tickets index, rule 4).
2. **TOR-T05's race batch** waits for TOR-T06's table rebuild (TOR-T04-Q22).
3. **Bot notes for later** (not blocking): the high bot fails landmark levels laid out sparse (level 7 at 0.6 to 0.8
   density: 3 to 80% by layout); `--fit` has no cap on a run, so a bot that never wins hangs it: give it
   `row_search.ts`'s cap (4 times the clock).
4. **Minor, open:** player 1's file holds the last trip's pause and no return, against the user's R4 "all good"
   (`docs/sessions/TOR-T04-r3.md`, Results); player 1's browser is Safari by the file, Chrome by the user [C].

**Model:** Opus, high effort (TOR-T04-Q23).

`Read docs/tickets/closed/TOR-T06-level-research.md and do it.`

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

### Chat 3, 2026-12-07 (Opus, high)

- **Fit at the start** (expected upgrades, 200 seeds): screen clocks 43, 29, 50, 43, 44, 42, 38 s on levels 4 to 10;
  high bot 89% on 6 and 7, and slower than mid at the median on level 7 (38.8 against 38.4 s).
- **Probe** (step times, 20 to 40 seeds; traces): level 7 high took 14.3 s from step 3 to 4 (mid 12.4). With a 4 s
  horizon it shook in place at the start for 30 s (nothing in view: flights scored only unseen patches, a count
  that jumps as it moves). At 0.99 of step 3 it flew 4 s past single crops. On level 9 it went for the nearest
  unseen hole while hunting greenhouses.
- **Fixes, high bot only** (low and mid unchanged): an exploring heading held while nothing in view is worth
  sweeping; a step bonus of 1 for a flight that completes the step; looking for the goal by distance per unseen
  patch in view. Each has a scenario test that passes and fails on a scratch copy with its fix removed (the first
  hold test passed without the fix, since its world sent the bot down the goal search: rewritten with a barn goal).
- **Fit by variant** (levels 4 to 10, high wins at the fitted clocks): hold only 85 to 100%; + step bonus 82 to
  100% (level 9 82%); + gain search 94 to 100% (taken); horizon 4 s 75 to 100%; unseen-ground weight scaled to the
  view's area 44 to 100% (level 9 fell) and one level 4 run never finished; a weight learned from points per
  explored patch: level 4 never finished on a seed, stopped.
- **Row search** (`tools/row_search.ts`, 100 seeds, density 0.6 to 1, goal +0 to +2, three layouts a level):
  variants meeting every target on levels 6, 8, 9, 10; none on level 7 (high 3 to 100% by layout and density).
  The tool reproduced `--fit` on level 6 at 200 seeds exactly.
- **Rows** (commit 1e7f018): see `levels.ts`'s header. **Confirm**, seeds 201 to 400, 200 seeds, expected upgrades:
  from level 6 mid 73, 82, 74.5, 74.5, 78.5%; low won 52, 52, 36.5, 39.5, 6.5%; high 100, 100, 100, 100, 99%;
  levels 1 to 3 mid 100%; every target PASS (level 7's mid borderline at 82%).
- **View** (preview 375x812, no console errors): high bot on level 6 (lifts, white goal things, darker ground past
  the edge), mid bot wins level 1 in 12.9 s, win card, Next level, fail card at 0:00, Retry, first visit with
  nothing saved. Found and fixed: the card said 27 s while the clock showed 0:28. Backlog: the fail card's line,
  the goal marker's look.
- Peak context: about 285k (the chat-size hook reported 261k at the quiet zone).

### Chat 4, 2026-12-07 (Opus, high)

- **The pace** (Handoff item 1): the bite batch on the committed rows, seeds 1 to 200, expected upgrades (127 s): all
  18 targets PASS. `price_table.ts --batch`: prices unchanged (160, 200, 260, 330, 420); level 5's expected
  upgrades moved from 1/1/0 to 1/1/1 (one time upgrade).
- **Fit, levels 4 to 10** (one process a level): rows 6 to 10 as committed (level 7 keeps its 45 s screen clock);
  rows 4 and 5, last fitted in chat 2, asked for row clocks 43 (was 44) and 27 (was 31). Batch again on those rows:
  every target PASS; levels 4 and 5 mid 94.5 and 95.5%, low 45.5 and 53.5%. The pace from it (26, 22, 26, 6, 4, 6,
  7, 5, 8, 6, then 6) leaves the upgrades owned at every level as they were, so the loop has settled. Commit
  086145f; chat 3's confirm on seeds 201 to 400 still stands for levels 6 to 10 (their rows and upgrades unchanged).
- **The batch check's proof** (Done when 2): passes on the committed table (exit 0, above); fails on a scratch
  table with every clock doubled, 10 of 18 targets missed, exit 1 (131 s): from level 6 every bot won 100%.
- **TOR-T05** written (commit e88751a) with the win rates per skill and level; TOR-T04's Touches now leave
  `src/race/` to it.
- **PC round r1** (`docs/sessions/TOR-T04-r1.md`): production build of 086145f's sources; `ready_check.mjs` exit 0;
  game page 0.600 MB raw, 0.150 gzip; `tools/play_check.json` (new) all 8 passed, its fail case the first run with
  a wrong expectation (2 of 9 failed, exit 1); preview pane at 1280x720: home on a later visit, a centred 405x720
  column.
- **Round checks** (`round-checker`): check 1, 137k tokens, 9 found, 9 true, 9 fixed; among them the ring meter was
  never drawn (its negative arc faced down; fixed in commit 7e55de4, the view's first real bug, missed by chats 2
  and 3's preview looks). Check 2, 122k tokens, 3 found, 3 true, 3 fixed. play_check's fail case is now a scratch
  copy expecting 29 s after Retry (1 of 8 failed, exit 1).
- **Round r1 results**: R1 to R4 and R6 to R10 pass in the user's words; R5 not reported (the round check saw the
  card and the clock agree). Results under the checklist.
- Peak context: under 260k (the chat-size hook, which speaks past the quiet zone, stayed silent).

### Chat 5, 2026-12-07 (Opus, high)

- **Round 5** (one question round): TOR-T04-Q14 to Q18 (placeholder blip by Web Audio, a random A/B arm on a first
  visit kept and `?ab=` over it, tap to resume, the phone round's plan, a session from shown to hidden); rules.md
  sections 7 and 9 follow Q15 and Q18 (commit d52bddf).
- **Built** (commit b72c6c2): `src/analytics/log.ts` and `session.ts`, `src/platform/frameRate.ts`, `playable.ts`,
  `round.ts`, `pause.ts`, `src/audio/sound.ts`, `src/main.ts` wired; a tap that never steers no longer sends a stop
  (`src/input/drag.ts`), so the keep-awake taps leave a bot's run alone; `tools/round_receiver.mjs` is the kit's
  fixed file (SU-T45).
- **Tests:** `npm test` 28 pass. Each new rule test failed on a scratch copy with its rule broken: the first frame
  counted (the old count gave the first second 61), playable by the frame's timestamp, always arm A, the arm off the
  event, a session that never ends, own events by a time filter (it took the old page's last pause).
- **Bugs found while building:** a round sent the previous page's unload events (a time filter on `loadedAt`
  cannot tell them apart; `mine()` counts this load's own); a tap with no steer stopped the bot; a `play_check`
  expectation read after a reload, where the log is per load.
- **PC checks** on the production build: `play_check.mjs` 16 of 16 (its pause check's fail case, no pause call: 2
  of 7 failed, exit 1); `ready_check.mjs` exit 0; game page 0.609 MB raw, 0.154 gzip, 0.127 brotli; a headless
  level 7 frame run sent its file (won in 41.05 s, playable 558 ms) and `fps_read.py` read it as meeting the bar
  (a copy with one second at 45: MISSES).
- **Round checks** (`round-checker`): check 1, 143,058 tokens, 4 found, 4 true, 4 fixed (the keep-awake taps could
  hit the win card's button; the status line is white; R7 plays to a win card; the Why no longer claims the pause's
  silence is heard). Check 2, 95,718 tokens, 1 found, 1 true, 1 fixed (the screen's bottom is the browser's bar on
  the iPhone: taps go just above the status line). Minor, left: the unlock logs `audio running` twice (backlog).
- **Phone round r2** (iPhone 13, iOS Safari 27.2 and iOS Chrome 158; six files): level 7 by the middle bot,
  Safari average 60.0, worst second 59, no frame over 34 ms; Chrome 59.9, worst 58, 4 over 34 ms. The user's play,
  Safari levels 1 to 6: 173 s, average 59.9, worst 56, 34 frames over 34 ms. Playable on a cold first visit 664 ms
  (Safari), 808 ms (Chrome). The user's level 1 to 3 times 7.15, 12.6, 34.1 s (Safari) and 7.15, 9.5, 20.07 s
  (Chrome) against the middle bot's 13.6, 7.5, 14.0. Pause and mute held three times in Safari; Chrome's file has
  no resume (TOR-T04-Q19). The user felt jitter at full frame counts; the two leads (no interpolation between the
  60 Hz ticks; long frames with touch play) are TOR-T07's.
- **Round 6** (the user's reply to r2): TOR-T04-Q19 to Q23; TOR-T06 and TOR-T07 written (commit 602e546).
- Peak context: above the app's own summarize point (the chat was summarized once, after the round checks).

### Chat 6, 2026-12-07 (Opus, high)

- **Round 7** (one question round): TOR-T04-Q24 to Q28 (player 1 today on the user's Wi-Fi; three questions with
  predictions; the user watches and asks; `?round=p1` with a random arm; Chrome's resume on the user's iPhone with
  `?round=r3`), commit 356fd5a. **Round 8**: TOR-T04-Q29 (no "Drag to fly" on level 1's title).
- **The fresh read** (`checker`, Done when 6; `git diff 960a0f9..HEAD`, 30 commits, 56 files): 155,181 tokens, 13
  findings, 12 true, 12 fixed or settled, 1 passed on to the user (the title's hint, TOR-T04-Q29, removed), 0
  dropped. Fixed in commit 309179f: (1) the stored log lost an unloading page's late events (`log.ts` re-reads the
  store before each write; a new test failed on the old code, 1 of 6); (2) play_check never checked `resume` (a
  scenario with no resume: 2 of 8 failed); (3) progress was saved only on a win, so a visit after a first one with
  no win opened on level 1 again, against TOR-T04-Q5 (play_check's new check failed on the old build, 1 of 4); (7)
  the near-start test could not fail (it now checks the size class; a level 1 copy with 60 fences fails it); (8)
  the bot's frontier count was two copies (one function now: the full bite batch, 200 seeds, gives every figure
  the same as the old code, all 18 targets met, 139 s down to 99 s); (10) a negative frame step was possible after
  a resume (dt clamped at 0; not shown to fail, a one-line clamp); (5, 6, 9, 11, 13) doc numbers and a comment:
  the batch's time in `AGENTS.md`, play_check's time in `docs/sessions.md` (18 checks, 51 s), a stale comment in
  `main.ts`, the test globs in `AGENTS.md`, TOR-T05's 98.5%. (12) the tickets index's status line goes at the
  close.
- **Checks on 309179f:** `npm test` 29 pass; `ready_check.mjs` exit 0; `play_check.mjs` 18 of 18 in 51 s.
- **Round r3** (`docs/sessions/TOR-T04-r3.md`, player 1 and Chrome's resume) and the playtest plan
  (`docs/playtests/TOR-T04-player1.md`). Round check 1: 138,014 tokens, 6 found, 6 true, 6 fixed. Round check 2: 1 found, 1 true, 1 fixed.
- **Round r3's results** (commit 5a77df2): player 1 played levels 1 to 7 in 10 min 44 s (7 wins, 11 fails; level 4
  failed 3 times and level 7 six times, both one-landmark goals); the three predictions missed, missed, partly
  held; frame bar met on their phone (641 s, average 59.9, worst second 54); playable 1,100 ms cold. Chrome's resume
  settled (TOR-T04-Q19): the tap resumed at the pause's clock, the sound back. The grey box sells no upgrades, while
  the clocks from level 4 assume them: with no upgrades the low bot wins level 7 1%.
- **Round 9**: TOR-T04-Q30 to Q33 (player 1's notes filed: TOR-T06's inputs, the backlog's goal marker, start cue
  and a new "Liftable things read as liftable" entry).
- **The close:** the tickets index (TOR-T04 done, ran 6; TOR-T06 and TOR-T07 ready), `AGENTS.md` (Playtests,
  Durations), `git mv` to `closed/`, the cleanup dry run's `docs` section empty. `usage.py table --write`: TOR-T04's
  six chats 28, 31, 23, 37, 55 and 55 wall minutes (chat 6 to the table's write), $55.88 in all.
- **Helpers this chat:** the fresh read 155,181 tokens; round check 1 138,014; round check 2 83,351.
- Peak context: 241k at the table's write (`metrics.md`); the chat-size hook stayed silent.
