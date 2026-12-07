# TOR-T04 round 1: the grey box on the PC (~10 min)

## Why

The game's first playable version is built from plain shapes: a disc for the flying saucer, a see-through cone for
its beam, and boxes and cylinders for the things on the farm, coloured by size (yellow the smallest, then orange,
red, blue, purple). You fly the saucer by dragging; the beam lifts anything as small as it or smaller, every lift
fills a ring on the ground round the beam, and a full ring makes the saucer one size bigger. Each level asks for
certain things, drawn white, before the clock runs out. This round checks, on the production build in your PC's
browser, that the first visit, the lifts, the size step, winning, failing, the home screen and the page's shape
all work as a player would meet them. The test bot has played them in the preview; you see them as a player does.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- Close every private window you already have open (private windows share their saved data while any is open),
  then open a new **private window** (Chrome: Ctrl+Shift+N; Edge: Ctrl+Shift+N, InPrivate), so the game has no
  saved progress: it must meet you as a first-time player. Keep that window for the whole round.
- Read R1 to R5 before you open the page: they are one run of level 1, and its 40 s clock starts with your first
  drag. If "Time's up" shows before you finish, click **Retry** and carry on from where you were.
- The window not maximised: about half your screen, taller than wide is fine.
- The address for every row: **http://localhost:4180/**

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Open the address in the private window. You should see "Tiny Tornado" and "Drag to fly" over a green field, with "Level 1" and a goal at the top and a clock at the top right (it stands still until you first drag). Press the mouse button anywhere on the game and, still holding it, move the mouse a little in one direction; then let go. | Did the title go away as soon as you started dragging, did the saucer fly the way you dragged, and did it stop when you let go? |
| R2 | Level 1: fly over the small yellow things (crops and buckets) near the start. | When something is lifted, does a thin white ring on the ground round the beam grow a little further round (it starts at the top and goes clockwise)? |
| R3 | Level 1: keep lifting yellow things (about 8 lifts fill the ring). | When the ring fills: does the beam get wider and the view ease out (the camera pulls back a little)? The ring then starts again from empty. |
| R4 | Level 1: the goal at the top says "Farmers 0/5" with a small square beside it: white in the middle, with a yellow rim. The farmers are the tall white cylinders, further out from the start. Find and lift 5. | Were the farmers easy to spot, and did you read the square at the top as "these white things"? A word or two on each. |
| R5 | The moment the fifth farmer is lifted, a card shows "Level 1 done!" and "N s to spare". Look at the clock at the top right before you click anything. | Does N on the card match the seconds the clock shows (the clock reads 0:N)? Then click **Next level**. |
| R6 | Level 2 starts (goal "Crates 0/6"; the crates are the white boxes this time). Right away, fly straight up the screen to the nearest orange boxes (fences, a few steps away: too big for your beam at the start). Let go of the mouse once the beam's light lies over the near corner of a fence (overlapping is fine: it is too big to lift). | While the beam touches it, does the fence give a small shake every half second and stay on the ground? |
| R7 | Level 2: do not touch anything more until the clock reaches 0:00 (under 30 s). A card shows "Time's up" with **Retry**. Click Retry. | Does level 2 start again with the clock back at 0:30 (standing still until you drag) and the crates count at 0/6? |
| R8 | Press F5 (reload) in the same private window. | Does it open on a home screen ("Tiny Tornado", "Level 2", a **Play** button), not on the level? Click Play: does level 2 start? |
| R9 | Maximise the window (double-click its title bar). | Does the game stay an upright column in the middle, with dark bars at the sides, nothing stretched or cut off? |
| R10 | Anything | Anything odd: something that looked broken, a stutter, a moment you did not know what to do. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one line, e.g. `R1 yes · R2 yes · R3 yes · R4 farmers easy, square yes · R5 yes · R6 yes · R7 yes · R8 yes · R9 yes · R10 nothing`.

