# TOR-T36 The stage close

**Model:** Opus, high effort (`HANDOFF.md`, 2026-12-13); chat 1 ran on Fable at the user's word. **Size:** 1 chat; 2
(chat 1: the stage's facts and the retro reached the quiet zone before the question round); ran 2.
**Depends on:** every ticket of the stage `done` or `dropped`. **Settles:** the stage's retro, the approved list of
what follows, the cleanup, and the docs with each fact once.
**Touches:** `docs/`, `AGENTS.md`, `HANDOFF.md`, `metrics.md`; no code.
**Skills:** `stage-close`; before the round `mattpocock-skills:grilling` and `design-lenses` (TOR-Q17).

## Goal

Close the stage, the index's one table (TOR-T01 to TOR-T35), by the `stage-close` skill: the retro, one question
round on what follows and on every note, the cleanup, the docs, the merge of `stage-close-1` into `main`.

## Done when

1. Every ticket of the stage has a retro row with five cells, and every lesson points at the rule or ticket it became.
2. The user has answered every item of the round below; the index and its Notes show the answers.
3. A second cleanup dry run lists only the `keep` lines the user saw; its `docs` section is empty.
4. `npm test && npx tsc --noEmit` passes; the branch is merged into `main` on the user's OK.

## User steps

Answer the question round; say yes or no to the cleanup, the archiving and the merge.

## Decisions

| Id | Decision |
|---|---|
| TOR-T36-Q1 | 2026-12-13, chat 1. **The stage close runs on Fable in this chat, not on Opus** (the user, after the chat named the mismatch with `HANDOFF.md` and stopped: "Here on Fable"). No lens bites: a choice of tools. |
| TOR-T36-Q2 | 2026-12-13, chat 2 (R1). **The project's build is closed: no next stage and no new ticket. "The other profiles" (TOR-T29-Q23) leaves this project's backlog, since it is not this project's work; Chrome's long frames on a tap and the town (TOR-Q49) stay in the backlog** (the user: "agreed (except for other profiles, that's not for this project to tackle)"; read back in one line before it was written). Pillar 4; Schell #69 Interest Curve, ch. 16: the reviewer plays 5 to 10 minutes and meets about level 5, so a setting past level 20 goes unseen; against it Schell #70 Inherent Interest, ch. 16, and Sellers ch. 7, "Habituation". Not taken: TOR-T37 for the profiles; the town as a stage. |
| TOR-T36-Q3 | 2026-12-13, chat 2 (R2). **The criteria short of the brief stand as they are: 1, 5, 9, 14 and 15. Criterion 3 is met: the iPhone's buttons give the switch tick, which the user felt** (the user: "agreed (vibration was felt on my iPhone for buttons)"; the README's lines 230 to 231 already say so). Row 8 holds: the trailer is 23.4 s (`ffprobe`, TOR-T29), which YouTube shows as 0:24. No lens bites: scope after the release. Not taken: a comparable portal game measured for row 14 (the game's 10.68 MB is under the limit either way); a name given to the style for row 15. |
| TOR-T36-Q4 | 2026-12-13, chat 2 (R3). **The index's Notes are emptied: all 13 were settled** (the user: "agreed"). Ten done; three in the backlog since TOR-Q61. No lens bites. |
| TOR-T36-Q5 | 2026-12-13, chat 2 (R4). **The four untracked round files are deleted** (`t32-4-fly` 13:45, `t28-sf` 14:58, `t28-c20` 14:59 events and frames: tabs that reloaded; the full runs of the same minutes are committed) (the user: "agreed"). No lens bites. |
| TOR-T36-Q6 | 2026-12-13, chat 2 (R5). **The lessons L1 to L5 are left out of this close; the user takes them up apart from it** (the user: "leave this out, it will be tackled separately"). They stay in the retro as written. No lens bites. Not taken: `/setup-promote` proposals from here. |
| TOR-T36-Q7 | 2026-12-13, chat 2 (R6). **The cleanup runs** (the user: "clean up"): 135 old scratchpads removed (0.13 GB) and the empty folder `.claude/worktrees/tor-t29-ce5494` (TOR-T29 chat 1's, no longer a git worktree). The 17 kept scratchpads stay: archiving touched them all, so any keep window holds them, and `--keep-hours 0` would also take the live YouTube chat's and this chat's; a run with it once that chat is done clears them. No lens bites. |
| TOR-T36-Q8 | 2026-12-13, chat 2 (R7). **This project's sessions are archived, except "YouTube video and itch cover publishing" (`local_1fb2bf1e`), which the user keeps (it is this ticket's chat 1, transcript `5c252cbd`, found after the round), and `local_d515795e`, which waited for the user's answer** (the user: "yes"; read back in one line). 87 archived: 4 coordinators with their 25 ticket chats, 58 one by one; the list read again after them holds no other session of this project; `local_d515795e` had left the active list by the time the list was read again. No lens bites. |
| TOR-T36-Q9 | 2026-12-13, chat 2 (R8). **`AGENTS.md`'s Stage close list: `Tests: npm test && npx tsc --noEmit`, from the project root**, the Coordinator list's full check (the user: "yes"). No lens bites. |
| TOR-T36-Q10 | 2026-12-13, chat 2 (R9). **`stage-close-1` is merged into `main` after the full check; the user pushes** (the user: "yes"). No lens bites. |
| TOR-T36-Q11 | 2026-12-13, chat 2 (R10). **The README keeps its published numbers (204 chats, $1,514, 143.1 h): the cost of the build up to the release. `metrics.md` keeps the full count, the stage close included** (the user: "yes"). No lens bites. |

## Retro

The stage is the index's one table: 35 tickets, 33 run and 2 dropped. First sizes came to 60 chats ("the first
only" counted as 1) and 176 chats ran, 2.9 times as many. `metrics.md` holds 199 rows that name a ticket, since a
coordinator's or a side chat that names a ticket is counted under it; 162 of them peaked above 250k. The peaks
below are `metrics.md`'s, in date order. The rows were gathered by four `reader` helpers from the ticket files and
checked here against the Size lines of TOR-T03, T10, T12, T14, T21, T22 and T23 and TOR-T17's run log.

| Ticket | Estimated chats | Actual chats (peak context each, k) | Rounds with the user (question / test and picks) | Why the estimate missed |
|---|---|---|---|---|
| TOR-T01 | 2 | 2: 131, 297, 181 (3 rows in `metrics.md`) | 1 / 1 phone, 1 pick | Held. |
| TOR-T02 | 1 | 1: 231 | 2 / none | Held. |
| TOR-T03 | 1, the first only; likely 3 [I] | 8: 220, 290, 274, 292, 321, 319, 322, 275, 263, 273 (10 rows in `metrics.md`) | 4 / 3 phone, 3 picks | Phone rounds 1 and 2 each asked for new work (TOR-T03-Q11, Q12); the phone round and the read each took a chat past a quiet zone. |
| TOR-T04 | 1, the first only | 6: 253, 271, 279, 258, 256, 255 | 9 / 3 (PC, phone, player 1) | The high bot's tuning ran through chats 1 to 3; the full-upgrade bar could not be met (TOR-T04-Q10 replaced by Q11, Q13). |
| TOR-T05 | 2 | 4: 228, 211, 303, 266 | 5 / 2 PC, 1 pick | The screens' pick round counted as a chat (SU-Q383); chat 3 reached its quiet zone with the round in hand. |
| TOR-T06 | 1 | 1: 258 | 3 / none | Held. |
| TOR-T07 | 2 | 3: 265, 268, 281 | 3 / 2 phone | One build step with its round per chat (SU-Q368; TOR-T07-Q5). |
| TOR-T08 | 1 | 1: 252 | 1 / none | Held. |
| TOR-T09 | 1 | 1: 285 | 3 / 2 (PC, then phone) | Held. Round 1 ran on the PC with the mouse, so a phone round was added inside the chat (TOR-T09-Q8). |
| TOR-T10 | 2 | 7: 283, 286, 229, 289, 272, 231, 267 | 8 / 2 phone, 2 picks | The length question (TOR-T10-Q7) and a stuck high bot filled chat 2; a round check found the landmark under the goal bar and the court was picked again (Q10, Q11); the read's sight and arrow fixes (Q21, Q22); chats 1, 2 and 4 stopped at the quiet zone. |
| TOR-T11 | 1 | 0 | none | Dropped (TOR-Q62). |
| TOR-T12 | 4 (3 before its question round, TOR-T12-Q8) | 27: 278, 286, 273, 283, 273, 274, 273, 285, 259, 273, 285, 279, 285, 286, 280, 275, 268, 277, 267, 285, 269, 287, 258, 250, 185, 288, 257, 277 (28 rows in `metrics.md`) | about 24 / 5 phone, 11 sheet picks | By its Size line: 10 chats for work the user pulled in at rounds (Q27 the ground's blending, Q32 the yards, Q37 to Q45 roads and greenery, Q49 to Q53 Synty's terrain, Q82 to Q85 the thinning); 8 for chats that reached the quiet zone before their next step; 5 after phone rounds 1 to 3 found the start, the textures and the frame rate too heavy and http turning the phone's JIT off (Q75). Synty's terrain was built in chats 12 to 14 and reversed (Q62). |
| TOR-T13 | 1 | 1: 278 | 2 / none | Held, with a second research pass inside the chat (TOR-T13-Q2). |
| TOR-T14 | 1, the first only | 5: 274, 278, 290, 275, 132 | 2 / 1 phone, 1 motion page picked twice | The first pick fitted no wave, so six more were baked (chat 2); chats 1 to 4 stopped at the quiet zone; a baseline run was added to the phone round. |
| TOR-T15 | 1 | 2: 251, 229 | 1 / 1 phone, 2 picks | The phone round asked for a better shadow under the saucer (TOR-T15-Q2). |
| TOR-T16 | 1 | 2: 244, 281, 127, 119 (4 rows in `metrics.md`) | 2 / 1 (the user's round on a genre game) | Chat 1 stopped at the quiet zone before the user's read of the change list. |
| TOR-T17 | 1 | 2: 283, 278, 214 (3 rows in `metrics.md`) | 2 / 1 pick | Chat 1 stopped at the quiet zone; no cause is worded beside the raise. |
| TOR-T18 | 1 | 1: 259, 112 (2 rows in `metrics.md`) | 2 / none | Held. |
| TOR-T19 | 2 | 3: 242, 275, 160, 275, 237 (5 rows in `metrics.md`) | 2 / 2 (PC with the pick, phone) | The quiet zone came before the PC round. |
| TOR-T20 | 3 | 7: 271, 280, 300, 284, 281, 268, 272, 307 (8 rows in `metrics.md`) | 3 / 2, 2 sheet picks | The picked scale broke the layouts, so the templates were spaced again (TOR-T20-Q11); the round's checks and a wall bug filled chat 5; round 1 asked for a lower silo, with its sheet and build (Q14). |
| TOR-T21 | 3 | 12: 263, 297, 331, 305, 249, 288, 291, 272, 255, 290, 315, 293, 289, 285, 273, 311 (16 rows in `metrics.md`) | 3 / 2 phone, 7 sheets | Five chats stopped at the quiet zone before their next step (chats 4 to 7, 10); the look picks asked for the project's own fence posts, hedge and wall (TOR-T21-Q6, Q8, Q9); phone round 1 asked for baked shadows, sparser woods and darker land past the wall (Q10, Q11: chats 9 to 11). The raises of chats 1 and 2: unknown, not worded. |
| TOR-T22 | 2 [I] | 6: 280, 313, 279, 255, 285, 309, 198 (7 rows in `metrics.md`) | 3 / 2 phone, 1 sheet pick | Chat 1 read too much whole at its start; chat 3's sheet was ready past the quiet zone; round 1 asked for the windmill's smaller wall (TOR-T22-Q13). |
| TOR-T23 | 3 | 7: 288, 272, 276, 244, 290, 261, 272, 222 (8 rows in `metrics.md`) | 4 / 3 phone, 1 sheet | The golden hour pulled in from TOR-T22 (TOR-T23-Q9); each flying round took a chat of its own; round 2 waited for a port TOR-T25's round held; chat 6 reached its quiet zone. |
| TOR-T24 | 2; 4 [I] (TOR-T24-Q6) | 10: 281, 288, 279, 284, 220, 315, 295, 323, 298, 261 | 8 / 1 phone, 4 picks | A style model trained inside the ticket (Q6); the cut-outs made again after the user's look (chat 4); two sheets with redraws (Q26 to Q29); chats 7 to 9 stopped at the quiet zone. No raise past 4 was written. |
| TOR-T25 | 3 | 6: 301, 308, 318, 315, 291, 213 | 2 / 1 phone, 2 sheet picks | Every chat stopped at its quiet zone before its next step; chat 1 gathered facts only, and chat 3 asked nothing (the skills' texts and old session files had filled it). |
| TOR-T26 | 2 | 8: 311, 299, 305, 278, 278, 303, 315, 202, 173 (9 rows in `metrics.md`) | 2 / 2 phone, 2 listening pages | Round 1 asked for research first; phone round 1 sent the music back (TOR-T26-Q18: a second page, a build, a round); quiet zones in chats 3 to 7. |
| TOR-T27 | 1 | 5: 260, 271, 281, 269, 281, 170 (6 rows in `metrics.md`) | 3 / 1 phone, 1 sheet pick | Worded only as steps left over (the phone round, the read, the round); every chat peaked at 265k to 270k. The raise to 3 in chat 1: unknown. |
| TOR-T28 | 2; 1 (TOR-Q61) | 3: 274, 279, 293 | 2 / 2 phone | Chats 1 and 2 stopped at the quiet zone; round 1's late pictures were fixed at once (TOR-T28-Q5). |
| TOR-T29 | 3 | 8: 266, 280, 273, 259, 287, 289, 300, 214 | 4 / 5 picks, 1 read of the texts | Chats 2, 2b, 3 and 3b reached the quiet zone before their round (chat 3: a skill's text and the sources read whole); the theme was picked twice (TOR-T29-Q15); the user's read sent the README back for a rewrite (chat 3c). |
| TOR-T30 | 2 | 3: 235, 278, 305, 244 (4 rows in `metrics.md`) | 3 / 1 phone | The phone round came past chat 2's quiet zone. |
| TOR-T31 | 1, the first only | 0 | none | Dropped (TOR-Q62); never run. |
| TOR-T32 | 1, the first only; likely 3 [I] | 13: 314, 288, 273, 294, 274, 261, 199, 271, 227, 232, 258, 207, 277, 259, 226 (15 rows in `metrics.md`) | 8 / 4 phone, 2 sheet picks | Results broke the plan three times: round 2's limit of about 520k triangles, chat 6's measure that a stand is not play (TOR-T32-Q13's premise), round 3's misses at the holds (Q18: lighter models, after the user refused thinning); a research chat the user added (Q1); quiet zones in chats 2 to 5, 7 and 11. |
| TOR-T33 | 2 | 5: 276, 284, 278, 292, 276 | 1 / 2 phone, 2 sheets | The inventory, the round and the download's room filled chat 1; sheet 1's pick asked for redraws, so a second sheet (TOR-T33-Q8 to Q14); chats 1 to 3 reached the quiet zone. |
| TOR-T34 | 2 [I] | 4: 268, 302, 278, 304, 261 (5 rows in `metrics.md`) | 3 / 2 phone, 1 sheet pick | Quiet zones in chats 1 to 3; round 1's notes and the read's findings added Q10 to Q14. Its Size line stops at 3. |
| TOR-T35 | 1 [I] | 2: 289, 298 | 1 / 2 phone | The phone look, the round check and the close were left at chat 1's quiet zone. |

**Patterns**

1. **A chat reached its quiet zone before its round, pick or read, and the step opened a new chat.** Named as the
   cause of a raise in 24 tickets: TOR-T03, T05, T10, T12 (8 chats), T14, T16, T17, T19, T21 (5), T22 to T30, T32 to
   T35. The research and question tickets held: TOR-T02, T06, T08, T09, T13 and T18 ran 1 chat each.
2. **A round or a pick brought new work into the ticket.** TOR-T12 (10 chats), T21 (Q6, Q8 to Q11), T03 (Q11, Q12),
   T20 (Q14), T22 (Q12, Q13), T15 (Q2), T26 (Q18), T28 (Q5), T29 (the rewrite), T33 (Q8 to Q14), T34 (Q12 to Q14),
   T35 (Q3). Each raise was the user's call with the Size shown, as the code profile asks (SU-Q350, SU-Q378).
3. **The phone saw the work late.** TOR-T12 left the phone to its chat 20 (Q44, against an early five-minute look):
   rounds 1 to 3 then cost 5 chats. TOR-T21's round 1 and TOR-T32's rounds 2 and 3 each changed the plan.
4. **Built, then reversed.** TOR-T12: Synty's terrain (chats 12 to 14, Q62), look C (chat 5, Q25), the pillar (Q71
   to Q89). TOR-T24: Q25. TOR-T32: Q5 reopened as Q18, Q13's premise gone after chat 6.
5. **A chat filled before its first question** by skills' texts and files read whole: TOR-T22 chat 1, T25 chats 1 and
   3, T29 chat 3, and this ticket's chat 1.
6. **Checks that passed their fail case at first** were caught by the read of the diff or a round check, not by their
   writer: TOR-T04, T05, T10, T12 (chats 8, 10, 11, 12, 18, 19), T14, T03, T20, T24, T25.
7. **The reads of the diff were nearly all true:** 30 reads in 24 tickets; none came back mostly false (TOR-T21 20
   of 20, T17 15 of 15, T12 12 of 13, T02 15 of 16). TOR-T17's close skipped its read, wrongly, and ran it after.
8. **Rounds run in the wrong conditions and done again:** TOR-T09 round 1 (the PC), T12 round 3 (http, the JIT off)
   and round 4 (the network), T23 round 2 and T14 (a port another chat's server held).
9. **Size lines left behind:** TOR-T24 shows no raise past 4 (ran 10), T34 stops at 3 (ran 4), T16 shows none (ran 2).

**Lessons** (put to the round as proposals; the user takes them up apart from this close, TOR-T36-Q6, so each
"Becomes" below is where it was proposed to go, not where it went)

| # | Lesson | Rests on | Becomes |
|---|---|---|---|
| L1 | A build ticket with a look and a phone round is first sized at 4 chats or more (question round and build; sheet and pick; phone round; read and close), and this stage's numbers go beside agent-setup's in the tickets README's Size paragraph. | patterns 1, 2; 60 sized, 176 ran | agent-setup: the tickets README template (R5) |
| L2 | The first build chat of a ticket whose art or loading is new to the phone ends with a five-minute look on the phone, over https. | pattern 3; TOR-T12-Q44, Q75 | agent-setup: the code profile or `browser-game-kit` (R5; chat 2 first reads what the kit already says) |
| L3 | A stage close of more than about 15 tickets is 2 chats: the retro's rows by helpers, then the round and the cleanup. | pattern 5; this ticket | agent-setup: the `stage-close` skill (R5) |
| L4 | `usage.py` counts a coordinator's chat under the first ticket it names. | 199 rows against 176 chats; TOR-T16, T19, T20, T03, T21, T22, T32 | an agent-setup ticket (R5) |
| L5 | `comfy_gen.py --tag` with a slash fails writing its timing file. | TOR-T29's hand-over | an agent-setup ticket (R5) |

## Round

Prepared in chat 1, asked in chat 2 in one round (as Q1 to Q10, with Q10 on the README's numbers added); the
answers are TOR-T36-Q2 to Q11. The items as chat 1 prepared them:

- **R1, what follows.** No ticket is open or held (TOR-T11 and T31 are dropped), and no next stage is outlined. The
  backlog's candidates with a cost: the other profiles after the release (TOR-T29-Q23, 1 chat), Chrome's long frames
  on a tap (1 chat with a phone round), the town as a second setting (TOR-Q49, not sized). Recommended: close the
  project's build here; "the other profiles" as one ticket when the user wants it, since it is the only one a hiring
  reviewer meets. Lenses: pillar 4 for the town, none for the profiles.
- **R2, the nineteen criteria.** `AGENTS.md` defines done by them and no file held the check; a helper's table is
  under "Criteria" below. Recommended: the user reads the rows not marked met and says which stand as they are.
- **R3, the index's Notes: empty them.** All 13 are settled. Done: the remaining tickets listed (2026-12-10), the
  frame sender and the round receiver (TOR-T04 chat 5), the alpha clip (TOR-T12 chat 1, an `AGENTS.md` Gotcha), the
  studio's name (2026-12-07), the farms' OSM numbers (TOR-Q38; `docs/research/map-rules.md` holds 107 km and 407 m),
  the green mark (TOR-Q57), the looks' play check row (TOR-T28), the Synty credit (TOR-T29-Q10, Q17), pick round 1's
  sheet (TOR-T12's sheets and TOR-T03, TOR-Q19). In the backlog since TOR-Q61: the build script's unused paths, the
  high bot on level 9, the notch by the cat's ear. Recommended: drop all 13 from Notes; nothing is lost.
- **R4, the four untracked round files** in `docs/sessions/events/` and `frames/` (13:45, 14:58, 14:59 on
  2026-12-13: tabs of earlier rounds that reloaded). Recommended: delete; the rounds' own files are committed.
- **R5, the lessons L1 to L5:** which go to agent-setup (`/setup-promote`, the user's to start).
- **R6, the cleanup.** The dry run of chat 1: no worktrees; 135 old scratchpads, 0.13 GB, to remove; 16 kept as
  "used in the last 12 h"; docs: one broken link, fixed (bdb617a). Recommended: `--yes`, then `--keep-hours 0` once
  the project's sessions are archived. No doc cites a scratchpad (the dry run lists none as "cited").
- **R7, archiving.** `list_sessions` on 2026-12-13 20:05: three coordinators and their ticket chats (TOR-T32 1 to
  13, TOR-T28 1 to 3, TOR-T29 1, 2, 2b, 2c), four "TOR-T29 page README note" chats, all idle but one of those four,
  which waits for the user's answer (`local_d515795e`). Recommended: archive all on the user's yes; the user closes
  the waiting one first.
- **R8, `AGENTS.md`'s Stage close list:** `Tests: none yet` becomes the Coordinator list's full check, `npm test &&
  npx tsc --noEmit` from the project root. Recommended: yes.
- **R9, the merge** of `stage-close-1` into `main`; the user pushes.
- **Left with the user, no question:** YouTube's "Paid promotion" and "AI use" (TOR-T29's hand-over); the trusted
  certificate profile on the iPhone, to remove (TOR-T12's hand-over); the drafted mail to the music's source
  (TOR-T18's hand-over: whether it was sent is unknown).

## Criteria

A `reader` helper's read of `docs/brief.md`'s nineteen criteria against the repo (2026-12-13). Rows 1, 9 and 19
were checked in chat 1 against the files named, rows 3, 8 and 14 in chat 2 (row 3 by the user's word, TOR-T36-Q3);
the other rows are the helper's [I]. No file held this check before. Met: 13. Partly: 3. Not met: 1. Cannot tell:
1. The user let every row short of the brief stand (TOR-T36-Q3). Dropped by a decision and told in the README: part
of 1 and of 9.

| # | Criterion | Verdict | Evidence | Short of the brief's words |
|---|---|---|---|---|
| 1 | Core loop understood in 5 s, tested with a first-time player | not met | `docs/playtests/TOR-T04-player1.md` lines 84 to 86: the first drag at 8.2 s against 5 s, "missed"; player 2 cancelled (TOR-Q62); the README says so | the one first-time test missed, on the grey box, not the finished game |
| 2 | 20 or more goal levels, a curve, retry in one tap | met | `src/sim/levels.ts`, 20 rows; `tools/play_check.json`, Retry | none found |
| 3 | Juice: feedback, particles, sound, music, shake, haptics | met | `docs/design/rules.md` section 10 (TOR-T23-Q13, Q15); TOR-T26-Q21: the iPhone gets a switch tick, felt on the buttons in Safari and Chrome (README lines 230 to 231; the user, TOR-T36-Q3) | the buzz where a browser can vibrate was not felt on a device |
| 4 | Title, sound setting, save, no placeholder, no debug UI | met | `docs/sessions/TOR-T28-r1.md`, R4 and R9; TOR-T26-Q12 | Safari's 7-day storage rule not tested (README) |
| 5 | Loads in about 15 s on a mid-range phone; steady frame rate | partly | iPhone 13: 1.37 s Safari, 1.15 s Chrome (TOR-T28 round 1, TOR-T28-Q3); TOR-T32-Q21: three standing spots at 57.2 to 57.6 accepted | no mid-range phone tested; the slowed stand-in took 42 to 48 s (README) |
| 6 | Analytics events, local | met | `src/main.ts`, `src/analytics/session.ts`, `src/race/race.ts`; `src/analytics/log.test.ts` | none |
| 7 | "What I would test next" | met | `docs/product-note.md` | none |
| 8 | Store page: icon, 3 to 5 screenshots, a 20 to 30 s capture | met | `page/settings.md`, "As published": the cover, five screenshots, the trailer (0:24) | itch.io has no icon field [I]; the trailer is 23.4 s (`ffprobe`, TOR-T29), which YouTube shows as 0:24 |
| 9 | README: pitch, play link, the AI 3D chain step by step, hours, cost | partly | README: pitch, play link, 143.1 h, $1,514, 7 days; lines 118 and 219: "That chain was never run" (TOR-Q44, TOR-Q62) | no AI 3D chain steps, by decision; the 2D cat's steps stand in |
| 10 | A rewarded ad on a mock screen, logged | met | `tools/play_check.json`: `ad_closed`, `ad_finished` | none |
| 11 | 20 or more levels in the week; the README says how it scales | met | README, "A level is one row in a table" | none |
| 12 | In a frame: pauses and mutes when hidden, resumes | met | `src/platform/pause.ts`; TOR-T28 round 1, R7 and R8 | none |
| 13 | Playable in about 3 s, the first action on the first screen | met | 1.37 s and 1.15 s (TOR-T28 round 1) | an iPhone 13 over Wi-Fi only |
| 14 | Download under about 15 MB; one comparable portal game measured | partly | 10.68 MB raw (TOR-T28) | no comparable portal game was measured (`docs/brief.md` lines 75 and 187 ask for one; none in `docs/research`) |
| 15 | One art style, named after pick round 1, on every screen | cannot tell | palette B and light L2r (TOR-T12-Q24, Q25), the kit's style model (TOR-T24) | no decision names the style, and no check across screens was found |
| 16 | The event: a start and an end, progress in levels, rivals labelled simulated, pay in credits, saved | met | `docs/design/rules.md` section 7; `src/race/screens.ts`; `tools/play_check.json` | none |
| 17 | The A/B switch changes one setting and rides on every event | met | `src/analytics/log.ts` line 84; `log.test.ts` | none |
| 18 | The one-page product note | met | `docs/product-note.md`, 66 lines | n = 1, stated in it |
| 19 | The event imports no 3D code, and a test fails if it does | met | `src/race/race_imports.test.ts` lines 42 to 66: the pass case and three imports it catches | none |

## Handoff

**Done:** the round (TOR-T36-Q2 to Q11), the cleanup and the archiving, the docs, the close. Nothing of this ticket
is open.

**Left with the user, no chat needed:** the push of `main`; YouTube's "Paid promotion" and "AI use" fields (TOR-T29's
hand-over); the trusted certificate profile on the iPhone, to remove (TOR-T12's hand-over); whether the drafted
mail to the music's source was sent (TOR-T18's hand-over); the lessons L1 to L5, taken up apart from this project
(TOR-T36-Q6); the 17 kept scratchpads, cleared by `cleanup.py --tickets docs/tickets --yes --keep-hours 0` once the
kept chat "YouTube video and itch cover publishing" (this ticket's chat 1) is archived (TOR-T36-Q7).

**Start line:** none planned: the build is closed (TOR-T36-Q2). For a backlog item later:
**Model:** Opus, high effort.
`Read HANDOFF.md and docs/design/backlog.md, then run a question round on what to take next.`

## Run log

- **Chat 1 (2026-12-13, Fable 5.2, high effort; TOR-T36-Q1).** The chat named the model mismatch and stopped; the
  user chose Fable. The cleanup dry run (no worktrees, 135 scratchpads, 1 broken link). The user: "I uploaded choice
  A for social preview": recorded as TOR-T29-Q29 and read back signed out (GitHub's link picture against A, B and C;
  YouTube `"isUnlisted":false`, `true` at TOR-T29 chat 3d). Five `reader` helpers (Opus, medium): the retro's rows
  from the 35 ticket files in four groups (144,647, 146,928, 147,248 and 170,689 tokens) and the nineteen criteria
  (98,595 tokens). Their rows were checked against seven tickets' Size lines and one run log; a claim about
  TOR-T24's line 54 was not found there and is not used. The quiet zone (260k) was passed at 266k while the fourth
  group was still reading, so the round went to chat 2. No code changed: no read of the diff. Peak context: about 290k at the hand-over (the chat-size hook).
- **Chat 2 (2026-12-13, Opus 5.5, high effort).** The model and effort matched the header. The facts checked again
  before the round: the cleanup dry run (no worktrees, 135 scratchpads, 17 kept, docs empty), the four untracked
  files against their committed siblings, the session list (`list_sessions`), the empty folder
  `.claude/worktrees/tor-t29-ce5494`; criterion 8 (`ffprobe` 23.4 s in TOR-T29), 14 (`docs/research` holds no
  portal game's size: a search for "portal" there finds three lines, none a size) and 3 (README lines 230 to 231).
  What the kit and the code profile say of an early phone look: nothing (a search of the kit for "https" finds only
  scripts). The round, Q1 to Q10, answered in one message; Q1 and Q7 read back in one line. 87 sessions archived;
  the cleanup removed 135 scratchpads; the second dry run: 0 to remove, docs empty, the 17 kept lines the user saw.
  `usage.py table --write`: chat 1's row (`5c252cbd`) named no ticket and is labelled TOR-T36 in `metrics.md`;
  its peak there is 309k, not the 290k above. No helpers. No code changed: no read of the diff.
