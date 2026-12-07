# TOR-T06 Level and progression research: how such games build levels, our 10 rated against it

**Model:** Opus, high effort (TOR-T04-Q23; if the rating finds the level design needs rethinking from the ground
up, the chat says so and the user may move the next chat to Fable). **Size:** 1 chat.
**Depends on:** TOR-T04 (closed: player 1's level times, the bite batch as it stands). **Settles:** what makes a
level sequence in an arcade eat-and-grow game feel designed rather than random, with sources; how our 10 Farm
levels score against that and against the design lenses; a list of level and clock changes for the user to approve,
and the size of the build step that rebuilds the table (TOR-T04-Q20).
**Touches:** `docs/research/level-design.md` (new), this file, its row in `docs/tickets/README.md`,
`docs/design/backlog.md` (ideas that do not make the list). Not `src/sim/levels.ts` or `src/sim/tuning.ts`: the
rebuild is its own build step, so this ticket runs beside TOR-T07 (the tickets index, rule 4).
**Skills:** `design-lenses` (the rating against the pillars and the four books), `balance-check` (reading the bite
batch and the clocks), `mattpocock-skills:research` (sources and labels), `mattpocock-skills:grilling` for the
question round.

## Goal

The user found the levels and the progression "a bit random" in TOR-T04's phone round r2. The round's numbers
agree that something is uneven: the user beat the middle bot on level 1 (7.15 s against 13.6) and was slower on
levels 2 and 3 (12.6 and 9.5 against 7.5; 34.1 and 20.07 against 14.0); level 4 was won with 3.4 s left, level 5
failed once and was then won with 1.28 s left (`docs/sessions/TOR-T04-r2.md`, Results). One bot setting cannot
match that player, so matching the middle bot (TOR-T04-Q3) moves here.

1. **Research:** how arcade and casual mobile games, eat-and-grow games first, build levels and a progression:
   how a level teaches without text, the shape of the difficulty curve (rising, sawtooth with rest levels, a hard
   level before a reward), how tight a clock is and how that changes, when a new kind of thing, size step or goal
   arrives, how many levels a new idea lasts, what makes a level feel authored. Done when (stated at the start of
   the chat, the shared rules' Research): a finite list of these questions, each answered from at least two
   sources or marked NOT FOUND, with a known-gaps list.
2. **Rate** the 10 Farm levels (`src/sim/levels.ts`, rules.md section 5) against the research and with the
   `design-lenses` skill, using the bite batch (`npm run bite -- --fit`), the user's round r2 times and player 1's.
3. **Propose** the changes: per level what it teaches, its clock and target margins, and what changes; the new
   targets for rules.md section 5 (a rule change is a decision with a new id, TOR-Q16); how the middle bot is
   matched to real players; and the size of the rebuild's build step.

## Inputs from player 1 (TOR-T04-Q30, Q31)

TOR-T04's player 1 (`docs/playtests/TOR-T04-player1.md`, the round's file
`docs/sessions/events/2026-12-07T17-01-44_p1_iOS-Safari-26.6.1.json`), a first-time player with no upgrades (the
grey box sells none): level 1 won in 22.72 s (first drag 8.2 s after the game showed), 2 in 8.93, 3 failed once
then won in 26.1, 4 failed 3 times (one barn) then won with 2.42 s left, 5 won with 0.18 s left, 6 in 34.25, 7
failed 6 times (one silo) until the 10 minutes ran out; frustrated at the end. Their words: the saucer "too slow
and didn't feel like piloting a UFO", "Move faster"; "some levels were too hard"; "hard to understand what to
collect", "in the beginning". With no upgrades the low bot wins level 4 27% and level 7 1%, the middle bot 87% and
56% (the bite batch, TOR-T04 chat 6). For this ticket: rate each level with and without upgrades; the landmark
levels (one goal thing in a big world); level 1's teaching (the goal read from the world, not the top bar);
whether the base speed should rise for the feel, knowing every clock refits; player 1 described the game as
"collect items as you go", not growing.

## Done when

- `docs/research/level-design.md` holds the question list, each claim with its source and a label ([V], [S],
  [I], [C], NOT FOUND), and the known-gaps list.
- Each of the 10 levels has a line: what it teaches, its numbers (clock, goal, things, the three bots' win rates and
  times, the real players' times) and how it scores against the research and the lenses.
- The change list went to the user in a grilling round, and the answers are logged here as `TOR-T06-Qn`.
- The rebuild is a ticket (or a TOR-T04-style build step) in the index with its size.

## User steps

The question round; the change list round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T06-Q1 | The level order climbs the size ladder: levels 1 to 5 each bring one new size step (farmers, crates, tractors, houses), the first landmark on level 5 or 6, then the rest recombine what the player knows and end on a landmark finale. Why: today the goal's step runs 1, 2, 2, 5, 3, 3, 5, 4, 4, 5 and level 4 brings five new kinds at once (`docs/research/level-design.md`, the ratings; Rogers's order of mechanics, Linehan). Not taken: today's order with refitted clocks (fixes the tightness, not the random feel). Round 1, 2026-12-07. |
| TOR-T06-Q2 | Difficulty follows a rising sawtooth: levels 1 to 3 easy even for a first-time player; two clear peaks (the first landmark and the finale), the first no earlier than level 5, each followed at once by an easier relief level; build-up levels between. Why: today's curve is flat to level 3, a cliff at 4, then tight with no relief (Schell ch. 10 and #69; Wooga; King 2024; Ascarza). Not taken: a steady climb; today's shape smoothed. Round 1. |
| TOR-T06-Q3 | The low bot stands for a first-time player and the middle bot for a practised one; the early levels' targets are set so the low bot wins almost always; player 2's times are checked against this before it is trusted. Replaces TOR-T04-Q3's matching of the middle bot to the user. Why: player 1 (new) sat near the low bot on levels 1 to 3, the user (who built it) beat the middle bot on level 1 and trailed it on 2 and 3. Not taken: retune the middle bot between the two. Round 1. |
| TOR-T06-Q4 | A landmark is in sight from the level's start, with a trail of ever bigger things leading toward it, so a landmark level is about growing, not searching. The on-screen arrow the user asked about is round 2's TOR-T06-Q9 question. Why: player 1 reached step 5 four times on levels 4 and 7 and lost each time with the landmark unseen; level 4's barn stands 56.2 m out, past the 38 m step 5 view (Takahashi's postmortem). Not taken: random placement with only a cue; as is. Round 1. |
| TOR-T06-Q5 | The placement script builds levels from farm patches (a crop field with farmers, a yard of crates and fences, a farmstead around the landmark), small patches near the start and bigger ones further out, still one table row a level. The user's added idea, a research ticket on town and suburb planning and how games turn it into levels, is round 2's TOR-T06-Q10 question. Why: every level is an even random scatter today (`place.ts`). Not taken: tune the scatter. Round 1. |
| TOR-T06-Q6 | On levels 1 to 3, and on each level that brings a new kind, some of the goal's things stand in the first screen. Why: level 1's nearest farmer is 12.8 m out against a 9 m view, level 2's crate 16.2 m (Schell ch. 14, Puzzle Principle #1; Hayashida). Not taken: out of sight until the goal marker's look. Round 1. |
| TOR-T06-Q7 | The saucer's speed is picked by feel on the user's phone from variants (`?speed=`), then every clock is fitted to the pick; the variants are TOR-T06-Q11's. Why: player 1 said "too slow" three times; on screen the saucer crosses 0.56 of the view a second at step 1 and 0.32 at step 5 (`tuning.ts`). Not taken: a speed chosen from the numbers alone; today's speed. Rounds 1 and 2. |
| TOR-T06-Q8 | Until the shop exists, a test build gives the upgrades a player is expected to own at each level (a test setting), so playtests meet the levels as fitted; one fit and one target stay (TOR-T04-Q11). Why: from level 4 the clocks assume upgrades the grey box does not sell; with none the middle bot wins level 8 16%. Not taken: fit for no upgrades now and again later; leave the gap. Round 1. |
| TOR-T06-Q9 | An arrow at the screen's edge points to the nearest goal thing only while no goal thing is in view, and goes once one is; the bot gets the same arrow in its seat (TOR-T04-Q8), so the clocks are fitted with it; its look is picked from a sheet of 2 to 4 options at phone size. Why: player 1's fails were searches (Fullerton ch. 11, hint when stuck); an always-on arrow would play the route, the game's skill (rules.md section 5). Not taken: always on; no arrow until player 2. Round 2, 2026-12-07. |
| TOR-T06-Q10 | A research ticket on how towns and suburbs are laid out and how games turn that into levels runs before the table rebuild, and the Farm patches (TOR-T06-Q5) rest on it too. Why: the user's pick, for better-grounded patches. Cost: the rebuild, player 2 on the rebuilt game and TOR-T05's race batch (TOR-T04-Q22) wait for it. Not taken: Farm patches from what is known now, the planning research before the city. Round 2. |
| TOR-T06-Q11 | The speed variants flown on the phone are a faster flat speed, a constant on-screen speed, and momentum (holding one direction builds speed, up to about +40%, a sharp turn loses it); if momentum is picked, rules.md section 2's fixed speed (TOR-T02-Q3) changes under a new id and the bot learns it. Why: player 1's "didn't feel like piloting a UFO"; the user asked for momentum. Not taken: momentum without a comparison; no momentum. Round 2. |
| TOR-T06-Q12 | The new Farm order (rules.md section 5, "The Farm's level list"): 1 five farmers, some in the first screen (teach the drag and the lift); 2 six crates, fences and crates in view but too big at first (teach the first size step); 3 crops and fences (teach the mixed goal); 4 three tractors in a farmstead patch (build-up, step 3); 5 three houses (build-up, step 4); 6 the barn, in sight with a trail (peak 1, the landmark goal); 7 farmers and sheds (relief); 8 houses and carts (build-up, steps 3 and 4 combined); 9 greenhouses in a wide, sparse world (build-up, a twist on step 4); 10 the silo, in sight (peak 2, the finale). Every level starts at step 1. Why: TOR-T06-Q1, Q2, Q4, Q6. Round 2. |
| TOR-T06-Q13 | The clock's bite by role, replacing TOR-T02-Q18's bands as TOR-T04-Q11 set them (rules.md section 5): with the expected upgrades, 200 seeds; teach (levels 1 to 3) the low bot wins at least 98%, the middle 100%; build-up (4, 5, 8, 9) low 70 to 90%, middle at least 95%; relief (7) low at least 90%, middle 100%; peak (6, 10) low 35 to 55%, middle 60 to 85%, high at least 95%; clocks from level 6 stay within 45 to 60 s (TOR-T04-Q9). Starting guesses: the only outside numbers are one third-party teardown's attempts per level (about 1.2, 1.6 and up to 2.5, i.e. 83%, 62% and 40% first-try wins), checked against player 2 (TOR-T06-Q3). Not taken: today's bands. Round 2. |
| TOR-T06-Q14 | The work after this ticket, in order: TOR-T08, layout research (1 chat, docs only, now, beside TOR-T07); TOR-T09, speed by feel (1 chat, after TOR-T07, which also changes `src/sim/sim.ts` and how fast the saucer feels); TOR-T10, the table rebuild (2 chats: the build, the refit and the arrow's pick sheet; the user's phone round, fixes, the fresh read and the close), after TOR-T08 and TOR-T09; TOR-T05's race batch waits on TOR-T10 (TOR-T04-Q22). Not taken: one combined rebuild ticket (speed and layout in one chat with two judging rounds and no room for the fresh read). Round 3, 2026-12-07. |
| TOR-T06-Q15 | TOR-T08 covers farms first (farmstead, fields, lanes, where the barn and silo stand), then towns and suburbs, then how games turn a layout into levels and patches. Why: the Farm's patches wait on it (TOR-T06-Q10). Not taken: towns and suburbs only. Round 3. |
| TOR-T06-Q16 | Player 2 plays the rebuilt game in a ticket of their own after TOR-T10 (TOR-T11, 1 chat), so the bands and the arrow are checked on the game as built and the user's own round's fixes land first. Not taken: player 2 inside TOR-T10's second chat; player 2 on the grey box now. Round 3. |

