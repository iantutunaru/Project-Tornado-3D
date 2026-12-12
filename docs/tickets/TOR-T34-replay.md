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
| TOR-T34-Q12 | 2026-12-12. **No cat on the win card; the fail card keeps it** (the user: "A", from round 1's R1: "crowded, let's remove cat's portrait from the winning screen"). Changes TOR-T03-Q1 for the win card: the cat stays in the dome, on the fail card and big on home. Pillar 2; Sellers ch. 8, "Providing Feedback" (an overloaded screen: cut parts). Not taken: (b) off both cards, (c) a smaller cat. |
| TOR-T34-Q13 | 2026-12-12. **After a replay's win the main button is "Next level" ("Continue" when the Upgrades screen opens first) when the level after it is not won yet, and plays it; otherwise "Levels"** (the user: "A", from round 1's R4, read back). Changes TOR-T34-Q5. Pillar 4; Sellers ch. 4, "Making Intentional Choices". Not taken: (b) Next level to the newest open level after every replay. |
| TOR-T34-Q14 | 2026-12-12. **Nothing paid, no coins fly** (the user: "A", from round 1's R4: "+0, however animation of coins still played"); fixed in this ticket. Pillar 2; Schell #62 Transparency, ch. 15. Not taken: (b) the backlog. |
| TOR-T34-Q15 | 2026-12-12. **The win card's ad button reads "2x credits (ad)"** (the user: "A", from round 2's R1: "ad could just say "2x credits (ad)"?"); it was "Double your pay (ad)" (TOR-T25-Q18). Shorter, and the same word for the money as the race's "+120 credits" and the shop. Pillar 2; Rogers lvl 8 (players at play skip text); Schell #66 Channels and Dimensions, ch. 15. Not taken: (b) keep the old words, (c) the backlog. |
| TOR-T34-Q16 | 2026-12-12. **Round 2 stands as the phone round; no round 3** (the user: "A"): R4's Next level after a replay and R5's tick before Cancel were not reached on the phone (the order played differed, `docs/sessions/TOR-T34-r2.md`, Results), and the play check's rows for both, shown to fail first, cover them. A purely technical question: no lens bites. Not taken: (b) a short round 3 in a fifth chat. |

## Handoff

**Done (chats 1 to 3):** the round and the build (Q1 to Q8); round 1 on the iPhone 13 (`docs/sessions/TOR-T34-r1.md`,
Results: every row passed); Q9 to Q14 from the read of the diff and round 1, all built with play check rows shown to fail
first. Done when 1 to 4 are met; 5 needs round 2; 6 needs the read of the diff.

**Left, in order (chat 4):**

1. The race's screen after a win no longer puts its button on the card's spot (TOR-T03-Q11): with no cat (Q12) the win
   card's button stands at 195,577 (390x844) and the race's at 195,580, as the race's box (`min-height: calc(var(--race-tall)
   + 52px)`, `src/race/race.css`) is now taller than the card by its own content. The full play check on the Q12 to Q14 build
   (HEAD): 161 of 163; the card's row re-measured to 577 (it stands alone, in the middle); the race's row ("its button on the
   card's spot", 577) fails by those 3 px. Make the two meet (a taller card, or the race's box laid out from the button), with
   the row unchanged; then the full play check again.
2. Round 2 on the phone (`guided-session`, `docs/sessions/TOR-T34-r2.md`, the round-checker before it reaches the user),
   short: the win card with no cat (Q12); a replay at Pay +0 with no coins flying (Q14); a replay of the level just below
   the newest open one, whose button reads "Next level" and plays it (Q13); a Restart after ticking "Don't ask again" on
   a level that counts, with no warning (round 1's R8 never showed this on the phone, Results); the tick with Cancel kept
   off (Q11). Q10 (a Restart that ends the race goes home) needs a race one turn from its end: the play check covers it,
   so a phone row only if a seeded save is easy. Then record the results and run log.
3. The read of the diff (`checker`, SU-T19): `git diff dcbc900..HEAD` to the scratch folder, with this ticket. Chat 3's
   read covered `dcbc900..1fbc7b3`; tell the checker its findings 1 to 4 are fixed (Q10, Q11, the play check rows of
   `7d5f376`) and that the rest is new.
4. The close: run log, the index row, `metrics.md` (`usage.py table --write`), the ticket to `closed/`.

**Gotchas:** the round 1 events file read per row is `docs/sessions/events/2026-12-12T00-33-07_t34-1a_iOS-Safari-27.2.json`;
the user played R6 to R8 on levels 2 to 4, not only level 2. Test hook fields added in chat 3: `lvFrame` (the chooser
tile's frame size), `flights` (coin flights started on the page), `cardCat` (the cat shown on the card). A fail case for a
CSS or `topBar` change was a scratch worktree with the fix taken out, `npm ci`, a build and `vite preview` on a spare port
(4182, 4183); `git worktree remove` leaves the folder behind on Windows while a preview runs from it (stop the preview
first). The Restart arrow is still the stand-in SVG (TOR-T33 can paint it). TOR-T14 runs beside this ticket in a worktree:
leave `src/view/`, `tools/README.md` and `docs/design/backlog.md` alone; commit by path.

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
- Chat 3 (2026-12-12): ticket tests 6 of 6, price table PASS, the full play check 153 of 153 on 1fbc7b3's build. The read
  of the diff (`checker`, 103k tokens, `dcbc900..1fbc7b3`): 4 findings, all true; 2 fixed here (play check rows for a
  replay's Home and for Restart before the clock with the warning on, `7d5f376`: 20 of 22 fail on a build with those gates
  broken, 11 of 11 pass), 2 passed on to the user and built (Q10, Q11). The round-checker (160k): 4 found, 4 fixed (the
  chooser's tiles showed only the top left of their frame, `9329560`; R3, R4, R8 wording); second run (123k): 2 found, 2
  fixed (counts in the checklist, the message), 156 of 156 on 9329560's build. Round 1 on the iPhone 13: every row passed;
  the user's notes became Q12 to Q14. The user answered Q9 to Q14; built in `e9175c6` and the next commit, each with play
  check rows that fail on the build before (Q10: screen is play; Q11: warnRace is false; Q13: mainWords is Levels) or on a
  scratch build with the fix taken out (Q12: cardCat is true; Q14: flights is 1). The full play check on that build: 161
  of 163, the race's button 3 px under the card's (hand-over item 1). Stopped past the quiet zone (272k): that, round 2,
  the read of the diff and the close go to chat 4.
