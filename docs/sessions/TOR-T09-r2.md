# TOR-T09 round 2: the picked speed on the iPhone 13 (~8 min, Safari, portrait)

## Why

Round 1's pick ran on the PC with the mouse. The game is made for a phone held upright and a thumb, so this round
flies four links on the iPhone: round 1's pick at three amounts, and one other speed from round 1. They come as
links 1 to 4 in a shuffled order; the chat says which was which after your reply. Each address holds its settings
in plain text: paste it without reading it, and judge by how it feels in your hand.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- **On the iPhone**, held upright, on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery).
- Safari: tabs button, **Private**, **+**. Close any other private tabs first. Every row runs in this one tab.
- Copy each address from the chat's message (long-press the link, **Copy**, then paste it into the address bar)
  rather than typing it. The PC's address: `192.168.10.18:4180`.
- At the bottom left, small white text reads `t09r2-<link> · <browser> · ...`. Its middle part must read
  `iOS-Safari-` followed by a number (e.g. `iOS-Safari-27.2`). Anything else (`Chrome-...` is the PC,
  `iOS-Chrome-...` is Chrome on the phone, `Safari-...` without `iOS-` is Request Desktop Website, `iOS-Safari-unknown`
  is a browser inside another app): stop and tell the chat. It says `sent N` once the PC has the log; `NOT SENT`
  anywhere in it means the PC got nothing: tell the chat at once.
- Each row is level 4: play until you lift the barn (you need to grow to the biggest size for it). The clock reads
  99:00 and never runs out.
- On the win card, the button reads **Next level** but starts level 4 again: don't tap it, paste the next address
  instead. The card's large "s to spare" number is the 99-minute clock.
- `Paused` when you come back from copying a link is the old page: don't tap it, paste the new link; the new page
  starts by itself.

## Rows

"Early" means the first sizes, from the start; "late" means the last two sizes, before the barn.

| Row | Where | What to bring back |
|---|---|---|
| R1 | Link 1: http://192.168.10.18:4180/?round=t09r2-1&fly=C&k=1.2&level=4&noclock&again until you lift the barn. | Early and late: `too slow`, `right` or `too fast`? |
| R2 | Link 2: http://192.168.10.18:4180/?round=t09r2-2&fly=D&level=4&noclock&again until the barn. | Early and late: `too slow`, `right` or `too fast`? |
| R3 | Link 3: http://192.168.10.18:4180/?round=t09r2-3&fly=C&level=4&noclock&again until the barn. | Early and late: `too slow`, `right` or `too fast`? |
| R4 | Link 4: http://192.168.10.18:4180/?round=t09r2-4&fly=C&k=0.8&level=4&noclock&again until the barn. | Early and late: `too slow`, `right` or `too fast`? |
| R5 | Fly any of links 1 to 4 again if you need to compare. | Which link felt best on the phone, and a second if one came close (two numbers, best first)? |
| R6 | Anything | Anything odd: a moment the speed felt wrong for a reason you could point to (a size step, a turn, letting go), `NOT SENT`, `Paused` in the middle of play. |

A row with more than one question: answer each part. Reply in one line, e.g.
`R1 <early>, <late> · R2 <early>, <late> · R3 ... · R4 ... · R5 <number>, then <number> · R6 nothing`.

## Automatic (done)

- The same build as round 1: commit 9c485d3's sources on the preview server `tor-preview` (port 4180), listening on
  the network; the PC's Wi-Fi address 192.168.10.18, the Wi-Fi profile Private. No code changed since round 1
  (only docs were committed).
- Round 1's checks hold for this build: `npm test` 60 pass; `play_check.mjs` all 23 passed.
- The order of links 1 to 4 was drawn at random; the files' `level_start` holds each link's variant and amount.
- Round check 1 (`round-checker`; a byte-identical build on its own receiver, port 4198, with the phone's own Safari
  user agent in a portrait view): 3 found, 3 fixed. (1) The first draft named each link's amount, in a fixed order
  with round 1's pick first: now links 1 to 4 in a drawn order, the addresses still show their settings, which the
  Why says. (2) The browser check missed Safari with Request Desktop Website (`Safari-...`) and a browser inside
  another app (`iOS-Safari-unknown`): both named now. (3) Round 1's events and frames files were not committed:
  committed with this list. Held: each of the four links loads level 4 at 99:00 with its variant and amount, no page
  error, `iOS-Safari-27.2` on the status line; a fresh build is byte-identical to the one served; `npm test` 60 of
  60; `play_check` 23 of 23. Cannot tell: the feel and the minutes; whether the phone reaches the PC right now
  (it did earlier today); the status line's look in real WebKit.
- Round check 2 (the fixes only; the four rewritten links on a scratch build with the phone's Safari user agent): 0
  found. Each link loads level 4 with the variant and amount the drawn order gives and shows only `t09r2-<n>`; a
  probe judging link 1 against the wrong amount failed, as it should; the browser cases match the page's labels.

## Results (2026-12-07)

The user's reply: "R1 - right · R2 - right · R3 - too slow · R4 - too slow · R5 - ok · R6 - all good".

| Row | Link (read after the reply) | The user | The events files |
|---|---|---|---|
| R1 | 1: C, k 1.2 | right | iOS-Safari-27.2, 390x699 portrait; won in 36.9 s; fps 59.5 to 60 |
| R2 | 2: D, faster flat | right | no file for link 2: a second link 1 file (C, k 1.2) starts when R2 would, won in 29.05 s; read as link 1 flown twice |
| R3 | 3: C, k 1 | too slow | flown briefly, barn not reached; fps 58.8 to 60 |
| R4 | 4: C, k 0.8 | too slow | flown briefly, barn not reached; fps 59.1 |
| R5 | | "ok": no link named | |
| R6 | | all good | |

**Later the same evening:** a link 2 file (D, faster flat; iOS-Safari-27.2, portrait, about 20 s, barn not
reached, fps 59.7 and 59.9) arrived at 21:15 UTC, after the chat's read-back, and the user then wrote "R2 - too slow
on turns": R2 is D, flown late; the second link 1 file was a repeat of link 1. The chat first read R2 as that repeat
and said so in its question; corrected in TOR-T09-Q11.

What it settles: on the iPhone in portrait, C at k 1.2 felt right and C at k 1 and 0.8 too slow; D was not flown.
Read back to the user as the pick, C at k 1.2 (two thirds of the view's radius a second), before the rules change.
