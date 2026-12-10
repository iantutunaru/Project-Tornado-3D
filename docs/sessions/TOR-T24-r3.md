# TOR-T24 round 3: the new screens on the iPhone 13 (~10 min, Safari)

## Why

The alien tech kit and the order slip you picked are now in the game: the name, home, the row at the top, the win and
fail cards, the pause and the race. You have seen them on a sheet on the PC. This round is your look at them where they
will be played: how the last 5 seconds feel, whether the padlock's pop and the bubble read at phone size, and whether
anything is cut off or too small. The last row but one shows the three icons you sent back, redrawn.

## Where to start

- The PC's server must be running: https://192.168.10.18:4443 (the chat says so when it hands you this list). The
  PC's authority you trusted in TOR-T12's round 4 is still on the phone, unless you have removed it since; no step
  installs anything.
- The phone upright, on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before R1,
  check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R6.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), so that
  R1 is a first visit. Then **+**: every row runs in this one private tab.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar).
- **No warning should show on any row.** If one shows ("This Connection Is Not Private"), or "the network connection was
  lost": do not accept or retry; stop there and tell the chat which row, with a screenshot.
- At the bottom left, small white text reads `t24-3... · iOS-Safari-... · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- Leaving Safari pauses the game, so read R1 to R3 before you start: they run on from each other in one page. Back in Safari,
  in the middle of a row or at R2 and R3: tap `Paused` to go on. At a row with a new link: don't tap it, paste the link.
- The saucer may hold still over bare ground for a moment until the farm's models appear: expected. Its own shape is
  still a placeholder, and so are the beam and the ring round it.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t24-3a . Level 1 opens with the game's name over it. Look before you touch. Then slide a finger on the farm once, a little: the name goes and the clock starts. Tap the round pause button at the top right: a `Paused` box; tap anywhere to go on. | Is everything whole and easy to read: the name, the clock, the order with the farmer, the pause button? Did the pause button work at the first tap? `yes`, or what is not. |
| R2 | Straight on, in the same level: take your finger off and watch the clock at the top left run out. In the last 5 seconds its ring and number turn red and the number beats once a second. | The last 5 seconds: `right`, `too much` or `too little`? |
| R3 | The `Time's up` card is up. Look at it, tap **Retry**, and win level 1 (beam up the 5 farmers; their picture is in the order). The `Order filled!` card shows, with the race starting. Tap **Next level** and play level 2 to its end, won or lost. (Level 1 lost: **Retry** until it is won.) | The cards: `fine`, or what looks off: a word that is hard to read, a button in the wrong place, too much at once? |
| R4 | Paste R1's address again: now it opens on home, with **Play** and the race's card under it. Tap the race's card, look, tap **Close**. Then go to https://192.168.10.18:4443/?round=t24-3b&test&raceshift=25 , which moves the race's clock a day on: `Race over` shows. Tap its yellow button. | Home, the race and its results: `fine`, or what looks off? |
| R5 | Go to https://192.168.10.18:4443/?round=t24-3c&fresh&noclock&level=8 . The clock reads about 99:00 and does not run out. The order is 3 houses and 4 trailers, both with a padlock. Take crops, then bigger things, and keep an eye on the order: the trailer's padlock pops off when the saucer has grown for the second time, the house's at the third. Take all 4 trailers (they have white rings): a green tick takes the number's place. Fly on until the house's padlock has gone too; that can take another 40 seconds. You need not finish the level. | Did you notice the padlocks go without hunting for them, and is the tick clear? `yes`, or what not. |
| R6 | Go to https://192.168.10.18:4443/?round=t24-3d&fresh&noclock&level=6 . The order is the red barn, which stands right above you. Fly down, away from it, for about 3 seconds: a bubble with the barn in it shows at the top edge. Then fly right for about 3 seconds, then up: the bubble moves along the edge and its tip turns toward the barn, while the barn inside stays upright. A house may stop you: fly round it. The bubble goes once the barn itself is on the screen. | The bubble: `right`, `too big` or `too small`; and does its tip tell you where to go? |
| R7 | The picture the chat sends with this list: speed, video ad and trophy, before and now, and all 18 icons together. They are on no screen yet: TOR-T25 and TOR-T30 use them. | The three redrawn icons: `fine`, or which one and what is wrong? |
| R8 | Anything | Anything odd: a picture that came late or stayed empty, a stutter you could point to, something under Safari's bars, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 yes · R2 right · R3 fine · R4 fine · R5 yes · R6 right, yes · R7 fine · R8 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tab forgets its progress. Tailscale back on after R6.

## Automatic (done)

- Build: `dist` is the build of commit 99f3a41's sources; servers on 4181 (http, the checks) and 4443 (https, the
  phone), both the same `dist`. The Wi-Fi address is still 192.168.10.18 (`ipconfig`).
- `npm test` 233 of 233, `tsc --noEmit` exit 0. `play_check.mjs` with `tools/play_check.json` at 390 x 664 on 4181: all 48 passed.
- **The read of the diff** (`checker`): six findings, all true, all fixed before this round. The one you could see: the
  order slip ended 53 px down the screen while the game counts 50 as covered; the row moved up by 3 px. Pass: the slip
  ends at 50 px at 390 x 616; fail: the old offset, 53 px, stops the check.
- The fail card with the race on it (the tallest card) at 390 x 616, 390 x 560 and 338 x 600: the button is on screen
  in all three. At 560 the order's bar was squeezed to nothing: fixed, and looked at again.
- Every row walked in headless Chrome at 390 x 664 and looked at: the name, the pause, the clock at 5 and 4, both
  cards, home with and without the race, the race, its results, level 8's padlocks and tick, the bubble at the top, the
  corner and the left side.
