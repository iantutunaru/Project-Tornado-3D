# TOR-T10 round 1: the Farm's 10 levels on the iPhone 13 (~15 min, Safari, portrait)

## Why

The Farm's ten levels were rebuilt: new layouts made of areas (fields, yards, machine yards, house plots, a farm
court with the barn), each area now on its own coloured ground with sandy paths between them; levels are longer
because each size step needs more lifts; the clocks were fitted with test bots; a yellow arrow at the screen's edge
points to the goal when none of its things is in view. On levels 6 and 10 the farm court is dark, with the white barn
(level 6) or the white silo (level 10) at its far end, its front wall below the goal bar from the first frame. This round plays all
ten in a row, as a player would, to judge what the bots cannot: whether the areas read, whether each size step feels
like an event, whether the two hard levels (6 and 10) feel hard, and where the arrow sits.

Every level plays with the upgrades a player is expected to own by then (there is no shop yet), so the clocks are
the ones a player would meet. The page sends its own log to the PC: times, tries and the frame rate need no notes.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- **On the iPhone**, held upright, on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery).
- Safari: tabs button, **Private**, **+**. Close any other private tabs first. Every row runs in this one tab.
- Copy the address from the chat's message (long-press the link, **Copy**, then paste it into the address bar)
  rather than typing it: `http://192.168.10.18:4180/?round=t10r1&fresh`
- At the bottom left, small white text reads `t10r1 · <browser> · ...`. Its middle part must read `iOS-Safari-`
  followed by a number (e.g. `iOS-Safari-27.2`). Anything else (`Chrome-...` is the PC, `iOS-Chrome-...` is Chrome
  on the phone, `Safari-...` without `iOS-` is Request Desktop Website, `iOS-Safari-unknown` is a browser inside
  another app): stop and tell the chat. It says `sent N` once the PC has the log; `NOT SENT` anywhere in it means
  the PC got nothing: tell the chat at once.
- The game opens on level 1 with the title over it; your first drag starts it. Play each level to its end; on a
  loss ("Time's up") tap **Retry**, on a win tap **Next level**; after level 10 the button reads **Play again**:
  stop there. Play straight on from level 1 to 10.
- If the page starts over at level 1 (Safari reloads a page left in the background), paste the same address with
  `&level=N` added for the level you were on, e.g. `http://192.168.10.18:4180/?round=t10r1&fresh&level=6`.
- The yellow triangle at the screen's edge is the arrow: it shows after 1.5 s with no goal thing in view and points
  with its narrow tip toward the nearest one you can lift (the nearest of any size while you can lift none); it is the same yellow as the smallest things, so look for it at the
  edge. Goal things are white. Every level starts with a goal thing in view, so the arrow shows only once you have
  flown away from them all.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Levels 1 to 5, the ground. | Did the coloured ground make the areas easy to tell apart (brown fields, gravel yards, sandy paths, green lawns round houses): `clear` or `muddled`, and if muddled, which level and which areas? |
| R2 | Levels 1 to 10, each time the saucer grows a size (the ring round the beam fills, the view widens). | Did each growth feel like an event (`event`) or did they run together (`blur`)? If blur, name a level where it did. |
| R3 | The first second of levels 6 and 10, before you drag. | Could you tell at once which thing is the goal (the white barn on 6, the white silo on 10): `yes`, or the level where you could not? |
| R4 | Level 6 (lift the barn). | Did it feel harder than levels 5 and 7: `yes`, `no`, or `too hard`? |
| R5 | Level 10 (lift the silo). | Did it feel like a final, harder level: `yes`, `no`, or `too hard`? |
| R6 | Any level where the arrow showed. | Could you see it without your thumb covering it: `yes`, `not seen` (it never showed), or where it was hidden? |
| R7 | Any level where the arrow showed. | Did following it lead you to the goal: `yes`, `not seen`, or the level where it did not? |
| R8 | Levels 1 to 10. | Any level that dragged or was over too fast: its number and which? `none` if none. |
| R9 | Anything | Anything odd: a stutter, a thing you could not tell was the goal, `NOT SENT`, `Paused` in the middle of play, a level you could not finish. |

