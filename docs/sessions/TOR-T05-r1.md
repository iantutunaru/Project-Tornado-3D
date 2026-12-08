# TOR-T05 round 1: the Saucer Race on the game's page, on the PC (~12 min, Chrome)

## Why

The race against 4 simulated rivals is now on the game's page, in the look picked from the sheet (TOR-T05-Q15 to
Q22). When you win a level the race opens; each finished level, won or lost, the card shows the climb: your saucer
steps up first on a win, then each rival steps up ("+1") or misses. Home has a race card under Play that opens the
race panel. When someone reaches 5 wins, or the 24 hours run out, the results show your place as a medal with a
prize in credits, and one button opens the next race. This round checks that it all works and reads as meant.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- Chrome on the PC: a new **Incognito window** (Ctrl+Shift+N), so the game starts as a first visit. Every row runs in
  this one window.
- Open `http://localhost:4180/?round=t05r1&ab=A`
- At the bottom left, small white text reads `t05r1 · ...`. `NOT SENT` anywhere in it: tell the chat at once.
- The game opens on level 1 with the title. You steer with the mouse: hold the left button and drag.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Win level 1. Read the card that comes up. | Does the card show "The Saucer Race starts now" with five columns at 0/5 and the line "Your 4 rivals are simulated." (`yes`), or what is missing or unclear? |
| R2 | Click **Next level** and win level 2. Watch the five columns on the card: your saucer (cyan, "You") steps up first, then each rival in turn. | Does the turn, about 2 s, feel `ok` or `slow`? |
| R3 | Fail a level on purpose: click **Next level**, steer a little to start the clock, then let it run out. | Does the "Time's up" card show the five columns, your saucer staying put and the rivals moving (`yes`), or not? |
| R4 | This fail card cannot show a miss yet (every rival steps up on its first two turns). From your next finished level on (in R6), watch for a rival showing "miss" instead of "+1". | Does "miss" read as that rival's miss (`yes`), or as yours? `none seen` if no rival missed. |
| R5 | Press **F5** to reload. Home opens with a dark card under Play: the race's name, your place, your wins and a countdown. Click that card, read the panel, then click **Close**. | Would that card make a first-time player want to tap it (`yes`, `no`, or what would)? Did the panel open and close? |
| R6 | Click **Play** and keep playing (Next level, or Retry after a fail) until someone reaches 5 wins, usually 3 to 5 levels. After the last turn plays, the results replace the card. | Your place and the prize it showed (e.g. `2nd, +90`). Did its button take you straight into a level (`yes`): the next one after a win, the same one after a fail? |
| R7 | In the same window open `http://localhost:4180/?round=t05r1&test&raceshift=24` (it moves the race's clock 24 hours on). The race you are in now opened at R6's button with everyone at 0, so it shows 1st with a prize: that is expected here (ties go to you). Then close the Incognito window. | Does home show the results at once ("Race over"), and does its button leave you on home with a new race card (`yes`)? |
| R8 | Anything | Anything odd: text that does not fit, a button that did nothing, the strip covering something, `NOT SENT`. |

Reply in one line, e.g. `R1 yes · R2 ok · R3 yes · R4 yes · R5 yes, opened · R6 2nd, +90, yes · R7 yes · R8 nothing`.

## Results (2026-12-08, the user's reply; events in `docs/sessions/events/2026-12-08T18-0*_t05r1_*.json`)

| Row | Came back | What it settles |
|---|---|---|
| R1 | yes | The opening win's card reads as meant (TOR-T05-Q21, Q22). |
| R2 | ok | The turn of about 2 s is not slow. |
| R3 | yes | The fail card's climb reads as meant (TOR-T05-Q19). |
| R4 | yes | "miss" reads as the rival's. The log shows misses on the level 4 card (rivals 2,3,3,2 to 2,4,4,2). |
| R5 | yes | Home's card draws a tap; the panel opens and closes (TOR-T05-Q15). |
| R6 | 2nd (+90), yes | The race ended on level 5's card at 4 wins against Kora's 5. The results paid 90 (`race_prize`), race 2 opened at the button and level 6 started (TOR-T05-Q20). |
| R7 | no: not a fail of the game | Not done as written. The link opened was `...&raceshift=24,` with a trailing comma, copied from the chat's message, where a comma followed the link. `Number("24,")` is NaN, so the shift was 0. The screenshot shows race 2 at 23h 58m left, and the load's events hold no `race_end`. Race 2's window had ended by 1 minute on the shifted clock (opened 18:06:55, the load at 18:07:58 plus 24 h), so the right link would have shown the results. Redone the same evening (below). The page went on to level 7; nothing else was odd there. |
| R8 | no | Nothing odd. |
| R7 again | yes, new race card | A new Incognito window, `?round=t05r1r7&ab=A`, levels 1 and 2 won, then the clean `raceshift=24` link. Home showed "Race over" at once: 1st, +120 credits, "Collect 120 and race again" (the user's screenshot; the log: `race_end`, reason `time`, the player at 1 win tied with four rivals at 1). The button left home with a new race card (the user's word; the page had not yet sent the events after the tap). Settles TOR-T05-Q20's home branch. |

Every row passed. Seen again in R7: a player at 1 win takes 1st on time against rivals tied at 1, the design point that opens chat 4.

## Automatic (done)

- The build: commit fc44598 (`npm run build`), on the preview server `tor-preview` (port 4180).
- Tests: `npm test` 104 of 104, among them the race's 13 rule tests and the import test (unchanged), and new tests for
  the race's table from a bite batch, the prizes (the cheapest next upgrade price, half, a quarter, rounded to 10) and
  the price plan with a bonus; each new test failed on a scratch copy with its rule broken.
- `play_check.mjs` with `tools/play_check.json`: all 40 passed, among them the race's two new runs (16 checks: the race
  opening on level 1's card, a fail's turn on the fail card, home's card and panel, the results by time on home and
  Race again staying there, the race ending on a card with the results after the final turn, the prize paid into
  saved credits and on to the next level). Their fail case: on a scratch build with no climb after a played turn and
  no prize paid, the four checks those touch failed (the fail card's climb, the final turn's climb, the credits after
  Collect, the saved credits) and the rest passed.
- Checked by eye in the browser at 390 by 664: the opening card, a turn (your step at 0.3 s, the rivals at 0.55,
  0.93, 1.31 and 1.69 s), the fail card, home's card, the panel, the results for 1st (gold, +170) and 5th (grey,
  "Race again"); no console errors.
- Round check (`round-checker`, run 1: walked R1 to R7 in headless Chrome at 1366 x 657 on fc44598; npm test 104;
  play_check 40 of 40): 6 findings, 5 fixed in the rows (no miss possible on the first two cards, so the miss row now
  follows the fail; "2 to 4 levels"; the results' button after a fail goes to the same level; R7's 1st with a prize is
  expected; close the window after R7, since a later visit would show the shifted clock's "47h 59m"). 1 open, a design
  point for the user after the round: a player who never finishes a level takes 1st and its prize when the window
  ends (ties go to the player, and the next race opens at once). Cannot tell: the `NOT SENT` line (the check ran with
  no `round=`), and the feel rows.
- Round check run 2 (the fixed rows): 2 findings, both fixed (the fail is the second turn, where no rival can miss,
  so the miss row now watches R6's cards, with `none seen` as an answer; R6 takes 3 to 5 levels). Open: the design
  point above.
