# TOR-T16 Genre feel research: the pull, aim, obstacles, stars, the size-up moment, juice

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** none. **Settles:** how eat-and-grow games of the hole kind make taking things in feel physical and
aimed, how they block the player, grade a win and mark a size step, each with its source; a change list for
TOR-T19, TOR-T20, TOR-T23 and TOR-T30.
**Touches:** `docs/research/genre-feel.md` (new), this file, its row in `docs/tickets/README.md`.
**Skills:** `design-lenses`, `mattpocock-skills:grilling` for the question round.

## Goal

The user wants the game closer to the hole kind of eat-and-grow game: things physically drawn in, so the player
must steer with care (the planning chat, 2026-12-10; TOR-Q25, TOR-Q26, TOR-Q27, TOR-Q30). Before any of it is
built, find out how such games do it and what of it fits this game's rules: a fixed-step sim with a test bot, no
physics engine, things as circles on the ground (`src/sim/sim.ts`).

Questions, each answered with sources and a label ([V], [S], [I], [C], NOT FOUND):

1. How things enter: what decides whether a thing goes in, how long it takes, what a too-big thing does.
2. What makes aim matter, and what keeps small things easy.
3. Obstacles: what blocks the player, and how a blocking thing is told from one that can be taken.
4. Grading a win: stars or grades, what they measure, what they are spent on.
5. The size-up moment: what happens on screen and in sound when the player grows.
6. Juice on every take: the list of cues (motion, particles, sound, shake, haptics) and which of them carry most.
7. How the player's own body moves: tilt, sway, lag, squash.

"Done" for the research: every question has an answer with at least two sources or is marked NOT FOUND, and the
known-gaps list is in the file. Market facts may name games as their sources do; no game is named as this
project's target (`AGENTS.md`, Safety).

## Done when

1. `docs/research/genre-feel.md` answers the seven questions with sources and labels, and ends with its known gaps.
2. A change list: for each of TOR-T19, TOR-T20, TOR-T23 and TOR-T30, what the research suggests, as candidates
   for that ticket's question round, each with its pillar and lens.
3. The four tickets' files point to the research file where their facts changed.

## User steps

A short question round at the start (what "closer to the genre" must and must not mean), and a read of the change
list at the end.

## Decisions

