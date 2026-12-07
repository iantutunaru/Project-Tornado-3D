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

## Handoff

Not started; waits for TOR-T07. **Model:** Opus, high effort. Start line:
`Read docs/tickets/TOR-T09-speed-feel.md and do it.`

## Run log
