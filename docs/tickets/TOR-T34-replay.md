# TOR-T34 Replay: restart, a level chooser and the pay for a replay

**Model:** Opus, high effort. **Size:** 2 chats [I] (a question round with the chooser's sheet and the build; the
phone round, the read of the diff and the close).
**Depends on:** TOR-T30 (the stars, the best kept per level). **Settles:** a way back to a level for more stars, which
TOR-T30's round 1 found missing (TOR-T30-Q11).
**Touches:** `src/main.ts`, `src/ui/` (home, the win card, the pause's buttons in `src/platform/pause.ts`),
`src/meta/` (the save: the best pay per level; the replay's pay in `economy.ts`), `tools/play_check.json`,
`docs/design/rules.md`, `art/sheets/`, `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares
`src/meta/` and `src/ui/` with TOR-T27 and TOR-T33, so it never runs beside one of them.
**Skills:** `design-lenses`, `guided-session`, `mattpocock-skills:grilling`, `browser-game-kit`.

## Goal

The user, in TOR-T30's phone round (2026-12-12, `docs/sessions/TOR-T30-r1.md`, Results): "no restart level option
available either at pause menu or after passing the level"; "no level choser in the game, so it's impossible to replay
old levels for more stars"; "replaying old levels should only give credits for the difference between new score and old
score if the new score is higher"; and that more stars after upgrades "should be explained better to the player". The
3-star time is a practised pace (TOR-T30-Q4, kept by Q10): a first try seldom gets it, so the third star needs a way back.

## Facts checked when this ticket was written (2026-12-12)

- The pause resumes on a tap anywhere and has one button, Home (TOR-T25-Q3, `src/platform/pause.ts`): leaving once the clock has started is a lost level and the race's rivals take
  their turn (`leaveLevel()` in `src/main.ts`).
- The win card has the next step's button and the x2 ad; a lost level's card has Retry and the "+15 s, keep going" ad.
- A level is replayed today only by a link (`?level=N`): round 1's level 2 again paid its full 104 credits and the race
  counted it as a win (`docs/sessions/events/2026-12-11T22-46-50_t30-1b_iOS-Safari-27.2.json`).
- A win pays `base + perLevel * (level - 1) + perSecond * seconds left`, the seconds rounded up (`winPay()` in `src/meta/economy.ts`); the x2 ad
  doubles it. The save keeps the best stars per level (`recordStars()`, `src/meta/stars.ts`), not the best pay.
- Home shows the next level's name and the stars' total beside it (`src/ui/home.ts`).
- The prices rest on a player who wins every level once, first try, with no ads (`docs/design/rules.md` section 6,
  `tools/price_table.ts`): a replay's pay must not let a player farm a level for upgrades.
- TOR-T16's research (`docs/research/genre-feel.md`, question 4): star gates bring replay grinding.

## Questions for the round

- Does a replay count in the race (round 1's did)?
- The x2 ad and the "gain only" pay: is the gain doubled, and is the best pay the doubled one?
- After a win: "Play again" on the card beside the next step, or only in the chooser?
- The restart in the pause: a lost try, as Home is (TOR-T25-Q3)?
- Where the line that upgrades bring stars shows (the Upgrades screen, a card with fewer than 3 stars).
- The chooser's look: a sheet of 2 to 4 options at phone size (the user's references first, SU-Q371: the Hole.io screens,
  ref-13 to ref-24, TOR-T24-Q7).

## Done when

1. Home opens a chooser that shows each level open with its best stars; a tap on a won level plays it.
2. Restart in the pause and after a win, as the round decides.
3. A replay pays only what its pay beats the level's best by: a test with a pass case (a better replay pays the
   difference) and a fail case (a slower one pays nothing); the price batch still passes (`tools/price_table.ts`).
4. The play check covers the chooser, the restarts and a replay's pay, each new row shown to fail before the change.
5. The user has used it on the iPhone 13; the round's rows recorded.
6. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round with the chooser's sheet; one phone round.

## Decisions

| Id | Decision |
|---|---|

## Run log
