# TOR-T32 round 3: the game as it ships, measured where a player can get (~55 min, Safari then Chrome; the phone lies still for most of it)

## Why

Round 2 showed that the two ways of drawing less (off screen not sent, back faces off) bring the phone to the bar almost
everywhere; both are now on in the game. The last misses came from the biggest saucer stood over a part of the map no
player sees that way: every thing still standing, the biggest size on levels that never reach it. You chose to measure
what a player can meet (TOR-T32-Q15): the test bot now plays each level first, the way a slow player does, up to the
biggest size that level reaches in play, and only then the saucer stands still. Counted on the PC this way, 18 of the 20
levels stay under what the phone handled in round 2. Level 18's heaviest place lands between round 2's last pass and its
first miss, so only the phone can tell; level 20's is just past that first miss, so a miss there is likely. You chose to
measure them as they are and thin the trees only where the phone misses (TOR-T32-Q16).

This round measures that on the phone: each level played by the bot, then its spots, then 30 s holds at the heaviest
spots, those two among them. You start one page and leave the phone alone. Then you fly level 20 for a minute and a half from a fresh start,
to feel whether anything stutters, and a short list runs in Chrome.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list): https://192.168.10.18:4444 .
- The phone **off its charger** (a charging phone runs warmer), charged above 60%, on the same Wi-Fi as the PC.
- **Low Power Mode off** (Settings, Battery): with it on, the phone draws at most 30 pictures a second.
- **Tailscale off** for the round: Settings, **VPN**, switch it off if it shows Connected. Back on in R6.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), and every
  incognito tab in Chrome (tabs button, the incognito side, close each).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop and tell
  the chat which row.
- At the bottom left, small white text reads `t32-3-a · iOS-Safari-... · sent N`. Its middle part changes as the page moves on
  (`t32-3-scan01` to `t32-3-scan20`, then the holds `t32-3-h..`, then `t32-3-a2`). `NOT SENT` anywhere: note the name beside it.
- On each page the saucer first flies by itself for a few seconds to a minute (the bot playing), then stands still: that is
  how the list should look.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Three settings changed for the round** (each put back in R6). (1) Settings, **Display & Brightness**, **Auto-Lock**: note what it is now, then **Never**, so the screen stays on while nobody touches it. (2) Control Centre (swipe down from the top right): note whether the **Portrait Orientation Lock** (a padlock in a round arrow) is on, then turn it **on** (the tile turns white with the padlock in colour), so the picture never turns sideways on the table. (3) Control Centre, **Focus**: note whether a Focus is on, then **Do Not Disturb** on, so no banner or call covers the game. | The old Auto-Lock value, whether the lock was on and whether a Focus was on, e.g. `30 seconds, lock on, focus off`. |