| Id | Decision |
|---|---|
| TOR-T16-Q1 | **The genre's games for this research** (the user's "C"): the hole kind (Hole.io, Donut County and the mobile level-based hole games after them), games where a beam or vacuum lifts things, and Katamari Damacy for the size-up moment and juice only. The research names them as sources; nothing names one as the project's target. No lens bites: a scope question. Not taken: the hole kind only; the hole and beam kinds without Katamari. |
| TOR-T16-Q2 | **Ideas past a decision are reported, marked** (the user's "A"): a genre idea that goes past TOR-Q25, Q26 or Q27 (a magnet upgrade, things that tip when bumped) goes into the change list marked "goes past a decision", for the build ticket's round to reopen if the user wants. Pillar 1; Schell #34 Skill, ch. 12. Not taken: leave such ideas out. |
| TOR-T16-Q3 | **Text sources and a short Hole.io round by the user** (the user's "B"): the readers read text (talks, postmortems, wikis, reviews, store pages, rebuild tutorials, labelled as such); the user plays Hole.io on the iPhone 13 for about 10 minutes with a checklist (`docs/sessions/TOR-T16-r1.md`), and the notes go in as a playtest source. Pillar 3; Fullerton ch. 11, "Is Your Game Accessible?". Not taken: text only, with timings left to TOR-T19 and TOR-T23. |
| TOR-T16-Q4 | **TOR-T20's candidate 4 struck** (the user's "A", the read of the change list): too-big things blocking other things too is marked struck in `docs/research/genre-feel.md`, not offered in TOR-T20's round. Pillar 2; Schell #33 Rules, ch. 12: a hidden rule the player cannot read off the screen. Not taken: keep it for TOR-T20's round. |
| TOR-T16-Q5 | **The other four "goes past a decision" candidates stay** (the user's "A"): TOR-T19's 3 (point of no return) and 8 (a pull upgrade, to the backlog unless pulled in), TOR-T23's 7 (people flee) and 9 (a glide on stop) are asked again in their tickets' rounds. Pillar 3; Schell #34 Skill, ch. 12. Not taken: strike TOR-T23's 9 now; strike another set. |
| TOR-T16-Q6 | **Nothing added to the change list** (the user's "A"): round 1's three findings are already in it (TOR-T19's 1, TOR-T20's 5, TOR-T23's 8). No lens bites: a scope question. Not taken: add candidates. |

## Handoff

Done in two chats. Nothing open here: the change list is in `docs/research/genre-feel.md`, "The change list",
read by the user (TOR-T16-Q4 to Q6: TOR-T20's candidate 4 struck, the rest stay candidates for each build
ticket's round). Next in the rules lane (TOR-Q31): TOR-T18, then TOR-T19, which this ticket unblocks.
**Model:** Opus, high effort. Next start line: `Read docs/tickets/TOR-T18-name-fiction-sources.md and do it.` (the coordinator
starts it).

## Run log

- **Chat 1 (2026-12-10), Opus 5.5, high effort**, in the worktree `claude/tor-t16-2fffcb` under the coordinator run
  (TOR-Q32). The worktree had been cut from d5de782, before the ticket existed; the branch had no commits of its
  own, so it was fast-forwarded to `main` (b56be7d) before any work.
  - Question round: TOR-T16-Q1 to Q3.
  - Round 1's checklist (`docs/sessions/TOR-T16-r1.md`, Hole.io on the iPhone): two round checks, 10 and 4
    found, all 14 fixed; never-words 0 hits on the checklist, 1 on its fail case.
  - Three readers (hole games 134,099 tokens; beam games and rebuilds 138,541; size-up, juice, stars, craft
    motion 109,949); two round-checkers (57,494; 45,610); two fetch checks of quotes (58,075; 60,150).
  - Checked by this chat: the three.js and Godot rebuilds' code (4 files) and three PDFs read; 32 quotes on 11
    pages fetched again word for word; all held. Schell #64 read in the book.
  - `docs/research/genre-feel.md` written with the change list; the four tickets point to it (Done when 1 to 3
    met, round 1's notes still to come).
  - Round 1 back (all rows); the research and the change list updated from it (3 candidates added). Chat stopped
    at the quiet zone, 273k, before the user's read of the change list.
- **Chat 2 (2026-12-10), Opus 5.5, high effort**, in the worktree `claude/tor-t16-c2-ae4b03`, cut from chat 1's
  branch at d7d9ffd (HEAD was already there; no fast-forward), under the coordinator run (TOR-Q32).
  - The user's read of the change list, one round of three questions, all answered as recommended: TOR-T16-Q4
    (TOR-T20's candidate 4 struck, marked struck in the research file), Q5 (the other four "goes past a decision"
    candidates stay), Q6 (nothing added).
  - **Close:** row `done`; `usage.py table --write --metrics metrics.md`; the Durations line rewritten from that
    table; the file moved to `closed/` and the research file's path to it fixed. Docs only: no fresh read (the
    code profile). The table labels the coordinator's chat (e6d1a4ec, its first prompt `/coordinator TOR-T16
    ...`) as TOR-T16; it is left out of the sizes below and counted in the Durations line as the table has it.
  - **Rebase onto `main`** (after TOR-T17's merge, TOR-Q33): the index rows kept from each side; `metrics.md` and
    the Durations line taken from `main`, then the table re-run (68 chats) and the line rewritten from it (63
    ticket chats, median 27, longest 152).
- **Size:** chat 1 peak context 281k, 41 wall minutes (12 model, 7 tools, 21 user), $12.20; chat 2 peak 116k and
  5 wall minutes at the table's run, $0.85 (`metrics.md`, usage.py, at the close). Helpers' tokens: chat 1's
  line above.
