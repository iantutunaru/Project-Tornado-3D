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

## Run log
