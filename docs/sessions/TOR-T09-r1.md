# TOR-T09 round 1: four speeds, blind, on the iPhone 13 (~15 min, Safari)

## Why

Player 1 said the saucer was too slow, three times, and that it did not feel like piloting a UFO. This round puts
four ways for the saucer to move behind four links, A to D, in a shuffled order: one of them is the game as it is
today. You fly each one and say how it felt. Which letter is which is fixed in the code already, and the chat tells
you after you pick. The pick sets the saucer's speed for the rest of the game; the level clocks are fitted to it
afterwards, in the next ticket.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery).
- Safari: tabs button, **Private**, **+**. Close any other private tabs first. Every row runs in this one tab.
- Each row gives its own addresses. Copy each from the chat's message (long-press the link, **Copy**, then paste it
  into the address bar) rather than typing it. The PC's address: `192.168.10.18:4180`.
- The clock at the top reads 99:00 and never runs out in this round, so take your time and reach the biggest size on
  every link.
- At the bottom left, small white text reads `t09-... · Safari · ...`. It says `sent N` once the PC has the log;
  `NOT SENT` anywhere in it means the PC got nothing: tell the chat at once.
- In each of R1 to R4: first play level 1 until you win (beam up 5 farmers; it can be won in a few seconds, so fly
  around for about 20 s before the fifth; if you win sooner, paste the same address again), then paste the row's second address and play level 4 until you lift the
  barn (you need to grow to the biggest size for it).
- On the win card, the button reads **Next level** but starts the same level again: don't tap it, paste the next
  address instead. The card's large "s to spare" number is the 99-minute clock.
- `Paused` when you come back from copying a link is the old page: don't tap it, paste the new link; the new page
  starts by itself.

## Rows

"Early" means while the saucer is small (level 1 and the start of level 4); "late" means the last two sizes on
level 4, before the barn.

| Row | Where | What to bring back |
|---|---|---|
| R1 | Link A: http://192.168.10.18:4180/?round=t09-A&fly=A&level=1&noclock&again until you win, then http://192.168.10.18:4180/?round=t09-A&fly=A&level=4&noclock&again until you lift the barn. | Early: `too slow`, `right` or `too fast`? Late: the same three? |
| R2 | Link B: http://192.168.10.18:4180/?round=t09-B&fly=B&level=1&noclock&again until you win, then http://192.168.10.18:4180/?round=t09-B&fly=B&level=4&noclock&again until you lift the barn. | Early and late: `too slow`, `right` or `too fast`? |
| R3 | Link C: http://192.168.10.18:4180/?round=t09-C&fly=C&level=1&noclock&again until you win, then http://192.168.10.18:4180/?round=t09-C&fly=C&level=4&noclock&again until you lift the barn. | Early and late: `too slow`, `right` or `too fast`? |
| R4 | Link D: http://192.168.10.18:4180/?round=t09-D&fly=D&level=1&noclock&again until you win, then http://192.168.10.18:4180/?round=t09-D&fly=D&level=4&noclock&again until you lift the barn. | Early and late: `too slow`, `right` or `too fast`? |
| R5 | Fly any of A to D again on level 4 if you need to compare. | Which one felt most like piloting a UFO? Your pick, and a second if one came close (two letters, best first). |
| R6 | Your pick, 20% slower and 20% faster: the two addresses in your pick's line below, level 4 each, until the barn. | Slower, as is (R1 to R4), or faster: which felt best? (`0.8`, `1` or `1.2`) |
| R7 | Anything | Anything odd: a moment the speed felt wrong for a reason you could point to (a size step, a turn, letting go), `NOT SENT`, `Paused` in the middle of play. |

R6's addresses:

| Pick | 20% slower | 20% faster |
|---|---|---|
| A | http://192.168.10.18:4180/?round=t09-A-k08&fly=A&k=0.8&level=4&noclock&again | http://192.168.10.18:4180/?round=t09-A-k12&fly=A&k=1.2&level=4&noclock&again |
| B | http://192.168.10.18:4180/?round=t09-B-k08&fly=B&k=0.8&level=4&noclock&again | http://192.168.10.18:4180/?round=t09-B-k12&fly=B&k=1.2&level=4&noclock&again |
| C | http://192.168.10.18:4180/?round=t09-C-k08&fly=C&k=0.8&level=4&noclock&again | http://192.168.10.18:4180/?round=t09-C-k12&fly=C&k=1.2&level=4&noclock&again |
| D | http://192.168.10.18:4180/?round=t09-D-k08&fly=D&k=0.8&level=4&noclock&again | http://192.168.10.18:4180/?round=t09-D-k12&fly=D&k=1.2&level=4&noclock&again |

