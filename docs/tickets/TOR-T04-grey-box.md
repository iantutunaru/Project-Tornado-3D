# TOR-T04 Grey box: the core loop in primitives, the bot and the clock's bite, the race module, player 1

**Model:** Opus, high effort. **Size:** 1 chat, the first only; 3 chats in all, written in chat 1 (TOR-T04-Q4).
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

## Handoff

## Run log