Reply in one line, e.g. `R1 clear · R2 event · R3 yes · R4 yes · R5 yes · R6 yes · R7 yes · R8 none · R9 nothing`.

## Automatic (done)

- The build: commit b983af8 (`npm run build`, chat 6; its code is 4105a99's), on the preview server `tor-preview` (port 4180), listening on the
  network; the PC's Wi-Fi address 192.168.10.18. Since TOR-T09's rounds: the ten new rows, the edge arrow, the
  expected upgrades in every build, the ground tints (palette D, TOR-T10-Q9). Since round check 1 (chat 4): sight
  stops at the goal bar's lower edge (TOR-T10-Q10); the farm court is shorter, the barn 17.5 m up with the house off
  to the side (TOR-T10-Q13); the court is dark slate (TOR-T10-Q14); all ten clocks refitted (rows 15, 30, 20, 22, 32,
  33, 28, 25, 35, 29 s); level 10 has a sixth field. Since round check 2: on level 10 the silo and barn stand either side of the court's middle, the silo whole on screen with the barn beside it (TOR-T10-Q15); the arrow's placeholder is narrower, 30 px on a 20 px base (TOR-T10-Q16).
- `npm test` 80 of 80; `tsc` clean. The new test (nothing class 4 or bigger between the start and the landmark)
  passes and failed on a scratch copy with the house back in the middle (house at 1.2, -6.0). The sight test (20.91 m
  up at the bar) failed on a copy with no bar (chat 4).
- The bite batch: fitted at 200 seeds, confirmed on seeds 201 to 400, 27 of 27 targets before TOR-T10-Q15; after it 26 of 27: level 10's low bot won
  34.5% on seeds 201 to 400 against its 35 to 55% band, 49% on 1 to 200 and 41% on 401 to 600 (41.5% pooled over 600
  seeds), so its 29 s clock was kept (the ticket's Watch line).
- `ready_check.mjs` on `http://192.168.10.18:4180/?test&fresh`: no errors, no failed requests (b983af8, chat 6).
- `play_check.mjs` with `tools/play_check.json` on the preview build: all 23 passed (b983af8, chat 6); the changed check (level 2's retry
  clock, 30 s) failed on a scratch copy with the old 25 (secondsLeft is 30).
- The court at phone size (390 by 616) on levels 6 and 10: `art/sheets/TOR-T10-court.png`, column F; on rendered
  pixels the goal's lit wall stands 4.97:1 (level 6) and 6.25:1 (level 10) on the court; on
  this build, with the silo moved, 6.39:1 (90th percentile) and 5.91:1 (median) on level 10.
- Round check 1 (chat 4): 5 found, all settled (the landmark under the bar and the goal on the stone court, fixed by
  TOR-T10-Q10, Q13, Q14; R5 split; the arrow's yellow and the fields' hue noted; the round sender fixed, TOR-T10-Q12).
- Round check 2 (chat 5, on 3938aaf): 6 found, 6 true; fixed: level 10's silo cut by the screen's left edge
  (TOR-T10-Q15: the silo and barn now either side of the court's middle, the silo whole), the arrow's unclear tip
  (TOR-T10-Q16: 20 px base), the message lacking "Where to start" (this file goes to the phone), `not seen` in R6 and
  R7, the barn's wording in Why; to the backlog: sight under a two-row goal bar (levels 3, 7, 8; no goal thing there at
  the start). - Round check 2b (chat 6, on b983af8, the second and last check: level 10's first screen, the arrow, R3, R6, R7): 5
  found, 5 true, none holds the round. Fixed in this file and the message: the bite line (26 of 27 after TOR-T10-Q15),
  "both whole" (the barn runs past the screen's right edge; the rule asks only for the goal), the arrow's target (the
  nearest you can lift), level 10's contrast figure. Noted: on level 10 the red cart stands 7.4 m in front of the
  silo and covers the middle of its base rim in the first screen; the wall shows clear below the bar (R3 settles it).
  Held: level 6 and levels 1 to 9 place every thing as before; the arrow's angle matched its target on levels 2, 4, 6
  and 10 to 0.1 degree, its narrow tip toward it, its top at 64 px or lower. Cannot tell: whether the narrow tip reads
  at a glance on the phone (the checker first read one as pointing the other way; R7, R9); whether the purple barn
  draws the eye before the silo (R3); Safari on the iPhone itself (safe area, taller views).

## Results (2026-12-08)

The user's reply: overall, as an experienced player, adequately challenged; less experienced players might need 5 to
10 s more per level. Files: `events/2026-12-08T11-47-16_t10r1_iOS-Safari-27.2.json` and its frames file (one load,
iOS Safari 27.2, viewport 390 by 699, from 13:47 to 13:51); `events/2026-12-08T11-47-10_t09r2-2_...` is a 6 s load of an
old round's tab just before, not part of this round.

| Row | Reply | What it settles |
|---|---|---|
| R1 | clear | The ground tints (TOR-T10-Q9) part the areas on the phone. |
| R2 | event | Each size step registers (TOR-T10-Q7's aim). |
| R3 | yes | The goal reads at first sight on levels 6 and 10, the cart before the silo and the purple barn beside it included. |
| R4 | no | Level 6 did not feel harder than 5 and 7 to an experienced player: what TOR-T10-Q8 expected for a practised player; a first-timer is not yet measured (player 2, TOR-T11). |
| R5 | not by a lot, the level is well planned | As R4, for level 10. |
| R6 | yes | The arrow showed and the thumb did not cover it. |
| R7 | yes | Following the arrow led to the goal; its narrow tip read (round check 2b's "cannot tell" settled). |
| R8 | all were good | No level dragged or ended too fast for this player. |
| R9 | all good | No stutter, no `NOT SENT`, every level finished. |

**Times** (all ten won on the first try). The log's `seconds` is the row clock less the time left, so it leaves out the
time upgrade (2 s each, `src/main.ts`; fixed after the round, TOR-T10-Q19); the real time is the screen clock less the time left:

| Level | Screen clock | Left | Time used | Low bot p50 | Middle bot p50 |
|---|---|---|---|---|---|
| 1 | 15 | 6.0 | 9.0 | 6.9 | 5.5 |
| 2 | 30 | 11.4 | 18.6 | 17.7 | 14.8 |
| 3 | 20 | 9.1 | 10.9 | 10.8 | 8.7 |
| 4 | 22 | 4.5 | 17.5 | 19.7 | 13.6 |
| 5 | 34 | 5.8 | 28.2 | 31.1 | 22.4 |
| 6 | 35 | 5.6 | 29.4 | 35.4 | 24.9 |
| 7 | 30 | 6.5 | 23.5 | 22.2 | 16.5 |
| 8 | 29 | 6.0 | 23.0 | 26.0 | 21.5 |
| 9 | 39 | 12.6 | 26.4 | 35.6 | 22.3 |
| 10 | 33 | 8.7 | 24.4 | 32.9 | 24.3 |

Bot medians from `npm run bite -- --seeds 100 --fit` on this build (with the expected upgrades). On a first play the
user sits between the two bots: at the low bot on levels 1 to 3 and 7, near the middle bot on 8 and 10.

**Frame rate** (`fps_read.py`): 237 s at 59.8 average, every level meets the bar but level 1, whose one second at 49
(a 186 ms gap) is the second the page came back from the background (pause at 4 s, resume 34 s later, then the first
tap and the sound starting); no other second under 57.
