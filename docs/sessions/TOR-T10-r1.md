# TOR-T10 round 1: the Farm's 10 levels on the iPhone 13 (~15 min, Safari, portrait)

**Held** (TOR-T10-Q10, Q11): not sent. The round check found the landmark starting under the goal bar; chat 5 fixes
it, refits, rebuilds, reruns the automatic checks and this list's check, then hands the round over.

## Why

The Farm's ten levels were rebuilt: new layouts made of areas (fields, yards, machine yards, house plots, a farm
court with the barn), each area now on its own coloured ground with sandy paths between them; levels are longer
because each size step needs more lifts; the clocks were fitted with test bots; a yellow arrow at the screen's edge
points to the goal when none of its things is in view. This round plays all ten in a row, as a player would, to
judge what the bots cannot: whether the areas read, whether each size step feels like an event, whether the two
hard levels (6 and 10) feel hard, and where the arrow sits.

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
  toward the nearest one; it is the same yellow as the smallest things, so look for it at the edge. Goal things are
  white.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Levels 1 to 5, the ground. | Did the coloured ground make the areas easy to tell apart (brown fields, gravel yards, sandy paths, green lawns round houses): `clear` or `muddled`, and if muddled, which level and which areas? |
| R2 | Levels 1 to 10, each time the saucer grows a size (the ring round the beam fills, the view widens). | Did each growth feel like an event (`event`) or did they run together (`blur`)? If blur, name a level where it did. |
| R3 | Level 6 (lift the barn). | Did it feel harder than levels 5 and 7: `yes`, `no`, or `too hard`? |
| R4 | Level 10 (lift the silo). | Did it feel like a final, harder level: `yes`, `no`, or `too hard`? |
| R5 | Any level where the arrow showed. | Could you see it without your thumb covering it: `yes`, or where it was hidden? |
| R6 | Any level where the arrow showed. | Did following it lead you to the goal: `yes`, or the level where it did not? |
| R7 | Levels 1 to 10. | Any level that dragged or was over too fast: its number and which? `none` if none. |
| R8 | Anything | Anything odd: a stutter, a thing you could not tell was the goal, `NOT SENT`, `Paused` in the middle of play, a level you could not finish. |

Reply in one line, e.g. `R1 clear · R2 event · R3 yes · R4 yes · R5 yes · R6 yes · R7 none · R8 nothing`.

## Automatic (done)

- The build: commit 971c3c2's sources (`npx vite build`), on the preview server `tor-preview` (port 4180),
  listening on the network; the PC's Wi-Fi address 192.168.10.18. Since TOR-T09's rounds: the ten new rows, the
  edge arrow, the expected upgrades in every build, the ground tints (palette D, TOR-T10-Q9).
- `npm test` 79 of 79; `tsc` clean. The three ground tint tests each failed on a broken copy (patches in the
  grass's tint; lanes narrow and at the patches' height; a cap at every lane end; a fan short a triangle).
- `ready_check.mjs` on `http://192.168.10.18:4180/?test&fresh`: no errors, no failed requests.
- `play_check.mjs` with `tools/play_check.json` on the preview build: all 23 passed (the clocks as fitted, the
  expected upgrades on the plain link, none with `ups=none`).
- The tints at phone size (390 by 616, the iPhone's measured Safari view) on levels 2 and 10:
  `art/sheets/TOR-T10-ground-tints.png`, column D.
- Round check 1 (`round-checker`, on a byte-identical scratch build with its own receiver; the PC's receiver got
  nothing): 5 found. Held: (1) levels 6 and 10 start with the barn and the silo under the goal bar (20.9 to 26.5 m up
  on the page), counted in view, so no arrow; the lit goal at 1.2:1 against the stone court (TOR-T10-Q10, Q11).
  Fixed: (2) R5 asked two things, now R5 and R6; (3) the arrow shares the smallest things' yellow (1.27:1 on the
  sandy lanes): noted under "Where to start", R5 and R6 will show it. Noted: (4) fields against the grass differ in
  hue only (1.02:1 in brightness), so a `muddled` on fields in R1 is the tint. Fixed (TOR-T10-Q12): (5) the page's
  event sends failed in desktop Chrome after about 64 KB. Held: the link opens level 1 with the title; the status line
  `t10r1 · <browser> · recording`, then `sent N`; the card's buttons; `&level=6`; the clocks; the middle bot won all
  ten on one page. Cannot tell: the feel; the real WebKit status line; taller Safari views. The second check runs in
  chat 5 on the rebuilt levels.
