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
| TOR-T34-Q1 | 2026-12-12. **A replay does not move the race** (the user: "B"): the race counts the level home's Play starts, the newest open one (level 20 again once all are won); a level won before and below the newest open one is a replay, and its win, loss, quit or restart is no turn and opens no race. Pillar 4; Sellers ch. 7, "Three Kinds of Gameplay Loops" (a dominant strategy: level 1 again and again wins a race); Schell #34 Skill, ch. 12. Not taken: (a) a replay counts as any level (round 1's level 2 did), (c) only a replay's win counts. |
| TOR-T34-Q2 | 2026-12-12. **A replay pays only what its pay beats the level's best by; the best kept is the pay before the ad; the ad doubles what is paid now; with nothing to pay the ad's button is not shown** (the user: "agreed"). The card reads "This run", "Best before" and "Pay +N" (sheet 1, row 2, first card). So a level never pays more in all than its best run, twice that with ads, and the price table stands. Pillar 4; Schell #35 Expected Value, ch. 12; Fullerton ch. 3, "Rules". Not taken: the doubled pay kept as the best. |
| TOR-T34-Q3 | 2026-12-12. **"Play again" is a quiet button between the ad and the main button on every win card** (the user: "A"); a race's screen or results that the win opens come first, and their button then starts the same level. Pillar 3; Fullerton ch. 11 (a fresh tester's report stands); Schell #66 Channels and Dimensions, ch. 15. Not taken: (b) a round button by home with a new icon, (c) only in the chooser. |
| TOR-T34-Q4 | 2026-12-12. **Restart beside Home in the pause; once the clock has started it is a lost level for the race, as Home is (TOR-T25-Q3), and before it free; in a replay it costs nothing** (the user: "A"). Added by the user, read back and confirmed ("Yes, that"): while a race runs and the level counts, a tap on Restart or Home first shows a warning that it counts as a lost level in the race, with the action and Cancel and a "Don't ask again" tick, which the save keeps; once ticked the pause goes straight on. Pillar 3; Sellers ch. 7 (a loop the player could dodge); Schell #95½ Cheatability, ch. 24. Not taken: (b) a free restart. |
| TOR-T34-Q5 | 2026-12-12. **After a replay's win the card's main button is "Levels", back to the chooser** (the user: "A"); a first win keeps "Next level" or "Continue". Pillar 4; Sellers ch. 4, "Making Intentional Choices". Not taken: (b) the next level in order, (c) the newest open level. |
| TOR-T34-Q6 | 2026-12-12. **On a win card with fewer than 3 stars a line under the pay: "3 stars: win within N s. Speed and Start size get you there faster."** (the user: "A"; sheet 1, row 2, second card). Pillar 2; Schell #33 Rules, ch. 12; Schell #66 Channels and Dimensions, ch. 15. Not taken: (b) the Upgrades screen's line, (c) both, (d) neither. |
| TOR-T34-Q7 | 2026-12-12. **Home opens the chooser by a fourth tile, "Levels", with a star** (the user: "Entry 1"); the tiles are 86 px wide. Pillar 2; Schell #61 Virtual Interface, ch. 15; Rogers lvl 8, HUD placement. Not taken: entry 2 (the level's line as a button), D (arrows on home, no chooser). |
| TOR-T34-Q8 | 2026-12-12. **The chooser is look A: all 20 levels in a grid, 4 across, on one screen** (the user: "A"): each open level's tile has its number and its best stars, the newest open one a gold ring, the locked ones dimmed with a lock; a tap on an open tile plays it. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Rogers lvl 8, "Icons". Not taken: B (a list with the orders), C (a trail over the farm). |

## Handoff

**Done (chat 1):** the round, TOR-T34-Q1 to Q8 above; the sheet `art/sheets/TOR-T34-sheet1.html` (its picture
`TOR-T34-sheet1.jpg`; `TOR-T34-sheet1.ts` holds the picked pieces: `chooserA`, `replayPay()`, `playAgain`, the pause's
two buttons and the stand-in arrow `AGAIN`). Nothing built. The ticket's facts were checked against the code: all hold.

**Left, in order (chat 2 builds, its round may run in chat 3):**

