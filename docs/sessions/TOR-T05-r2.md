# TOR-T05 round 2: when a race opens and lapses, on the PC (~6 min, Chrome)

## Why

Two holes in the race are closed (TOR-T05-Q24, Q25). Before, a player who played no level in a race still took 1st
and its prize when the 24 hours ran out, and the results' button opened the next race at once, so its clock ran
while the player was away. Now a race in which you finished no level just lapses: no results, no prize, and home's
race card goes away. The results' button now only pays ("Collect 60", or "Continue" when there is no prize), and the
next race opens on your next level win, with the "The Saucer Race starts now" card. This round checks both on the
page.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- Chrome on the PC: a new **Incognito window** (Ctrl+Shift+N), so the game starts as a first visit. Every row runs in
  this one window.
- Type or paste this address (copy only the address itself, nothing after it):

  `http://localhost:4180/?round=t05r2&ab=A`

- At the bottom left, small white text reads `t05r2 · ...`. `NOT SENT` anywhere in it: tell the chat at once.
- The game opens on level 1 with the title. You steer with the mouse: hold the left button and drag.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Win level 1 (after a fail, click **Retry** until you win). The card shows "The Saucer Race starts now". **Do not click Next level.** | `seen`, or what the card showed instead. |
| R2 | In the same window open `http://localhost:4180/?round=t05r2&test&raceshift=24` (it moves the race's clock 24 hours on; the race from R1 had no level played in it). Home opens. | Does home show no "Race over" results and no dark race card under Play (`yes`), or what shows? |
| R3 | Click **Play** and win the level (after a fail, click **Retry** until you win). | Does the card show "The Saucer Race starts now" with everyone at 0/5 (`yes`), or not? |
| R4 | Click **Next level** and finish that level, won or lost (a fail is fine: steer a little to start the clock, then let it run out). | `won` or `lost`. |
| R5 | In the same window open `http://localhost:4180/?round=t05r2&test&raceshift=48` (another 24 hours on; this race had a level played). Home shows "Race over" with your place. Expected: `1st, Collect 120` if you won in R4; `5th, Continue` if you lost (every rival wins its first turn on that level). | Your place and the button's words. |
| R6 | Click that button. | Do you stay on home with **no** race card under Play (`yes`), or does a race card show? |
| R7 | Click **Play** and win the level (after a fail, click **Retry** until you win). | Does the card show "The Saucer Race starts now" again (`yes`), or not? Then close the Incognito window. |
| R8 | Anything | Anything odd: text that does not fit, a button that did nothing, `NOT SENT`. |

Reply in one line, e.g. `R1 seen · R2 yes · R3 yes · R4 lost · R5 1st, Collect 120 · R6 yes · R7 yes · R8 nothing`.

## Automatic (done)

- `npm test`: 106 of 106 (105 before the fresh read's test). `python tools/race_breaks.py`: all 29 broken rules
  fail their tests, the 5 new rows included (next race at the tap, race number restarts, a no-play race paid, a
  lapse eating the level; the prize through the host).
- The headless play-through (`tools/play_check.json`, production build, preview server): 43 of 43 at `36b305b`, 44 of 44 at `7ecd4ad` (the `&again` run added), its race runs
  covering this round's path (Continue stays on home with no race card; a no-play race lapses on home; Collect, then
  the next level's win opens race 2 with the opening card). Proof: the same race runs on a scratch build of the code
  before this change fail exactly the 4 changed or new checks; the other 16 pass.
- `raceshift` reads "24," as 24 (the old code read 0, which spoiled round 1's R7).
- The fresh read's fixes since (`7ecd4ad`): `&again` waits for a race's results on the card (a scratch run passes on
  the new build and fails 2 of 3 before the fix); a test and a mutation row for the prize through the host; the price
  plan with prizes. None changes a row here.
- Round check (`round-checker`, run 1): walked R1 to R7 headless on its own build, 9 of 9, every state following from
  the row before; 4 findings, 4 fixed (R5's expected answer after a lost R4, Retry after a fail in R3 and R7, a link
  followed by ";" in the message, a stale comment already fixed in `7ecd4ad`); open: none. Cannot tell: the
  `t05r2 · ...` status line (its runs left out `round=`), the panel closing across a lapse (read only), mouse feel.
- Round check run 2 (the fixed rows and `7ecd4ad`): R3 and R7 after a fail and R5's lost branch walked headless and
  as written (5th, Continue); `7ecd4ad` changes nothing a row shows (`&again` needs `test`, `bot` and `again`);
  `npm test` 106 of 106, `race_breaks.py` 29 of 29, the play-through 44 of 44. 2 findings, 2 fixed (this line's
  count, Retry in R1); open: none. Cannot tell: the status line, mouse feel.

## Results (2026-12-08, the user's reply; events in `docs/sessions/events/2026-12-08T18-49-34_t05r2_*.json`, `18-49-56`, `18-51-00`)

| Row | Came back | What it settles |
|---|---|---|
| R1 | seen | Level 1's win opened race 1 with the opening card (`race_start`, race 1). |
| R2 | yes | A race with no level played lapses: no results, no race card (`race_end`, reason `lapsed`, finished 0; TOR-T05-Q24). |
| R3 | yes | The next win opens the next race with the opening card (`race_start`, race 2, on level 2's win; TOR-T05-Q25). |
| R4 | won | Level 3 won: the player 1, every rival 1 (`race_turn`). |
| R5 | 1st, Collect 120 | A race with a level played ends by time with results (`race_end`, reason `time`, 1st, 120). |
| R6 | yes | The button pays (`race_prize` 120) and opens no race; home shows no race card (TOR-T05-Q25). |
| R7 | yes | Level 4's win opened race 3 with the opening card (`race_start`, race 3). |
| R8 | nothing | |

Every row passed.
