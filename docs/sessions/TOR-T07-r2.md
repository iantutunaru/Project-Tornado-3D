# TOR-T07 round 2: the smoothness fix, blind, on the iPhone 13 (~15 min: Safari, then Chrome)

## Why

Round 1 found the cause of the jitter: the game moves in fixed steps of 1/60 s, and the screen's beat drifts against
them, so for a few seconds at a time one frame shows no movement and the next shows two steps' worth. Link A of
round 1, which drew the saucer and the camera partway between the last two steps, felt smoothest. That is now the
game's own way of drawing. A second version changes the timing a little more; this round finds out whether that
helps. This round compares, blind, three links: the game as it was before the
fix, the fix, and the fix with that extra touch. You only say how each one felt. The page measures the frame rate
and sends it to the PC by itself.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery): it halves the frame rate.
- Close every private tab in Safari and every incognito tab in Chrome.
- At the bottom left of the game, small white text reads `r2-... · <your browser> · ...`. It says `sent N` once the
  PC has the log; `NOT SENT` anywhere in it means the PC got nothing: tell the chat at once.
- Each row gives its own address. Copy it from the chat's message (long-press the link, **Copy**, then paste it into
  the address bar) rather than typing it. The PC's address: `192.168.10.18:4181`.
- In every row: play level 7 yourself by dragging for about 60 s and watch how smoothly the world slides under the
  saucer. On a card ("Time's up" or a win), tap its button: it starts level 7 again (on a win it reads Next level;
  it still starts level 7); keep playing.
- `Paused` when you come back from copying a link is the old page: don't tap it, paste the new link; the new page starts by itself.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to http://192.168.10.18:4181/?round=r2-Z&level=7&feel=Z&again and play for about 60 s. | Link Z: `smooth`, `a little jittery` or `jittery`? |
| R2 | In the same tab, http://192.168.10.18:4181/?round=r2-Y&level=7&feel=Y&again, about 60 s. | Link Y: `smooth`, `a little jittery` or `jittery`? |
| R3 | In the same tab, http://192.168.10.18:4181/?round=r2-X&level=7&feel=X&again, about 60 s. | Link X: `smooth`, `a little jittery` or `jittery`? And which of X, Y, Z was smoothest in Safari (or `no difference`)? |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R4 | Chrome: tabs button, the incognito side, **+**. Go to http://192.168.10.18:4181/?round=r2-Y&level=7&feel=Y&again (the white text should now name Chrome), about 60 s. | Link Y: `smooth`, `a little jittery` or `jittery`? |
| R5 | In the same tab, http://192.168.10.18:4181/?round=r2-X&level=7&feel=X&again, about 60 s. | Link X: `smooth`, `a little jittery` or `jittery`? |
| R6 | In the same tab, http://192.168.10.18:4181/?round=r2-Z&level=7&feel=Z&again, about 60 s. | Link Z: `smooth`, `a little jittery` or `jittery`? And which of X, Y, Z was smoothest in Chrome (or `no difference`)? |

### After

| Row | Where | What to bring back |
|---|---|---|
| R7 | Any of the runs | Did the picture ever look squashed, stretched or out of shape, as in round 1's link B? If so, which link and browser? (`no`, or e.g. `yes, Safari Y`) |
| R8 | Anything | Anything odd: a stutter you could point to, `Paused` showing in the middle of play, `NOT SENT`. |

A row with more than one question: answer each part. Reply in one line, e.g.
`R1 smooth · R2 a little jittery · R3 smooth, X smoothest · R4 jittery · R5 smooth · R6 smooth, no difference · R7 no · R8 nothing`.

## Automatic (done)

- Build: `npx vite build --outDir dist-t07` of commit ee83b3b's sources; preview server `tor-t07` (port
  4181, `--outDir dist-t07`), listening on the network; the PC's Wi-Fi address 192.168.10.18, the Wi-Fi profile
  Private.
- `npm test`: 52 pass; `tsc --noEmit` clean. The new checks (`src/platform/smooth.test.ts`), each also run on a
  scratch copy with its rule broken, where it failed: on whole-ms timestamps (16, 17, 17 ms, and a 59.995 Hz beat)
  the sim's own position steps 0 to 2 ticks a frame while the drawn saucer steps 0.9 to 1.1 (a copy drawing the last
  tick failed: 0 to 2); with snap the drawn saucer steps exactly one tick a frame, without it 0.96 to 1.02 (a copy
  with snap off failed). The reader's new measure (`tools/jitter_read.ts`, 3b3162e): the drawn saucer's step a
  frame, by the mode the file's head names; on whole-ms timestamps between ticks gives 0 stalls or jumps and the last
  tick over 300 (a copy ignoring the time owed failed, and a copy ignoring the head's mode failed). On round 1's
  files: A 0 of 5,263 one-refresh frames, C 56 of 5,154, B 554 of 5,095.
- `ready_check.mjs` on `http://localhost:4181/?test`: no script error, console error or failed request.
  `play_check.mjs` with `tools/play_check.json` on 4181: all 18 passed.
- A dry run of the round's links (headless Chrome, 390x664, a scratch scenario with the test bot on level 7 for
  12 s a link): all 5 checks passed, no page error; a frames file arrived for each link and its head named the
  mode its letter gives, a different one for each letter, and the game's default with no letter (files kept in the
  chat's scratch folder, not in git).
