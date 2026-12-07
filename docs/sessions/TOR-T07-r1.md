# TOR-T07 round 1: measuring the jitter on the iPhone 13 (~20 min: Safari, then Chrome)

## Why

Last round the game drew 58 to 60 frames a second, yet it sometimes felt jittery. This round finds out why. The
page now writes down every frame it draws: when it came, how far the game moved in it, and when your finger went
down, moved or lifted. It sends all of that to the PC by itself. There are two suspects. (1) The game moves in
fixed steps of 1/60 s, and the screen's beat does not line up with them exactly, so now and then one frame shows
no movement and the next shows two steps' worth. (2) iPhone browsers are known to miss a frame when a finger
touches down or lifts. You play a few short runs; the PC does the counting. Three of the runs are a blind test:
the same level under three links, A, B and C, where two of them smooth the movement in different ways and one
leaves it as it is now. You only say how each one felt.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery): it halves the frame rate.
- Close every private tab in Safari and every incognito tab in Chrome.
- At the bottom left of the game, small white text reads `r1-... · <your browser> · ...`. It says `sent N` once the
  PC has the log; `NOT SENT` anywhere in it means the PC got nothing: tell the chat at once.
- Each row gives its own address. Copy it from the chat's message (long-press the link, **Copy**, then paste it into
  the address bar) rather than typing it; a typo would quietly run the wrong test. The PC's address:
  `192.168.10.18:4181`.

## Rows

### Before you start

| Row | Where | What to bring back |
|---|---|---|
| R1 | Settings, **Display & Brightness**, **Auto-Lock**. Note what it is set to now, then set it to **Never**, so the phone stays awake without being touched. | What was Auto-Lock set to before (e.g. `30 seconds`)? |

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R2 | Safari: tabs button, **Private**, **+**. Go to http://192.168.10.18:4181/?round=r1-bot&test&bot=mid&level=7&again. The test bot flies level 7 by itself and starts it again after each card. Lay the phone face up and **do not touch the screen for 2 minutes**. Then go on to R3 without tapping the game. | Done? (and anything that showed on screen, such as `Paused`) |
| R3 | In the same tab, go to http://192.168.10.18:4181/?round=r1-touch&level=7&again. Play level 7 yourself by dragging, for at least 60 s. On a card ("Time's up" or a win), tap its button: it starts level 7 again; keep playing. | Did it feel jittery? (`yes`, `a little` or `no`) |
| R4 | In the same tab, go to http://192.168.10.18:4181/?round=r1-taps&test&bot=mid&level=7&again. The bot flies again, and in this run it ignores your finger. For 60 s, tap the game **about once a second** just above the white text at the bottom left, lifting straight off. | Did you see the picture hitch when your finger touched down or lifted? (`yes`, `no` or `not sure`) |
| R5 | In the same tab, go to http://192.168.10.18:4181/?round=r1-A&level=7&feel=A&again. Play level 7 by dragging for about 60 s, as in R3 (a card's button starts level 7 again); watch how smoothly the world slides under the saucer. | Link A: `smooth`, `a little jittery` or `jittery`? |
| R6 | The same with http://192.168.10.18:4181/?round=r1-B&level=7&feel=B&again. | Link B: `smooth`, `a little jittery` or `jittery`? |
| R7 | The same with http://192.168.10.18:4181/?round=r1-C&level=7&feel=C&again. | Link C: `smooth`, `a little jittery` or `jittery`? And which of A, B, C was smoothest (or `no difference`)? |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R8 | Chrome: tabs button, the incognito side, **+**. Go to http://192.168.10.18:4181/?round=r1-bot&test&bot=mid&level=7&again; the white text should now name Chrome. Lay the phone face up and **do not touch the screen for 2 minutes**. | Done? (and anything that showed on screen) |
| R9 | In the same tab, http://192.168.10.18:4181/?round=r1-touch&level=7&again: play level 7 yourself for at least 60 s, as in R3. | Did it feel jittery? (`yes`, `a little` or `no`) |
| R10 | In the same tab, http://192.168.10.18:4181/?round=r1-taps&test&bot=mid&level=7&again: 60 s of taps about once a second just above the white text, as in R4. | Did you see the picture hitch when your finger touched down or lifted? (`yes`, `no` or `not sure`) |

### After

| Row | Where | What to bring back |
|---|---|---|
| R11 | Settings, **Display & Brightness**, **Auto-Lock**: set it back to what R1 noted. | Done? |
| R12 | Anything | Anything odd: a stutter you could point to, a moment the bot stopped, `Paused` showing, `NOT SENT`. |