| R2 | Safari, tabs button, **Private**, **+**. Paste https://192.168.10.18:4444/?rows=3&seq=0&round=t32-3&test&fresh&noclock . Level 6 opens and the saucer flies by itself. Check the white text says `t32-3-a` and, within a few seconds, `sent`. Then lay the phone **flat on the table, face up, its top edge away from you**, and leave it for **about 36 minutes** (start a timer on another device or glance at the clock). Don't touch it, don't lock it, don't switch apps. The page reloads itself 25 times: level 6, levels 1 to 20, a few levels again, level 6 again. At the end it stops on `Paused` with `all rows done` in the white text: **don't tap it**, just read the text. If it shows `Paused` **without** `all rows done`, tap once on the words **Tap to continue** (not on Restart or Home, which end the list) and the list goes on; note the name in the white text for R7. | `done` if you find `all rows done`, and roughly how many minutes it took. If after **50 minutes** there is no `all rows done`: the name in the white text at that moment, or what Safari shows instead (an error page has no white text). |
| R3 | In the same private tab, paste https://192.168.10.18:4444/?round=t32-3-fly&test&level=20&noclock&fresh . Level 20 opens with the small saucer. **Start flying as soon as the map shows**, and play for **about a minute and a half**, as you would: swallow what you can, grow, cross the map. | Did it feel smooth? `smooth`, or the jerks you could point to: how often, and what you were doing. Did anything look wrong (a model missing, a hole, something flickering)? `no`, or what and where. |
| R4 | **Chrome**, tabs button, the incognito side, **+**. Paste https://192.168.10.18:4444/?rows=3c&seq=0&round=t32-3c&test&fresh&noclock . Level 6 again; the white text says `t32-3c-a` and names Chrome. Lay the phone on the table as in R2 and leave it **about 7 minutes**; the page reloads itself 4 times and stops on `Paused` with `all rows done`: don't tap it. If it shows `Paused` without `all rows done`, tap once on the words **Tap to continue** (not on Restart or Home) and note the name for R7. | `done` if you find `all rows done`; if after **12 minutes** there is none, the name in the white text. |
| R5 | In the same incognito tab, paste https://192.168.10.18:4444/?round=t32-3c-fly&test&level=20&noclock&fresh . As R3, in Chrome: start flying at once, about a minute and a half. | `smooth`, or the jerks you could point to; anything that looked wrong. |
| R6 | **Undo:** close the private tab in Safari and the incognito tab in Chrome; Auto-Lock back to the value from R1; the Portrait Orientation Lock off again if it was off; Do Not Disturb off unless a Focus was on before; Tailscale back on if you use it. | `done`. |
| R7 | Anything, any row | Anything odd: a page that looked broken, a warning, `NOT SENT`, the phone warm or hot when you picked it up. |

Reply in one line, e.g. `R1 30 seconds, lock on, focus off · R2 done, 36 min · R3 smooth, no · R4 done · R5 smooth, no · R6 done · R7 nothing`.

## Undo

R1's three settings and Tailscale are put back in R6. Closing the private and incognito tabs forgets the game's state;
nothing is written anywhere else.

## Automatic (done)

- Build: `npm run build` of af7f344 plus this chat's docs (no code changed since da0423a), `game-j0sLE9t5.js`. The servers
  `tor-preview` (4180) and `tor-preview-https-4444`, started by chat 4 with the same `vite.config.ts` and receiver (unchanged
  since 386b681), serve it: 4444 at the Wi-Fi address 192.168.10.18 answers with `game-j0sLE9t5.js` in its page and with the file itself (200, text/javascript, 260,684 bytes; a made-up
  `game-NOTREAL1.js` gets the page instead, text/html, 1,125 bytes, so a 200 alone proves nothing). npm test 448 of 448 and tsc clean at da0423a (chat 7, and the coordinator at af7f344).
- The lists are chat 7's (`ROUND3_ROWS` by `&rows=3`, `ROUND3_CHROME_ROWS` by `&rows=3c`, `src/platform/stand.ts`; their tests
  each failed by mutated copies in chat 7). The holds at level 20 (18, 18) and level 18 (-16, 48) are in both (TOR-T32-Q16).
- The Chrome list headless, to its end (scratch `list_run.mjs`, 390 x 699 at 2x, on 4180, no `round=` so nothing sent): 5 rows,
  each played by the low bot, stopped, stood its 36 s and went on by itself; the last paused with `all rows done`; 373 s in all
  (70, 80, 88, 64, 70 s); no script error, console error or failed request. The end as the page shows it, seen apart by the
  round check's probe: the white text `... sent 10 · all rows done`, paused, at 71 s of the last row; `list_run.mjs`'s own
  end reading (paused after `stand_done`) is not shown to fail. Each bot stop lifted what chat 7's seed 0 scan
  lifted at that level (level 6 129, level 20 142, level 18 110, level 13 60), at the row's spot.