- Which letter is which is in `src/main.ts` (FEEL) and each frames file's head; the chat reads it only after the
  user's answers.
- Round check 1 (`round-checker`; its own build of HEAD on port 4192, identical to dist-t07; headless Chrome with
  touch on the user's four exact links; r1's nine phone files replayed through the real sim in each mode): 5 found,
  5 fixed. (1) A page left open in the Claude app's browser pane kept writing a stray events file on 4181: the tab
  is closed and the file deleted. (2) The Why said snap "should take out" a wobble, which is not measured and would
  steer a blind pick (the replay: snap only trims the drawn step's spread, 0.079 to 0.060 tick in Safari's touch
  run): it now says the round finds out. (3) Reading the results by 0/2 tick pairs would rank snap first by design:
  the round is read by the drawn saucer's step a frame (`tools/jitter_read.ts`: ticks plus the change in the time
  owed, or ticks alone where the head says 'off'). The files separate the game as it was from the two cures; X
  against Z is decided by the user's feel, since snap makes X's step exactly one tick by design. (4) R8 asked about `Paused`, which shows every time the user comes back from copying a link: Where to
  start says so, and R8 asks only about one in the middle of play. (5) A win's card reads "Next level" while
  `&again` replays level 7: Where to start says so. It found as holding: the user's four links load level 7 with no
  page error and the status line names no mode; each frames file's head names its letter's mode; through the test
  hook, the sim saucer's screen position stays fixed with Y (the camera on the last tick) and moves up to 1.8 px with
  X and Z; a pause holds the clock in every mode; a restart starts with no gap to slide across; lifts follow the
  drawn saucer; replaying r1's gaps, Y keeps 52 to 248 frames of 0 or 2 ticks a file and X and Z none except beside
  real missed frames. Cannot tell from the PC: how each link feels on the phone, R7's squash, whether a copied link
  loses its end (each file's head shows the link that loaded).
- Round check 2 (the fixed rows and items): 4 found, 4 fixed. (1) Where to start told the user to tap `Paused` after
  copying a link, but that screen is the previous row's page (in round 1 every page's only pause came as the user
  left it, and each new page started by itself): it now says not to tap it and to paste the new link. (2) The
  reading note now says the drawn step is the ticks alone for 'off'. (3) The files rank X above Z by design: X
  against Z is the user's feel. (4) The test count: 52. It found as holding: nothing writes to the round's folders
  (4181 listening, no connection, no new file); the Why names no letter and no expected result; the frames lines hold
  what the reader needs, the `owed` the view draws with; R8 and the card line match the code; the message holds R1
  to R8 with the checklist's letters and links. Cannot tell: whether the browser-pane tab is closed (nothing was
  written for 3.5 minutes; the chat closed it); a card restart starts a fresh sim, which can add about one stall
  frame a restart in X and Z.

## Results (2026-12-07, iPhone 13, iOS Safari 27.2 and iOS Chrome 158)

The user's reply: `R1 - smooth · R2 - a little jittery? · R3 - smooth. But R1 felt smoothest · R4 - a little jittery ·
R5 - smooth · R6 - smoothest? · R7 - no, all good · R8 - no, all good`. Six frames files and six events files arrived
(`docs/sessions/frames/` and `docs/sessions/events/`, `2026-12-07T19-*_r2-*_iOS-*`), every one whole (0 holes), read
with `tools/jitter_read.ts` and the kit's `fps_read.py`; each file's head names the mode its letter gives (X
snap+between, Y off, Z between). A seventh pair, `r1-C` at 19:34:50, was Safari reloading round 1's last tab for 6 s
before R1's link was pasted (no touch, the new build's default mode): left out and deleted.

- **Felt** (the letters read after the answers): Z, drawing between ticks: Safari "smooth" and smoothest of the
  three; Chrome "smoothest?". Y, the game as it was: "a little jittery?" in Safari, "a little jittery" in Chrome.
  X, between with snap: "smooth" in both. Read back to the user before it is built on (R2's and R6's question
  marks).
- **The drawn saucer** (stalls or jumps of the saucer on screen, frames one refresh long): Y 99 of 2,667 in Safari
  (2.2 a second, 4%) and 172 of 2,668 in Chrome (3.8 a second, 6%); Z 0 of 2,660 and 0 of 2,500; X 0 of 2,403 and
  0 of 2,361. The spread around one tick a frame: Y 0.19 and 0.25, Z 0.074 and 0.087, X 0.058 and 0.071 (X's lower
  by design: snap makes its step exactly one tick). The sim itself still runs 0/2 tick pairs in Z (1.9 and 2.0 a
  second, in stretches up to 7 s), which the drawing no longer shows.
- **The frame bar holds in every run** (average at least 58, no second under 50): Safari Z 59.9 / worst second 59,
  Y 59.9 / 59, X 59.9 / 58; Chrome Y 59.8 / 57, X 59.9 / 58, Z 59.9 / 58. The game's step: median 2 ms, longest 9;
  0 to 4 frames over 25 ms a run.
- **R7, the squashed picture:** not seen in any run ("no, all good"); round 1's link B stays unexplained.
- **R8:** nothing odd.
- **What it means** [I]: the stall-and-jump on screen is gone in both cures, and the run with it (Y) is the one felt
  as jittery in both browsers. The user's pick between the cures is Z, drawing between ticks alone, in Safari, and
  Z again in Chrome by R6's reading; snap's lower spread was not felt as smoother.

