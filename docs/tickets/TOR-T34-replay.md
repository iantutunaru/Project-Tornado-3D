# TOR-T34 Replay: restart, a level chooser and the pay for a replay

**Model:** Opus, high effort. **Size:** 2 chats [I]; 3 (chat 1 the round, chat 2 the build past the quiet zone; chat 3 the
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
| TOR-T34-Q9 | 2026-12-12. **Level 20's first win keeps "Levels" as the card's main button** (the user: "Levels"; chat 3, the reading chat 2 left open): the quiet "Play again" above it already offers the level again, and after the last level the stars still missing are in the chooser. Pillar 4; Sellers ch. 4, "Making Intentional Choices"; Schell #66 Channels and Dimensions, ch. 15. Not taken: the old "Play again" as the main button. |
| TOR-T34-Q10 | 2026-12-12. **A Restart whose lost level ends the race goes home, where the results show, as Home does** (the user: "A"; found by the read of the diff: the level started over and the results waited for the next visit home). Pillar 4; Sellers ch. 8, "Providing Feedback". Not taken: (b) the results over the level, then the restart; (c) as built. |
| TOR-T34-Q11 | 2026-12-12. **The warning's "Don't ask again" tick is kept only when the player goes ahead (Restart or Home); with Cancel it is dropped** (the user: "A"; found by the read of the diff). Pillar 3; Schell #62 Transparency, ch. 15. Not taken: (b) kept with any button, as built. |

## Handoff

**Done (chats 1 and 2):** the round, TOR-T34-Q1 to Q8; the build in `11049df` (the code) and the next commit (the play
check's rows, `docs/design/rules.md` sections 4, 6, 7, 8, the words in `docs/research/name-and-sources.md` section 2).
Done when 1 to 4 are met (Run log, chat 2); 5 and the read of the diff in 6 are left.

**Left, in order (chat 3):**

1. The phone round (`guided-session`, its checklist checked by `round-checker` before it reaches the user), on the
   production build on the preview server (`docs/sessions.md`, "On a phone"), the iPhone 13 in Safari: home's four tiles
   and the chooser (look A, a locked tile takes no tap); a replay that beats its best ("This run", "Best before",
   "Pay +N", the ad doubling only the gain) and one short of it (Pay +0, no ad); the stars' line on a card with fewer
   than 3 stars; Play again on a first win (the race's screen first, its button "Play again"); after a replay's win
   "Levels" back to the chooser; the pause's Restart and Home side by side, the warning with Cancel and the tick, Restart
   before the clock free; a replay that moves no race. A seeded save for the round is the play check's
   `store()` in its TOR-T34 runs (unlocked 5, stars 3,1,2,2, best pay 70,104,110,120, a race running).
2. One reading to put to the user in that round, not yet asked (the chat was past its quiet zone): level 20's first win
   now has "Levels" as its main button, since the quiet "Play again" over it would repeat the old main button's words
   ("Play again" after the last level); Q5 named only a replay's win. `toLevels()` in `src/main.ts`; rules.md section 8
   says so. If the user wants the old button back, drop `sim.row.id >= LEVELS.length` from `toLevels()`.
3. The read of the diff (`checker`, SU-T19): `git diff dcbc900..HEAD` to the scratch folder, with this ticket.
4. The close: run log, the index row, `metrics.md` (`usage.py table --write`), the ticket to `closed/`.

**Gotchas:** the Restart's arrow is the sheet's stand-in SVG (`AGAIN` in `src/platform/pause.ts`), not a kit icon: TOR-T33
(the art wherever a placeholder is left) can paint it. `mainWords` in the test hook reads the topmost main button's
words. The middle bot wins level 2 with 3 stars at 1/1/0, so the stars' line row uses the low bot on level 3 (14.8 s
against its 13 s). TOR-T14 runs beside this ticket in a worktree: leave `src/view/`, `tools/README.md` and
`docs/design/backlog.md` alone; commit by path.

**Start line:** **Model:** Opus, high effort. `Read docs/tickets/TOR-T34-replay.md and do it.`

## Run log

- Chat 1 (2026-12-12): checked the ticket's facts against the code (all hold); built sheet 1 from the game's own screen classes and checked it by its headless shot; the round, Q1 to Q8, with Q4's addition read back and confirmed; stopped at the quiet zone (261k) before the build. Peak context about 270k; no helpers.
- Chat 2 (2026-12-12): the build (Left 1 to 9 of chat 1's hand-over). `save.ts` tests written first and shown to fail on
  the old code (5 of 6; the untouched old-save test passed), then 6 of 6 (Done when 3: the better replay pays 12, the
  slower pays 0); `node tools/price_table.ts` PASS, exit 0. Looked at in the dev build at 390 x 664: home's four tiles,
  the chooser, a replay's card (+8 over 104), the pause's two buttons, the warning. The play check: four new runs (30
  rows) pass on the new build after two fixes of the rows themselves (the middle bot's level 2 win has 3 stars, so the
  line's row moved to the low bot on level 3, found by a `playOnce` probe); on the old code in a scratch worktree at
  dcbc900 (the same code as 56648be) 47 of 50 fail, the 3 that pass being a precondition row, a race row that the old
  run never reached a win for, and "no page errors". The full check then failed 16 old rows, each from a decided
  change: home and the win card have one more button, the race run's card and race screen sit 32 px lower with Play
  again, Home in a running race warns first (the meta run taps through it), and the race run's reload of level 1 after
  winning it is now a replay that moves no race (it reloads level 2). Old run 17's storage became unlocked 1 for the
  same reason. `docs/research/name-and-sources.md` section 2 gained the new words: not in the ticket's Touches. Past the
  quiet zone at 265k: the phone round, the read and the close go to chat 3. No helpers.