- **Round check** (`round-checker`): 3 found, 3 fixed in this list. (1) "Don't tap `Paused`" would have stranded R2 and R3, which
  have no link of their own. (2) R5 asked about both padlocks but could end before the house's went. (3) R6's flight to the
  right had no length: 1.5 s is too short, and from 3 s on a house can be in the way. Held: R1 to R4 walked in one store by touch, R5 to the
  tick, R6; the picks against your words of round 2; a fresh build the same as `dist`, file for file. Cannot tell: the
  beat's and the pop's feel, the bubble in the hand, Safari's bars, the frame rate, the pictures' cost. Second check: the
  three fixes hold; R5 and R6 walked again as written, no page errors.
- The PC reads the rest from the files the page sends: the frame rate in R5 and R6, and what each order picture costs
  to draw on the phone.

## Results

The user's reply, 2026-12-11, about 00:06: "R1 - all good / R2 - right / R3 - looks good / R4 - fine / R5 - yes, all good / R6 - yes,
all good / R8 - none". The files: `docs/sessions/events/*t24-3*` and `frames/`, 9 page loads, 23:59 to 00:05.

| Row | What came back | What the phone's files show | Status |
|---|---|---|---|
| R1 | "all good" | Playable after 0.9 to 1.5 s in all seven Safari pages; the pause pressed and left by a tap twice (00:02:33, 00:02:36) | passed |
| R2 | "right" | Level 2 ran out its clock once (00:01:00) | passed |
| R3 | "looks good" | Both cards were up: level 1 won, level 2 lost, then won by **Retry** | passed |
| R4 | "fine" | Home stood with the race's card for 8 s (00:03:57). **`Race over` was never on the screen**: the page that opened R4's link held a race with no level finished in it, and such a race ends without results (TOR-T05-Q24). R1's address had been opened on another saved game than R3's (the files show a new first visit) | home passed; `Race over` not done: R4b |
| R5 | "yes, all good" | Level 8 won in 26 s with the models drawn; 59.8 fps on average after the load's first second, the worst second 57 | passed; the bar met |
| R6 | "yes, all good" | 31 s on level 6; 59.6 fps on average after the load's first second, the worst second 57 | passed; the bar met |
| R7 | no answer | nothing: a picture, no page | not done: asked again |
| R8 | "none" | No page error, every file arrived. Two slow seconds outside R5 and R6. 44 frames in R1's third second, one frame of 216 ms at the page's first touch: the fault already in the backlog (TOR-T15, "A long frame where the first touch starts the sound"). 29 frames in the second second of a page open for 4 s (R1's address again, 00:02:06), with no finger down: cause unknown | passed |

**What an order picture costs on the phone:** 8 to 43 ms each, drawn while a level loads, never during play. One exception: 448 ms for the
farmer in Chrome's first page of the round; that page was still playable after 1.46 s (the bar: about 3 s).

## Repeat of R4's last screen, and R7 (~2 min)

Where to start: the phone on the same Wi-Fi as the PC, **Tailscale off** (Settings, **VPN**), every private tab in Safari closed, then one new
private tab. Both links go into **that one tab**, pasted, not tapped: a tapped link opens another tab or browser, which has its own saved
game. Tailscale back on afterwards.

| Row | Where | What to bring back |
|---|---|---|
| R4b | 1. Paste https://192.168.10.18:4443/?round=t24-3e . If home opens instead of level 1, tap **Play**. Win level 1 (5 farmers; lost: **Retry**) and tap **Next level**. 2. Play level 2 until its card shows, won or lost. Not before the card: the race then ends without results. 3. Paste into the same tab https://192.168.10.18:4443/?round=t24-3f&test&raceshift=50 . `Race over` shows: `1st` and `Collect 120` if you won level 2 at the first try, else `5th` and `Continue`. Look, then tap the yellow button: it leads to home with **Play**, and no race card. | `Race over` and its button: `fine`, or what looks off? If it does not show: `no`, and stop there. |
| R7 | The picture with the redrawn icons (speed, video ad, trophy: before and now). | `fine`, or which one and what is wrong? |

**Automatic (done):** both ways walked in headless Chrome at 390 x 699 (the phone's own page size) on the round's build. The phone's
case, level 1 won and level 2 only opened, then the shifted link: home with no results and no race card, as on the phone. The repeat row, level
2 lost on the clock, then the link with 50: `Race over`, 5th, **Continue** closes it. Looked at: home with the race's card, the race's
panel, `Race over` as 1st and as 5th.

**Round check** (`round-checker`): 7 findings, all true, all fixed above. Three in the results (the second slow second was missing, the time to
playable too narrow, "another tab" more than the files show), three in R4b (home can open first, why level 2 must reach its card, where
the button leads), one in the message (the starting state, and both looks of `Race over` in the picture). Held: level 2 won gives 1st and
`Collect 120`, lost gives 5th and `Continue`, lost then won gives 5th; R5's and R6's numbers; the pictures' cost. Cannot tell: Safari's
bars over `Race over`. Second check: the
fixes hold; R4b walked again from home, level 2 won: 1st, 120 paid, home with no race card.

**The repeat's result, 2026-12-11** (the user: "both look good", "tested on PC"): `Race over` and the three redrawn icons pass, **judged on the
PC, not on the phone**. The PC's files (Chrome, 00:18): level 1 won, level 2 won, then `Race over` as 1st with the prize of 120. Its button's tap is
not in the files; both buttons were walked in headless Chrome. Still not seen on the phone: `Race over` under Safari's bars (home,
the race's card and both level cards were, in R3 and R4).

| Row | Status |
|---|---|
| R4b | passed, on the PC |
| R7 | passed |