- The Safari list headless, to its end (the same runner): 26 rows in 2,013 s (33.6 min; rows 42 to 111 s), each played,
  stopped, stood and gone on by itself, the last paused after `stand_done`; no script error, console error or failed request.
  All 26 bot stops lifted what chat 7's seed 0 scan lifted at that level (a scratch comparison against
  `played_scan_low.json`: 0 of 26 differ; the comparison's fail case is round check 2's paused run at level 13, 71 against 60).
- The times: the Safari list about 34 min headless (the scan's bot seconds, 3 s a spot, about 6.5 s a row's load, settle and
  send, checked against the rows timed headless to within 2 s), so about 36 on the phone; the Chrome list 6.2 min headless,
  about 7 on the phone. The cut-offs leave about 40% over.
- R3's and R5's link: clean (ready_check, 3 s settle): level 20, the smallest saucer, waiting for the first touch, the clock
  at 99 minutes; no bot (round check 1's fail case: the same link with `&bot=low` moved and played).
- Round check 1 (`round-checker`, about 161k tokens): 5 found, 5 true and fixed, besides the reminder that the round's 55
  minutes end the chat (SU-Q351: the hand-over is committed before the round). (1) A pause while the bot plays a row stops
  the list until a tap (a stand's timer runs through a pause, the bot does not): R2 and R4 now say what to do. (2) The Why
  put level 20's spot between round 2's pass and miss; at 581k it is past the miss: the Why and TOR-T32-Q16 say so. (3) The
  build line's 200 passed its own fail case: now the type and size. (4) The Chrome list's end had no fail case: the line
  says what was seen and what is not shown to fail. (5) Each played scan file has an extra stretch of about 5 s at the bot's
  stop: chat 9's hand-over drops it. Holds: the rows and names, the times, the flight link, `stand_read.ts` on a played
  row, no level ending under the stand at 18 and 20, the receiver's limits, npm test 448 of 448, tsc clean.
- Round check 2 (on the fixes, about 93k tokens): 2 found, both true and fixed. (1) "Tap it once" did not say where: the
  Paused box's Home and Restart end the list (seen headless); R2 and R4 now name **Tap to continue**. (2) A pause during the
  bot's play changes the run (71 lifted against 60 at level 13): the hand-over tells chat 9. Holds: a tap on Tap to continue
  resumes the bot and the list (headless, `seq=3` to `seq=4` at 93 s); the tap steers nothing; the Why's numbers; the
  build line; the Chrome list line. Cannot tell: the white text during a mid-row pause (no `round=` in the probes); the
  phone's frame rate and feel, which only the round shows.

## Results

## Results (2026-12-13, the iPhone 13, Safari 27.2 and Chrome)

Build `game-j0sLE9t5.js` (af7f344; no code since da0423a), on the HTTPS server at 4444, started again by chat 8 when the
user's first try got no answer (chat 4's server had ended). Every row done; every page sent its files: 27 frames and 27
events files `t32-3-*` (the 26 rows, the flight) and 6 of each `t32-3c-*` (the 5 rows, the flight). Recorded in chat 8;
read in chat 9.

| Row | The user's words | Status |
|---|---|---|
| R1 | "30 seconds, lock on, focus off" | done |
| R2 | "done, about 35 minutes" | done; all 26 rows' files in |
| R3 | "mostly smooth" | not yet read: the flight's long frames to match (chat 9) |
| R4 | "done" | done; all 5 rows' files in |
| R5 | "smooth" | done; to read (chat 9) |
| R6 | "done" | done |
| R7 | "none" | passed |

**The stray pair.** `2026-12-13T00-33-14_t32-2-fly` (events and frames): round 2's flight page, reloaded by Safari's old tab
7 s before round 3's first page (00:33:21), as in round 2. Not counted; moved out of the repo. Likewise a second load of R3's
flight page at 01:20:23 (events only, 6.6 KB), ten minutes after the flight itself (01:10:23, events and frames), likely
the tab as R6 closed it: moved out.