A row with more than one question: answer each part. Reply in one line, e.g.
`R1 30 seconds · R2 done · R3 a little · R4 no · R5 smooth · R6 jittery · R7 a little, A smoothest · R8 done · R9 no · R10 not sure · R11 done · R12 nothing`.

## Automatic (done)

- Build: `npx vite build --outDir dist-t07` of commit efc39f8's sources; preview server `tor-t07` (port 4181,
  `--outDir dist-t07`), listening on the network; the PC's Wi-Fi address 192.168.10.18, the Wi-Fi profile Private.
- `npm test`: 47 pass; `tsc --noEmit` clean. The new checks, each also run on a scratch copy with its rule broken,
  where it failed (11 copies): the 0/2 counter (a steady series has no pair; one frame 1 ms early just past a
  tick has exactly one; the same mid-tick none; a copy counting one side only failed); snap (whole-ms 16, 17, 17
  timestamps make 0/2 pairs unsnapped and none snapped; a copy with snap off failed); the sim's last two
  positions (a copy that stops updating them once the level ends failed); the frame lines (pointer counts, the
  first frame, a stop, the windows; four broken copies failed); the reader (the screen's rate with missed
  refreshes, whole-ms timestamps, pairs in stretches, a long frame near a finger down against one far from it, a
  send's next frame; five broken copies failed).
- `ready_check.mjs` on `http://localhost:4181/?test`: no script error, console error or failed request.
  `play_check.mjs` with `tools/play_check.json` on 4181: all 18 passed.
- The frames file, headless (a scratch scenario, 390x664, `round=pc-r1-bot&bot=mid&level=7&again`): 4 of 4 passed
  (level 7 ends, `&again` starts it again by itself and the bot plays it, no page error); the receiver wrote
  `docs/sessions/frames/2026-12-07T18-06-29_pc-r1-bot_Chrome-158.0.0.0.jsonl` (6,443 lines, a send every 5 s) and
  `tools/jitter_read.ts` read it. Headless Chrome draws about 160 frames a second, so this proves the file and the
  reader, not the phone. The page closed right after the run, so the last 5 s batch did not arrive: at 160 a
  second it was over the 60 KB a closing page may send; at the phone's 60 a second a batch is about 35 KB.
  The reader's first read of it counted the load's first 414 ms gap as play: it now leaves out the first second
  after the load and counts its long frames apart (the case that passed, that file: 2 long frames left out as the
  load; the case that failed, a copy that keeps the load).
- Round check 1 (`round-checker`; its own build and receiver on port 4191, headless Chrome with real touch, every
  row walked): 6 found, 6 fixed. (1) A win's Next level would move a touch run to level 8, whose frames would land
  in level 7's file: with `&again` the card's button now replays the level, a win included (the case that passed,
  `bot=mid&level=1&again`: still level 1 after the card's button; the case that failed, the same without
  `&again`: level 2). (2) A keep-awake tap that slid steered the bot in TOR-T04 r2, and here a 20 px slide stopped
  it each time: a finger never steers the test bot now; R4 and R10 ask instead whether a touch or lift showed a
  hitch. (3) A frames batch that did not arrive was lost with no sign: it is now put back for the next send, the
  status line adds `frames NOT SENT`, and the reader reports holes in a file (each new test failed on a copy with
  its rule broken). (4) The status line could not be read over white ground: it has a dark outline. (5) A typo in a
  long address would quietly run the wrong mode: the rows say to copy each link, and each file's head names its
  mode, read before the answers are used. (6) R3 asked two things in one: now one. It found as holding: every link
  loads level 7; `&again` replays after a win and after time's up; the taps' spot is clear of the card's button;
  each frames file arrived with the taps' downs and ups counted (64 of 64); the status line does not give away the
  mode; Retry works in every touch run; no page errors in 10 runs; the message holds every row.
- Cannot tell from the PC: that drawing between ticks looks smoother on the phone (R5 to R7); taps near the
  browsers' bottom bars on iOS 27; the phone's frame pacing (headless Chrome draws about 165 a second).
- Round check 2 (the fixed rows and items): 4 found, 2 fixed, 2 left. Fixed: the test count here (47, not 44);
  the addresses were code, which a chat may not make a link to long-press: they are plain links now. Left: with
  `&again` the win card's button still reads "Next level" while it replays level 7 (R3 says so); a Wi-Fi outage of
  about 5 minutes would make the put-back batch too big for the receiver, with `frames NOT SENT` showing the whole
  time. It found as holding: a sliding tap every second leaves the bot's run unchanged (0 of 47 positions differ;
  the old build differed in 62 of 62), and a run with no bot still steers; `&again` replays level 7 after a win
  (without it, level 8) and after time's up, and the bot's runs restart by themselves; the receiver stopped for
  12 s mid-run: the line showed `frames NOT SENT`, then `sent 3`, and the file came out whole (0 holes; a copy with
  500 lines cut reads 1 hole of 5.37 s); the outlined status line reads over the whitest ground; the message holds
  every row.

