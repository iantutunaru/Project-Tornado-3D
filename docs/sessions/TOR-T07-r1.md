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
