# TOR-T09 Speed by feel: three variants on the phone, the user picks

**Model:** Opus, high effort. **Size:** 1 chat (the build of the variants and the phone round).
**Depends on:** TOR-T06 (closed: TOR-T06-Q7, Q11); TOR-T07 done, since both change `src/sim/sim.ts` and TOR-T07's
smoothness fix changes how fast the saucer feels. **Settles:** the saucer's speed, picked by the user on the phone;
if momentum is picked, rules.md section 2's fixed speed changes under a new id and the bot plays with momentum, so
the table rebuild (TOR-T10) fits its clocks to the picked speed.
**Touches:** `src/sim/sim.ts` (movement), `src/sim/tuning.ts`, `src/bot/bot.ts` (if momentum), `src/main.ts` (the
`?speed=` setting), their tests, `docs/design/rules.md` section 2, `docs/sessions/`, `tools/play_check.json`, this
file, its row in `docs/tickets/README.md`. Not the level table: TOR-T10 refits it.
**Skills:** `sim-patterns` (movement in a deterministic sim), `bot-ai` (if the bot learns momentum),
`guided-session` (the phone round), `mattpocock-skills:grilling` for the question round.

## Goal

Player 1 said the saucer was "too slow" three times and that it "didn't feel like piloting a UFO"
(`docs/playtests/TOR-T04-player1.md`, note 1). On screen it slows as it grows: speed 5, 6.75, 8.5, 10.25 and 12 m/s
against a view of 9, 13, 19, 28 and 38 m, so it crosses 0.56 of the view's radius a second at step 1 and 0.32 at
step 5 (`docs/research/level-design.md`, question 8). The user picks by feel among three variants behind
`?speed=` (TOR-T06-Q7, Q11):

1. **Faster flat:** today's shape, every step faster (how much: this chat's question round).
2. **Constant on screen:** the speed at each step keeps the step 1 crossing rate of the view.
3. **Momentum:** holding one direction builds speed, up to about +40% after a second or so; a sharp turn loses it
   (the numbers: this chat's question round).

Today's speed stays reachable for comparison. The sim stays deterministic (`lockstep-desync` if the change adds
state). The bite batch is not refitted here: TOR-T10 does that at the picked speed.

## Done when

- The three variants and today's speed play in the game behind `?speed=`; `npm test` passes, with a movement test
  for each variant that passes on its variant and fails on another (SU-T20).
- If momentum: the bot steers with it, and a test shows the bot reaching a far target with momentum faster than
  without.
- The user flew the variants on the iPhone 13 (a `guided-session` checklist, checked by its skill before it reaches
  the user) and picked one; the pick logged here, rules.md section 2 changed under a new id if momentum or a new
  number.
- The fresh read of the diff (the code profile, SU-T19) is done and its findings settled.

## User steps

The question round; the phone round and the pick.

## Decisions

| Id | Decision |
|---|---|
| TOR-T09-Q1 | The faster flat variant is today's speeds times 1.4 (7, 9.45, 11.9, 14.35, 16.8 m/s), so it matches momentum's top speed and the two differ only in the build-up; a link setting `&k=<number>` scales whichever variant runs, so the picked shape's amount can be tried in the same round. Not taken: +25%, +60%. Round 1, 2026-12-07. |
| TOR-T09-Q2 | The constant on-screen variant keeps today's step 1 crossing rate (5 m/s over a 9 m view: 5, 7.22, 10.56, 15.56, 21.11 m/s). Not taken: the faster flat's step 1 rate (up to 29.6 m/s). Round 1. |
| TOR-T09-Q3 | Momentum starts at today's speed and builds to +40% over 1 s of held direction; letting go stops the saucer and resets it. Not taken: 0.5 s, 2 s. Round 1. |
| TOR-T09-Q4 | Momentum's turn cost: the heading now against the heading a quarter second (15 ticks) ago; the bonus is capped at the cosine of that angle (90 degrees or more loses all, 45 keeps about 70%, a gentle curve nearly all). Not taken: a cost every tick; no turn cost. Round 1. |
| TOR-T09-Q5 | The phone round is blind: the four (today, flat, screen, momentum) come as links A to D in a shuffled order, fixed in the code before the round and named only after the pick. Not taken: links named by variant. Round 1. |
| TOR-T09-Q6 | The round flies level 1 and level 4 (the barn, up to step 5) with a page-only link setting `&noclock` (the clock never runs out); the time to win is still logged for each variant. Not taken: clocks on. Round 1. |
| TOR-T09-Q7 | At a step up the speed jumps at once in every variant, as today (in the constant on-screen variant the ground races for about a second while the camera zooms out); easing it in waits for the round's verdict. Not taken: easing in the on-screen variant now. Round 1. |
| TOR-T09-Q8 | Phone round 1 (`docs/sessions/TOR-T09-r1.md`) picked C, the constant on-screen speed, but ran on the PC (Chrome, landscape, mouse) and left the amount (R6) unflown: a short phone round 2 in Safari, portrait, flies C at k 0.8, 1 and 1.2 on level 4, plus D (faster flat) once for contrast, before the rules change. Not taken: the PC pick as final. Question round 2, 2026-12-07. |
| TOR-T09-Q9 | Once the pick is settled, the game keeps one speed rule and the other three variants go, with `?speed=`, `?fly=`, `&k=` and the momentum code (kept in git history, 9c485d3); `&noclock` stays for later rounds. Not taken: all four kept behind `?speed=` for later playtests. Question round 2. |
| TOR-T09-Q10 | The saucer's speed: at every size step it crosses two thirds of the view's radius a second (6, 8.67, 12.67, 18.67, 25.33 m/s against views of 9, 13, 19, 28, 38 m; the speed upgrade's +6% a level on top), replacing the table 5 to 12 m/s; rules.md section 2 changed. Why: on the PC (round 1) the constant on-screen speed C was picked over today's, momentum and the faster flat; on the iPhone in portrait (round 2) C at 1.2 times felt right, C as is and 20% slower too slow (`docs/sessions/TOR-T09-r1.md`, `TOR-T09-r2.md`). Read back to the user, who answered R5 "ok". Not taken: flying D once more (on the PC too fast at the start; on the phone, flown about 20 s after the reply, "too slow on turns"); another amount. Question round 3, 2026-12-07. |
| TOR-T09-Q11 | Round 2's "too slow on turns" (R2, link 2, D; the chat first read it as a second C flight, and the late file showed D) is read as the controls: the direction runs from the first touch point, so a reversal slides the thumb back across it; nothing in C or D changes speed on a turn. It goes to the backlog as a small ticket (the drag's anchor trailing the thumb), not fixed here: it needs its own phone round. Not taken: fixing it in this chat. Question round 3. |

## Handoff

Not started; waits for TOR-T07. **Model:** Opus, high effort. Start line:
`Read docs/tickets/TOR-T09-speed-feel.md and do it.`

## Run log