## Results (2026-12-07, iPhone 13, iOS Safari 27.2 and iOS Chrome 158)

The user's reply: `R1 set, it was 30 seconds · R2 done, game played itself · R3 done, no · R4 done, not sure · R5
done, smooth · R6 done, but everything was stretched/distorted, a little jittery · R7 done (A was probably best?) ·
R8 done, but it didn't start next level by itself, had to start it myself · R9 done, no · R10 done (yes? not
sure?) · R11 done · R12 no`. Nine frames files and nine events files arrived (`docs/sessions/frames/` and
`docs/sessions/events/`, `2026-12-07T18-*_r1-*_iOS-*`), every one whole (0 holes), read with
`tools/jitter_read.ts` and a scratch script for the long frames after a finger down and the pairs by second. Each
file's head names its mode: A between, B off, C snap, the rest off, as meant.

- **The timestamps** come in whole milliseconds on both browsers (`performance.now()` steps by 1 ms; 100% of frame
  timestamps whole), 16 or 17 ms apart; their spread is 0.5 ms with no finger on the screen and 1.0 to 1.7 ms while
  a finger is on it. The screen runs at 59.995 Hz (Safari bot run, 148 s) and 60.022 Hz (Chrome bot run, 109 s).
- **Lead 1 holds: the 0/2 tick pattern comes in stretches, touch or not.** The bot runs with no finger on the
  screen: Safari 1.34 pairs a second, in 20 of 148 seconds, in blocks of 3 to 7 s with 20 to 40 s of none between;
  Chrome 1.12 a second, 11 of 110 seconds, blocks up to 4 s. The touch runs with the mode off: 1.13 (Safari R3),
  3.14 (Safari R6, link B: blocks of 5, 9 and 10 s) and 1.27 (Chrome R9) a second. The game's own step stays short
  (median 2 ms, longest 13), and its work starts within 1 ms of the frame's timestamp in every run.
- **Lead 2 holds too: a finger touching down costs a frame.** In the tap runs, 272 of 278 taps (Safari) and 246 of
  249 (Chrome) were followed by a frame of 26 to 40 ms (median 33 to 34) about 35 ms after the touch, then one of
  about 5 ms; a finger lifting cost none (0 of 278, 0 of 249). In the touch runs every finger down had one (4 of 4,
  5 of 5, and 22 of 24 in A, B, C); frames while a finger moves had none over 25 ms (0 of about 3,500 a run). With
  no finger near, long frames are almost absent (0 to 4 a run). This matches WebKit bug 273336 (research A4), on the
  iPhone 13 with iOS 27.2. The long frame runs 2 ticks, so each touch down is also a jump.
- **The blind feel runs** (Safari, level 7 by touch): A, drawing between ticks: "smooth", and "probably best"; B,
  as the game is now: "a little jittery", and "everything was stretched/distorted"; C, snap: no rating at first.
  The user's read-back answers: A felt smoothest, by a small margin ("I agree"); C "a little" (jittery, read as
  `a little jittery`); B's "stretched/distorted" was the picture squashed or out of shape, as if the screen's
  proportions were wrong (answer b), not the motion. The page saw no resize in B and the same 390x699 viewport as
  every Safari run, and B ran the same code as R3 (mode off), where the user saw nothing of the kind; B's first try
  reached step 5, the widest view of the run [I, a lead only]. Its cause is unknown. In
  the files, snap cut the pairs to 0.25 a second (C) against 3.14 (B), and drawing between ticks leaves the pairs in
  the sim (1.15, A) but draws past them.
- **Felt, per run with the mode off:** R3 "no" jitter, R9 "no", R6 (B) "a little jittery"; R4 and R10, a hitch at
  touch down: "not sure", "yes? not sure?".
- **R8 did not restart by itself** because the link that loaded lacked `&again` (the file's head:
  `?round=r1-bot&test&bot=mid&level=7`), so the user started level 7 again by hand: the run's 2 touches are those.
  Not a fault of the build.
- **What it means for the fix** [I]: the stretches are the felt jitter's likely cause: the run where the user felt
  jitter with the mode off (B) is the one with the most and longest stretches, and the one mode that draws past
  them (A) was "smooth" and picked as best. The touch-down frame is real on every touch down but was felt as "not
  sure"; no page-side cure is known for it (research A4). Drawing between ticks also places the frame after a
  touch-down correctly, so it lessens the jump that comes with the missed frame.