## Handoff

Done in one chat. Nothing open here: the work goes on in TOR-T08 (ready, beside TOR-T07), then TOR-T09 (after
TOR-T07), TOR-T10, TOR-T11 (TOR-T06-Q14, Q16). **Model:** Opus, high effort. Next start line:
`Read docs/tickets/closed/TOR-T08-layout-research.md and do it.`

## Run log

### Chat 1, 2026-12-07 (Opus, high)

- **Start:** model and effort matched the header; ticket facts checked against the code and the events files
  (player 1's and the user's times as the ticket says; new: player 1 reached step 5 on levels 4 and 7 four times
  and lost each with the landmark unseen). Done for the research stated at the start: the 10 questions of
  `docs/research/level-design.md`, each from two sources or NOT FOUND, with a known-gaps list.
- **Bite batch**, seeds 1 to 200: `npm run bite` (82 s, all 18 targets met, the same figures as TOR-T04 chat 6),
  `--fit`, and `--fit --upgrade 0,0,0` for the no-upgrade times (levels 4 to 10 slower than with upgrades, levels 1
  to 3 unchanged: the zero strength took effect). With no upgrades the middle bot wins levels 4 to 10 at 87, 64,
  44, 56, 16, 35 and 28%; the high bot loses to the middle on level 10 (16 against 28%).
