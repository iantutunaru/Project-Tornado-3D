# TOR-T02 Question round: vision, theme, rules, fail rule, the event's open points, the meta

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** TOR-T01 (done). **Settles:** the vision (pillars, target player), the theme (tornado or the UFO
beam), the core rules the grey box builds (controls, camera, what ends a level, the fail rule, growth, goals,
levels), the event's open points (the brief's "refine" list), the A/B setting, and the meta's shape; where the
design docs live; which tickets come next.
**Touches:** this file, its row in `docs/tickets/README.md`, `docs/design/` (new: `vision.md`, `rules.md`,
`backlog.md`), `AGENTS.md` (the Game design list's Vision, Rules, Data and Backlog lines),
`docs/decisions/process.md` (project-wide lines), and new ticket files for the next tickets if Q13 says so.
**Skills:** `mattpocock-skills:grilling`, `design-lenses`.

## Goal

Settle, in question rounds, everything the brief marks "refine" for the game and the event, so the grey box can be
built on decided rules: the vision first (`AGENTS.md` lists `Vision: none yet`, and `design-lenses` judges every
mechanic against the pillars), then the theme, the rules, the event and the meta. Each answer is a hypothesis for
the grey box to test where play can test it (the fail rule with a bot first: the brief, "Levels", from game 1).

## Facts checked when this ticket was written (2026-12-07)

- `AGENTS.md`'s Game design list says `none yet` for Vision, Rules, Data, Backlog, Playtests and the rest; only
  Builds, Engine (Three.js r187, TOR-Q14), Frame budget and Frame tools are filled.
- The user's theme idea (tickets index Notes, from TOR-T01's phone round): flip the cone into a UFO's beam, same
  mechanics, a comedy about aliens collecting humans like collectible cards; the tornado may read as insensitive.
- Synty people on the disk: the Farm pack has six rigged characters (`FBX/Characters/`: five farmers and
  `SK_Chr_Scarecrow_01`); `POLYGON_Mini_City_Characters_SourceFiles_v3` has 37 (`MiniCharacter_*`). No farm
  animals in any pack on the disk (a name search for cow, sheep, pig, goat, duck, animal over every FBX found only
  props and a butcher). The Farm pack's 488 FBX entries are mostly props (341), environment (67), buildings (17)
  and vehicles (11).
- Sushi Parade's design files are the model for the docs: `docs/design/vision.md` (pitch, four pillars, target
  player and session, out of scope), `rules.md` (board, loop, levels, meta, screens, juice, analytics),
  `backlog.md`; its prices come from a price table a probe prints (`src/meta/economy.ts`, SB-T08-Q15).
- The brief's reuse files exist in `..\Project Sushi Belt\src`: `core/`, `meta/` (economy, save, progress),
  `analytics/`, `platform/pause.ts`, `audio/haptics.ts`, `fx/motion.ts`. The grey box reads each before copying.

## Questions for the first round (each with a recommendation)

Asked in the chat by the grilling format; the round is copied into the run log with the answers. Round 1 holds
the whole frontier; questions that hang on its answers (a collection screen if the theme is the UFO, the item
lists per setting, the numbers) go to round 2.

1. Pillars and the target player. 2. Theme. 3. Controls and camera. 4. What ends a level, and the fail rule.
5. Growth. 6. Goal types and the first level. 7. Levels and settings. 8. How the rivals move. 9. The race's shape.
10. Where the event shows, and the prize ladder. 11. The A/B setting. 12. The meta. 13. Where the design lives,
and the next tickets.

## Done when

1. Every question of every round is answered, each answer logged as `TOR-T02-Qn` below; project-wide ones also as
   `TOR-Qnn` in `docs/decisions/process.md`. An answer that fits two readings is read back before it is used.
2. `docs/design/vision.md`, `rules.md` and `backlog.md` written from the answers; `AGENTS.md`'s Vision, Rules, Data
   and Backlog lines name them.
3. The frontier is empty and the user confirms the shared understanding.
4. The next tickets written if Q13 says so, their rows in the index.
5. Close by the ticket rules (docs only: no fresh read of a diff, SU-T19), the usage table, the hand-over.

## User steps

- Answer the question rounds.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
