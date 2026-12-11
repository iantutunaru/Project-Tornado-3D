# TOR-T22 Levels 11 to 20: ten more rural levels

**Model:** Opus, high effort. **Size:** 2 chats [I] (the round, the ten rows and a sheet of them from above; the phone
round, the read of the diff and the close). The same work on rows 1 to 10 ran past its first size twice (TOR-T10,
TOR-T21), so the first chat writes the Size again once its round is answered.
**Depends on:** TOR-T21 (the placement code, the row's `roads` and holdings). **Settles:** the demo's 20 levels, all farm
and rural land (TOR-Q49).
**Touches:** rows 11 to 20 in `src/sim/levels.ts`, `src/sim/farmMap.ts`, `src/sim/place.ts` and `src/sim/mapRules.ts` with their tests,
`src/sim/kinds.ts`, `tools/synty_models.json` (only if the round adds a model), the layout's view files outside `src/view/scene.ts`, the
comment and the fallback for levels past 10 in `src/meta/economy.ts`, `tools/row_search.ts`, `art/sheets/`, `docs/design/rules.md` (section 5),
`docs/sessions/`, this file, its row in `docs/tickets/README.md`. It never runs beside TOR-T14 (`tools/`, the models
bundle), TOR-T25 or TOR-T30 (`src/meta/`).
**Skills:** `design-lenses`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Ten more levels of farm country, made from what levels 1 to 10 already have: the models, the size ladder, the ground,
the dressing, TOR-T21's roads, plots and fields. The user's reason is time and resources (TOR-Q49), so a new art set is
out; what a level may add is this ticket's question round.

## For the question round

- **What keeps levels 11 to 20 fresh** on one setting (Schell #69 Interest Curve, ch. 16): other land (a village along
  a road, an orchard, woods, a pond farm), harder goal mixes, a time of day per level (the backlog), a model of the Farm
  pack not used yet. Each with its cost in chats.
- **The roles of the ten** in the difficulty's sawtooth (TOR-T06-Q2), and their landmarks.

## Facts checked when this ticket was rewritten (2026-12-11)

- `src/sim/levels.ts` holds rows 1 to 10; `LevelRow.setting` allows `'city'`, which no row uses.
- `src/meta/economy.ts`: "Levels 11 to 20 repeat level 10 until the city's rows exist."
- The Farm's 13 kinds are in `tools/synty_models.json`. Its lists also hold water tower, barn and silo variants
  and a garage from the sheets; which of them the game draws was not checked.
- The rules of play hold here too: goals in sight, the landmark up the screen, small things near the start (TOR-T06,
  TOR-T08, TOR-T10), and TOR-T21-Q1 to Q6.
- The clocks of rows 11 to 20 are fitted in TOR-T30.
- From TOR-T21's close: `place.test.ts` runs the map's rules (`src/sim/mapRules.ts`) on every row of the table, so new rows are checked as they are
  added; a row whose holding would run big to small, or whose windbreak would land on a road or past the edge, is refused ("no room for").

## Done when

1. Rows 11 to 20 are in the table, and each passes the same placement, overlap and sight tests as rows 1 to 10 (the
   pass case); a row broken on purpose in a scratch copy fails them (the fail case).
2. A sheet shows the ten from above beside levels 1 to 10, and the user has picked.
3. The test bots win levels 11 to 20 with `&noclock`; the frame bar holds on the iPhone 13 on the heaviest of them.
4. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round, the sheet's pick, one phone round.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log

- **Rewritten on 2026-12-11** by the coordinator from the town's ticket (TOR-Q28 to TOR-Q49); the town's text is in git
  at `b555a25`, `docs/tickets/TOR-T22-town.md`.