- **Placement measured** (`place()` on each row, a scratch script): the nearest goal thing 12.8 m out on level 1
  against a 9 m view; level 4's barn 56.2 m out, past the 38 m step 5 view. The same run finds level 3's nearest
  crop at 4.9 m (the measurement reports near things).
- **Research:** three `reader` helpers (books 183,163 tokens; eat-and-grow games 96,550; casual level design
  121,350) and two `web-fetch` checks (35,017; 23,703). 22 helper claims spot-checked against the books' text, the
  pages and the Linehan paper: 22 held.
- **Rounds:** round 1 TOR-T06-Q1 to Q8; round 2 Q9 to Q13 (with rules.md sections 2 and 5 rewritten in the same
  commit, TOR-Q16); round 3 Q14 to Q16. The rating found the design needs a new order, targets and layout, not a
  rethink from the ground up, so the next chats stay on Opus (TOR-T04-Q23).
- **Tickets written:** TOR-T08 (layout research, 1 chat), TOR-T09 (speed by feel, 1 chat), TOR-T10 (table
  rebuild, 2 chats), TOR-T11 (player 2, 1 chat); TOR-T05's race batch now waits on TOR-T10. Backlog: four
  candidates from the research (a size goal, stars, an offered easier retry, a set piece).
- **No fresh read:** the ticket changed only docs, tickets and research (the code profile, SU-T19).
- **Close:** `usage.py table --write`: this chat 28 wall minutes to the table's write, $9.94; peak context 248k
  (`metrics.md`). The chat-size hook stayed silent.
