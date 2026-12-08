# TOR-T10 round 2: the arrow and the view after a growth, on the iPhone 13 (~5 min, Safari, portrait)

## Why

Two small fixes since round 1. The yellow edge arrow was drawn at the angle of the ground, not of the screen, so
toward a corner its tip pointed up to about 5 degrees beside the goal thing; it now points where the thing will
appear on the screen. And when the saucer grows a size, the view widens over about a second, but the game counted
the wider view at once: for that second the arrow, and the test bots the clocks were fitted with, behaved as if they
could see ground the screen did not show yet. Now they widen with the camera, and the camera takes its widening from
the same number. The clocks were checked again: one level's clock changed by a second (level 8), nothing else.

Both fixes are too small to see by eye (a few degrees; a fraction of a second) and are checked by the PC (below).
This round checks that nothing broke: the arrow points the right way, and the view still widens smoothly at each
growth, now that the camera takes it from the game.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- **On the iPhone**, held upright, on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery).
- Safari: tabs button, **Private**, **+**. Close any other private tabs first. Every row runs in this one tab.
- Copy the address from the chat's message (long-press the link, **Copy**, then paste it into the address bar):
  `http://192.168.10.18:4180/?round=t10r2&fresh&noclock&level=4`
- At the bottom left, small white text reads `t10r2 · <browser> · ...`. Its middle part must read `iOS-Safari-`
  followed by a number. Anything else: stop and tell the chat. `NOT SENT` anywhere in it: tell the chat at once.
- Level 4 opens on its first screen, the clock at 99:00 (`noclock` gives 99 minutes, so you can fly about freely);
  your first drag starts it. The goal is three white tractors; they are too big to lift until the saucer has grown
  twice.
- The yellow triangle at the screen's edge is the arrow. It shows after 1.5 s with no white (goal) thing on the
  screen and points with its narrow tip toward the nearest goal thing (the nearest one you can lift, once you can
  lift one). To make it show: fly straight away from every white thing for 3 to 5 s, not toward the bottom right
  (more tractors lie that way).
- If the page starts over (Safari reloads a page left in the background), paste the same address again.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Level 4. Fly away from all white things until the arrow shows, stop, then fly where its tip points. Do it twice. The first time, straight from the start, fly down and to the left, so the arrow shows near the top right corner. | Did it lead you to a white thing (`yes`), or point clearly the wrong way (which way)? |
| R2 | Paste the address again, for a fresh level 4. Play it to its end: lift crops and small things until the saucer has grown twice, then lift the three tractors. Watch each growth (the ring round the beam fills and the view widens). | Did the view widen smoothly each time (`smooth`), or jump or stutter (at which growth)? |
| R3 | Anything | Anything odd: the arrow hard to see (over the yellow crop fields, under your thumb), the arrow vanishing with no white thing on the screen, `NOT SENT`, a level you could not finish. |

Reply in one line, e.g. `R1 yes · R2 smooth · R3 nothing`.

## Automatic (done)

- The build: commit d5de782 (`npm run build`, chat 7), on the preview server `tor-preview` (port 4180), listening on
  the network; the PC's Wi-Fi address 192.168.10.18. `ready_check.mjs` on `?test&fresh`: no errors, no failed
  requests. `play_check.mjs` with `tools/play_check.json`: all 24 passed (suite unchanged).
- The arrow's direction (TOR-T10-Q22): a unit test against a Three.js camera placed as the view places it (the four
  corners and two sides): the screen direction within 0.01 degrees; failed on a scratch copy with the ground angle.
  On the page (390 by 664, level 6, the saucer dragged away until the arrow showed, its target 59 degrees from the
  ground's left-right line, where the old angle is 4.0 degrees off by the formula; at most 4.7, at 43 degrees): the ground point under the arrow lies 0.04 degrees off the line from the saucer to the target; on
  a scratch build with the old angle, the same run gave 3.97 degrees.
- The view after a growth (TOR-T10-Q21): one view radius in the game's simulation, eased on its ticks at the
  camera's old rate (63% of the change in 0.4 s, 92% in 1 s), read by the camera, the test bot and the arrow. Tests:
  the radius's ease; the bot and the arrow do not see a thing 11 m to the side just after a growth, and do within
  1 s. The ease test failed on a scratch copy with the jump; the bot and arrow tests failed on one where they read
  the new size's radius at once.
- The clocks: the fit at 200 seeds before and after moved levels 4 and 8 by a second. Level 8 takes 24 s (28 s on
  screen with its time upgrades); level 4 keeps 22 s (its low bot 79, 83 and 81.5% on seeds 1 to 600, against 90,
  91.5 and 88.5% at 23 s, 90.0% pooled, at the band's top). Every band met on fresh seeds 201 to 400; level 10's low bot
  40.2% over seeds 1 to 600 (band 35 to 55%). The prices and the expected upgrades are unchanged.
- Round check 1 (`round-checker`): 7 found, 7 true, all fixed: level 4 opens with no title; the arrow's target
  before anything can be lifted; the flight time before the arrow shows (3 to 5 s, not toward the bottom right); the
  test's points (four corners and two sides); the message now carries the start steps and every row in full. Its
  bot probe found the arrow showing at a growth in under 20% of growths, and the old early vanish under 0.75 s
  (mostly under 0.3 s), so the step-up fix is not a row for the eye: R2 became a watch on the camera's new path, the
  old R3 dropped; R1 checks the direction's sign, the few degrees stay with the page probe. Cannot tell: smoothness
  on the iPhone (R2); the yellow placeholder over yellow crops (R3; the art pass, TOR-T10-Q6).
- Round check 2 (`round-checker`, on what the fixes touched): 4 found, 4 true, all fixed: R1's corner hint holds
  only on a flight straight from the start; R2 starts a fresh level 4, since R1's flights often grow the saucer
  once; R2's second half (an arrow vanishing early) could never fail on this build, as the arrow and the camera
  share one view radius, so it moved to R3 as a watch; two wordings in this section. Open: none. Cannot tell: as
  check 1.

## Results (2026-12-08, the user, iPhone 13, Safari 27.2)

The user's reply: `R1 yes · R2 smooth · R3 nothing`.

| Row | Came back | Settles |
|---|---|---|
| R1 | yes | The arrow points the right way on the phone, at the corner too (TOR-T10-Q22); the few degrees rest on the page probe. |
| R2 | smooth | The camera taking its widening from the game's eased view radius (TOR-T10-Q21) looks as before at each growth. |
| R3 | nothing | No new issue. |

The page's logs (`docs/sessions/events/` and `frames/`, 2026-12-08T13-20 to 13-22): three loads of `t10r2`, level 4
with upgrades 1/1/0 and the 99 minute clock; the first ended after 30 s on a reload, then two wins in 18.68 and 17.2
s. Frame rate per 10 s window 58.8 to 59.9 fps, the lowest single second 54 (in the window that ended as the first
load closed); none under 50. One stray `t10r1` load of 3 s on level 1 (Safari reopening round 1's page), its three
lowest seconds 39, 53 and 55 while the page loaded and left; not part of this round.