1. `src/meta/save.ts`: `Progress` gets `bestPay: number[]` (the best pay before the ad, index level - 1, 0 not won) and
   `warnRace: boolean` (true; Q4's tick sets false). `readProgress`: whole numbers from 0, no longer than the stars'
   list; absent, `paceIncomes()[i]` for each level with stars (as the old save's credits are paid). `winLevel` returns
   the `Pay` with `best` and `paid`: `paid = max(0, total - best)` into the credits, the best kept. New
   `countsInRace(p, level, last)`: false only for a level with stars below `p.unlocked` (level 20 counts again once all
   are won; a never-won level a `?level=N` link opens counts, as the checks need). Tests first, each case shown to fail
   on the old code before it passes (SU-T20): level 2 left 17 pays 104; left 23: total 116, best 104, paid 12 (pass
   case); left 14: 98, best 116, paid 0, credits unchanged (fail case); `bestPay` then `[0, 116]`; left 0 pays 0; an
   old save `stars [3,1]` gets `paceIncomes().slice(0, 2)`; `bestPay [90,"x",-4,7]` with unlocked 3 reads `[90, 0, 0]`;
   `countsInRace` on the newest level true, on a won one false, on 20 with all won true. `save.test.ts`'s deepEquals
   gain `bestPay` and `warnRace`; its "a level won again pays again" becomes "pays 40".
2. `src/main.ts`: at `play()`, `counts = countsInRace(...)`; `raceAfterLevel` and `leaveLevel` skip the race when
   not. `wonPay` carries `paid`: the ad adds `paid` (doubles the gain); no ad button when `paid` is 0. An `againAfter`
   flag set by the card's new Play again (then `goOn()`): `showRace` names its button "Play again", `playNext` plays the
   same level (no Upgrades offer); after a replay's win the main button is "Levels" and opens the chooser (Q5), also
   from the Upgrades screen's button.
3. `src/ui/hud.ts`: `showWon` with the replay's rows "This run", "Best before", "Pay +N" (sheet's `replayPay`); the
   quiet "Play again" (id `card-again`) between the ad and the main button; under the pay, with fewer than 3 stars,
   "3 stars: win within N s. Speed and Start size get you there faster." (N from `STAR_TIMES`; the second sentence
   left out when both are at the top); `showDoubled` doubles the replay's Pay.
4. New `src/ui/levels.ts`: the grid of sheet `chooserA` (tiles 82 x 92 `smallPanel`, the number and a `StarRow`, the
   newest open one a gold ring, locked ones dimmed with the kit's `lock.webp`, a tap on an open tile plays it); a top
   bar mode `levels` (close to home). `home.ts`: a fourth tile "Levels" with a star (id `levels`), the tiles 86 px.
5. `src/platform/pause.ts`: Restart beside Home (id `pause-restart`, the sheet's arrow as the icon's stand-in); the note
   "Leaving or restarting counts as a lost level."; Restart does `leaveLevel`'s race part, then plays the same level.
6. Q4's warning: with a race running, the level counting, the clock started, no ad's 15 s and `warnRace`, a tap on
   Restart or Home shows a box in the pause: "This counts as a lost level in the race.", the action, Cancel, a "Don't
   ask again" tick (saved). Its taps stop at the box (the overlay resumes on any tap).
7. The test hook: state and point ids for the chooser, `card-again`, `pause-restart`, the warning's buttons, `bestPay`.
8. `tools/play_check.json`: rows for the chooser, a replay's pay (a seeded save with `bestPay`), Play again, Restart with
   and without the warning, a replay that moves no race; each shown to fail on the old code (a scratch worktree of
   56648be, never a stash). Old rows count buttons: home 7 becomes 8, the win card 4 becomes 5.
9. `docs/design/rules.md` sections 4, 6, 7, 8; the new words to `docs/research/name-and-sources.md`, section 2's
   list (not in Touches: say so in the run log).
10. The phone round (`guided-session`, checked by `round-checker`), the read of the diff (`checker`), the close.

**Gotchas:** TOR-T14 runs beside this ticket in a worktree (TOR-Q58): leave `src/view/`, `tools/README.md` and
`docs/design/backlog.md` alone; run only this ticket's tests, the coordinator runs the full check; commit by path. A
sheet outside `#app` needs `.phone button { position: relative }` (the pill's plate). Size: 2 chats [I] looks like 3.

**Start line:** **Model:** Opus, high effort. `Read docs/tickets/TOR-T34-replay.md and do it.`

## Run log

- Chat 1 (2026-12-12): checked the ticket's facts against the code (all hold); built sheet 1 from the game's own screen classes and checked it by its headless shot; the round, Q1 to Q8, with Q4's addition read back and confirmed; stopped at the quiet zone (261k) before the build. Peak context about 270k; no helpers.