A row with more than one question: answer each part. Reply in one line, e.g.
`R1 <early>, <late> · R2 <early>, <late> · R3 ... · R4 ... · R5 <letter>, then <letter> · R6 <0.8, 1 or 1.2> · R7 nothing`.

## Automatic (done)

- Build: `npm run build` of commit 9c485d3's sources; preview server `tor-preview` (port 4180), listening on the
  network; the PC's Wi-Fi address 192.168.10.18, the Wi-Fi profile Private.
- `npm test`: 60 pass; `tsc --noEmit` clean. The new checks (`src/sim/speed.test.ts`): each variant's check passes
  on its own variant and fails on the other three in the same run; momentum's build-up, turn cost and reset, and
  `k`, each checked against its exact number.
- The game as it is today is untouched: the bite batch at 30 seeds over all ten levels gives the same table before
  and after the change (and a different one on other seeds, so the comparison can fail).
- `ready_check.mjs` on `http://localhost:4180/?test&fly=A&level=4&noclock`: no script error, console error or
  failed request. `play_check.mjs` with `tools/play_check.json` on 4180: all 23 passed. Its new run has 6 rows: the 4
  that test a variant, `k`, a blind letter, a held drag or the clock failed when pointed at the wrong variants in a
  scratch copy; the level_start row and the no-page-errors row passed there, as they do not depend on the variant.
- Which letter is which is fixed in the code and logged in each events file; the chat reads it only after the
  user's answers.
- Round check 1 (`round-checker`; its own byte-identical build on port 4199, events to scratch; all 16 links run
  headless): 6 found, 6 fixed. (1) This list let a reader work out one letter's variant: reworded. (2) The play
  check's fail-case wording was wrong (4 of 6 failed, not 4 of 4): corrected. (3) The win card's button reads Next
  level and shows a large "s to spare": Where to start now says so. (4) The chat's message lacked Where to start:
  the message now carries it. (5) The reply example named letters: now neutral. (6) Level 1 can be won in under
  4 s, too short to judge early speed: Where to start asks for about 20 s of flying first. Held: each link loads
  its level and variant with no page error, `level_start` logs the variant, the 99:00 clock, the screen never
  names a variant, level 4's barn needs the biggest size and the button keeps level 4 on level 4; `npm test` 60 of
  60, the bite batch identical before and after. Cannot tell: the 15 minutes and the feel itself (the phone round).
- Round check 2 (on the fixed parts, by reading): 2 found, 2 fixed: R5's own example still named letters (now
  "two letters, best first"); a win on level 1 before 20 s had no instruction (now: paste the same address again).
  Held: fixes 1, 2, 3 and 6 true of the build; each row asks one thing.

## Results (2026-12-07)

The user's reply: "R1 - too slow · R2 - too slow (even slower than R1) · R3 - right · R4 - too fast · R5 - R3 - fast
and agile, but no so fast that it's hard to control · R6 - R3 felt the best · R7 - all good".

| Row | Letter (read after the reply) | The user | The events files |
|---|---|---|---|
| R1 | A, momentum | too slow (read as early and late) | level 1 won in 6.5, 6.47, 6.88 s; level 4 in 31.1 s |
| R2 | B, today | too slow, slower than A | level 1 in 7.3 s; level 4 in 51.92 s |
| R3 | C, constant on screen | right | level 1 in 5.1 s; level 4 in 28.7 s |
| R4 | D, faster flat | too fast | level 1 in 5.78 s; level 4 in 26.83 s |
| R5 | | C: "fast and agile, but not so fast that it's hard to control" | |
| R6 | | "R3 felt the best", read as C at k 1 | no file for any k link: not flown |
| R7 | | all good (no surge at a size step reported, TOR-T09-Q7) | |

What the files show beside the reply: every file's head is Chrome 158 on Windows, a 2048x1018 window, landscape,
the PC's GPU: the round ran on the PC with the mouse, not on the iPhone 13 the checklist names. Level 1 was won in
5 to 7 s, not after the 20 s of flying asked. What it settles: C is the pick on the PC. Still unknown: whether the
pick and its amount hold on the phone in portrait.
