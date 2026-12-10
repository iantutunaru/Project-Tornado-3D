# TOR-T22 The town: levels 11 to 20 in Mini City

**Model:** Opus, high effort. **Size:** 1 chat, the first only (how much of the Farm's art pipeline carries over
is not measured; this chat measures it and writes the Size of the rest).
**Depends on:** TOR-T17 (the town's patch design), TOR-T21 (the placement code), TOR-T12 (done: the models'
pipeline). **Settles:** the second setting: the town's kinds as models, its patches and ground, and ten level
rows, within the frame bar on the iPhone 13.
**Touches:** the town's own files: a town list in `tools/synty_models.json`, the town's kinds and rows
(`src/sim/kinds.ts`, `src/sim/levels.ts` rows 11 to 20), the town's patch templates in `src/sim/place.ts`, the
town's look in `src/view/` outside `scene.ts`, `art/sheets/`, `docs/design/rules.md`, `docs/sessions/`, this file,
its row in `docs/tickets/README.md`. It keeps to these (TOR-Q28: the Farm's look crept into other tickets' ground
and blocked them). It shares `tools/` and the models bundle with TOR-T14 and TOR-T20, so it never runs beside one
of them.
**Skills:** `frame-budget`, `browser-game-kit`, `design-lenses`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Levels 11 to 20 are a town built from POLYGON Mini City (TOR-T12-Q17, TOR-Q28), laid out by TOR-T17's rules for a
town. The first chat finds what carries over from the Farm (the bundle build, the atlas grade, the ground's
paint, the dressing and its thinning, the goal marker and the lift cue), puts the town's kinds on a sheet at game
size, and sizes the rest.

## Facts checked when this ticket was written (2026-12-10)

- The town's size ladder as decided (`docs/design/rules.md` section 3): bins and people; benches and signs; cars;
  small shops and houses; city hall or church.
- Mini City's people are chibi, so town cards look a different style from farm cards (TOR-T12-Q17).
- `src/sim/kinds.ts` holds the Farm's 13 kinds only; `LevelRow.setting` already allows `'city'`.
- The source packs are `POLYGON_Mini_City_SourceFiles_v2` and `POLYGON_Mini_City_Characters_SourceFiles_v3`
  (TOR-T12's ticket); Synty files stay out of git and out of every generative tool (`AGENTS.md`, Safety).
- The backlog's "a time of day per level" is offered to this ticket's question round.
- The clocks of rows 11 to 20 are fitted in TOR-T30.

## Done when (the first chat)

1. What carries over from the Farm is listed from the code, with what must be built new.
2. The town's kinds stand on a sheet at game size and the user has picked them.
3. One town level loads on the iPhone 13 and its frame rate is measured against the bar.
4. The Size of the rest is written here and in the index.

## User steps

A question round, the sheet's pick, one phone round.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