## Automatic (done)

- Build: `npx vite build` of commit 7e55de4 (the ring fix); preview server `tor-preview` on port 4180.
- `ready_check.mjs` on `http://localhost:4180/?test`: exit 0, no script error, console error or failed request.
- `build_size.mjs dist`, the game page: 0.600 MB raw, 0.150 gzip, 0.124 brotli (Three.js is 0.574 MB raw of it).
- `play_check.mjs` with `tools/play_check.json` (headless Chrome, 390x844) on the fixed build: all 8 passed, exit 0
  (first visit, the title cleared by a drag, the test bot's win on level 1, Next level, home on a later visit, the
  fail at 0:00 on level 2, Retry with the full 30 s, no page errors). Its proof: the case that passed, that run;
  the case that failed, a scratch copy expecting 29 s after Retry (1 of 8 failed, exit 1).
- The ring meter (R2): in the preview at 375x812 with the test bot on level 1, a white arc from the top going
  clockwise, a quarter round at a meter of 0.28. Before the fix the build drew no ring at all (the round check's
  shots).
- Level 2 (R6): the nearest fences stand 6.5 m straight up the screen from the start, with 1 bucket lifted on the way and a
  second just beside it, far from the 8 lifts that step the saucer up (a script over the level's placement).
- Preview pane at 1280x720 with progress saved at level 2: home shows "Tiny Tornado", "Level 2", Play; the game
  is a centred 405x720 column (9:16) with dark sides.
- Round check 1 (headless Chrome with a real mouse, every row walked from a fresh start): 9 found, 9 fixed: the
  ring never drawn (fixed in the game, commit 7e55de4); R1 to R5 are one 40 s run (said in Where to start); the
  goal square is white with a yellow rim; level 2's crates are white, the orange boxes are fences; the way to the
  nearest fence; the wobble is small (how to hold the beam on it); rows with more than one question (the reply
  line); other private windows share saved data; the ring missing from this list. It also found as holding: the
  title clears past an 8 px drag, the saucer goes the way of the drag and stops on release, 8 lifts step the
  saucer up with a wider beam and the camera easing out, the card's seconds match the clock (31 s, 0:31), Retry
  gives 0:30 standing still and 0/6, a reload opens home, the column at 1920x1000.
- Round check 2 (the rows and items the fixes touched): 3 found, 3 fixed: letting go exactly at the beam's edge
  stops 1.86 m from the fence, just short of where the shake starts (1.8 m), so R6 now says to let the light lie
  over the fence's corner; 1 bucket on the way to the fence, not 2; the ring empties after the size step (said in
  R3). It found as holding: each lift adds 45 degrees of ring clockwise from the top on the served build, the
  nearest fences straight up 6.5 m, the goal square, the start screen, every other claim in this section (build
  identical to 7e55de4, ready_check, build_size, play_check 8 of 8, npm test 18).
- Cannot tell from the PC: how easy the white farmers are to find (R4), how the wobble reads to a person (R6), how
  the column looks (R9); whether R1 to R5 fit the 40 s for a person reading as they go (the low bot needs a median
  16 s); the shake is small, 2 to 3 px at a half-screen window; no look references fit a grey box.

## Results (2026-12-07)

The user's reply: R1 yes, all good. R2 yes. R3 yes. R4 yes (the farmers easy to spot, the square read as the white
things). R6 yes. R7 yes. R8 yes. R9 yes. R10 all good. R5 was not reported; the round check saw the card's seconds
match the clock (31 s, 0:31), and chat 3 fixed the one mismatch it found.

What it settles: the first visit, drag to fly, the lifts and the ring meter (after this chat's fix), the step up,
the goal's look on level 1, the wobble, the fail and Retry, home on a later visit and the portrait column all work
for a person on the PC's production build. Still unknown: R5 seen by a person; everything on the phone (the phone
round, TOR-T04 chat 5).

