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

## Handoff

Chat 1 stopped at the quiet zone (273k). Done: the question round (TOR-T16-Q1 to Q3), round 1 (the user's
Hole.io play, `docs/sessions/TOR-T16-r1.md`, all rows back), `docs/research/genre-feel.md` with its change list
and known gaps, the four tickets' pointers. Done when 1 to 3 are met. Left:

1. **The user's read of the change list** (User steps): show `docs/research/genre-feel.md`, "The change list",
   ticket by ticket (TOR-T19 8, TOR-T20 5, TOR-T23 9, TOR-T30 5 candidates; 5 marked "goes past a decision").
   Log what the user says in the run log; a candidate the user strikes is marked struck in the file, not deleted.
   The candidates stay candidates: each build ticket's own round decides.
2. **The close** (the tickets README, rule 6): row `done` with the ids; the run log's chat line with peak context
   and work minutes from `python "$HOME/.claude/setup/tools/usage.py" table --write --metrics metrics.md` (the
   worktree's own file, TOR-Q33); the Coordinator list's Durations line in `AGENTS.md` rewritten from that table;
   `git mv` to `closed/` and every path to it fixed (TOR-T19, T20, T23, T30 do not link it; the index row does);
   commit by path. No read of the diff (docs only, the code profile).
3. **Not this ticket's files, for the coordinator** (Notes are not this chat's to write): no Safari on iOS can
   vibrate (caniuse), which bears on TOR-T18's vibration check and TOR-T26's haptics; Hole.io's level mode has no
   stars (round 1).

Gotchas: the worktree was cut from d5de782 and fast-forwarded to `main` b56be7d; the coordinator rebases it.
Round 1's screenshots stay out of git (another company's art and name). Studio names are kept out of every file.

**Model:** Opus, high effort.

```
Read docs/tickets/TOR-T16-genre-feel-research.md from the top to the end of its Handoff and do what is left.
```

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
