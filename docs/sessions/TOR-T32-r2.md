# TOR-T32 round 2: two ways to draw less, measured on the iPhone 13 (~40 min, Safari then Chrome; the phone lies still for ~32 of them)

## Why

Round 1 showed that when the biggest saucer stands still over a busy part of the map, the phone draws about 56 pictures a
second instead of 60, and that the cost is the number of models, not the pixels. Two ways to send the phone less work are
now built, each behind its own switch; the game as it ships still has both off:

- **Off screen, not sent:** the houses, vehicles, farmers and their shadows outside the picture are no longer sent to the
  phone at all. Built two ways (a list rebuilt every frame, or the map cut into squares); this round picks the faster.
- **Back faces off:** the inside faces of the models, which the camera never sees, are no longer drawn. You picked this on
  the sheet (a few specks of corn leaf change).

Neither should change what you see. The round measures each way alone and together, then visits every level with both on,
and stands for 30 s at the slowest spot of each of the 10 levels that missed in round 1. You start one page and leave the
phone alone, as in round 1. Then the bot plays level 20 with both on, you fly for a minute, and a short list runs in Chrome.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list): https://192.168.10.18:4444 .
- The phone **off its charger** (a charging phone runs warmer), charged above 60%, on the same Wi-Fi as the PC.
- **Low Power Mode off** (Settings, Battery): with it on, the phone draws at most 30 pictures a second.
- **Tailscale off** for the round: Settings, **VPN**, switch it off if it shows Connected. Back on in R7.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), and every
  incognito tab in Chrome (tabs button, the incognito side, close each).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop and tell
  the chat which row.
- At the bottom left, small white text reads `t32-2-a · iOS-Safari-... · sent N`. Its middle part changes as the page moves on
  (`t32-2-list`, `t32-2-chunk`, ... `t32-2-scan01` to `t32-2-scan20`, `t32-2-h06` to `t32-2-h20`, `t32-2-a3`). `NOT SENT`
  anywhere: note the name beside it.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Three settings changed for the round** (each put back in R7). (1) Settings, **Display & Brightness**, **Auto-Lock**: note what it is now, then **Never**, so the screen stays on while nobody touches it. (2) Control Centre (swipe down from the top right): note whether the **Portrait Orientation Lock** (a padlock in a round arrow) is on, then turn it **on** (the tile turns white with the padlock in colour), so the picture never turns sideways on the table. (3) Control Centre, **Focus**: note whether a Focus is on, then **Do Not Disturb** on, so no banner or call covers the game. | The old Auto-Lock value, whether the lock was on and whether a Focus was on, e.g. `30 seconds, lock on, focus off`. |
| R2 | Safari, tabs button, **Private**, **+**. Paste https://192.168.10.18:4444/?rows=2&seq=0&round=t32-2&test&fresh&noclock . Level 6 opens with the biggest saucer standing still in a field. Check the white text says `t32-2-a` and, within a few seconds, `sent`. Then lay the phone **flat on the table, face up, its top edge away from you**, and leave it for **about 25 minutes** (start a timer on another device or glance at the clock). Don't touch it, don't lock it, don't switch apps. The page reloads itself 37 times; level 6 several times, then levels 1 to 20, then ten levels again. At the end it stops on `Paused` with `all rows done` in the white text: **don't tap it**, just read the text. | `done` if you find `all rows done`, and roughly how many minutes it took. If after **30 minutes** there is no `all rows done`: the name in the white text at that moment, or what Safari shows instead (an error page has no white text). |
| R3 | In the same private tab, paste https://192.168.10.18:4444/?round=t32-2-bot&test&bot=mid&level=20&noclock&again&fresh&cull=list&faces=front . The bot plays level 20 by itself with both ways on; after each win the level starts again by itself. Lay the phone on the table as in R2 and leave it **2 min 20 s**. | The models in colour, and the white text says `t32-2-bot` and `sent`? `yes`, or which part did not. |
| R4 | In the same tab, paste https://192.168.10.18:4444/?round=t32-2-fly&test&level=6&noclock&again&fresh&stage=-20,30,5&cull=list&faces=front . You start as the biggest saucer, both ways on. Fly over the map for **about a minute**, to all four edges, without stopping, as you did when you noticed the small jerks on 11 December. Keep off the red barn up and to the right (it stands in a pale column of light): taking it ends the level. If you do, paste the link again. | Did the flight feel smooth? `smooth`, or the jerks you could point to: how often, and what you were doing. Did anything look wrong (a model missing, a hole, something flickering)? `no`, or what and where. |
| R5 | **Chrome**, tabs button, the incognito side, **+**. Paste https://192.168.10.18:4444/?rows=2c&seq=0&round=t32-2c&test&fresh&noclock . Level 6 again; the white text says `t32-2c-a` and names Chrome. Lay the phone on the table as in R2 and leave it **about 5 minutes**; the page reloads itself 5 times and stops on `Paused` with `all rows done`: don't tap it. | `done` if you find `all rows done`; if after **8 minutes** there is none, the name in the white text. |
| R6 | In the same incognito tab, paste https://192.168.10.18:4444/?round=t32-2c-bot&test&bot=mid&level=20&noclock&again&fresh&cull=list&faces=front . The bot plays level 20, as in R3. Leave the phone on the table **2 min 20 s**. | The white text says `t32-2c-bot`, names Chrome and says `sent`? `yes`, or which part did not. |
| R7 | **Undo:** close the private tab in Safari and the incognito tab in Chrome; Auto-Lock back to the value from R1; the Portrait Orientation Lock off again if it was off; Do Not Disturb off unless a Focus was on before; Tailscale back on if you use it. | `done`. |
| R8 | Anything, any row | Anything odd: a page that looked broken, a warning, `NOT SENT`, the phone warm or hot when you picked it up. |

Reply in one line, e.g. `R1 30 seconds, lock on, focus off · R2 done, 25 min · R3 yes · R4 smooth, no · R5 done · R6 yes · R7 done · R8 nothing`.

## Undo

R1's three settings and Tailscale are put back in R7. Closing the private and incognito tabs forgets the game's state;
nothing is written anywhere else.

## Automatic (done)

- Build: `npx vite build` of 19db59d (`game-Ct53J0FZ.js`); `tor-preview` (4180) and `tor-preview-https-4444` serve it; 4444 answers
  200 at the Wi-Fi address 192.168.10.18 with that file. npm test 441 of 441, tsc clean.
- The lists (`src/platform/stand.ts`, `ROUND2_ROWS` by `&rows=2`, `ROUND2_CHROME_ROWS` by `&rows=2c`): three new tests, each failed
  by mutated copies of the module (9 mutations, `docs/research/t32/mutate.py`; the ninth, `seqIndex`'s default, added after
  round check 1), the unmutated copy passes.
- `ready_check.mjs` on all 44 rows of both lists (no `round=`): each comes up clean (no script error, console error or failed
  request) and stands where its row says, level 6 at (-20, 30), each scan at the level's middle, each hold at round 1's slowest
  spot; the check's fail case: row h06's page read against h13's spot is BAD.
- A row's switches reach the picture: at level 6's stand, row `a` draws 713,429 triangles in 207 calls, row `listfront` 523,192 in
  207 (chat 3's list numbers, headless Chrome at 390 x 699).
- The Chrome list went on by itself from h20 to a2 at 39 s and paused at its end at 75 s (headless; the status text needs a
  `round=` link, checked in round 1).
- R3's and R4's links: clean; the bot plays level 20; the flight opens with the biggest saucer at (-20, 30).
- The whole play-through, `play_check.mjs` with `tools/play_check.json` on 4180 (34 runs, about 14 min): all 177 passed, the
  stand's two runs among them (with `&stand` three strokes leave the saucer where it stood; without, it moves).
- Round check 1 (`round-checker`, about 165k tokens): 2 found, 2 settled. (1) R4's flight would end on level 6's barn about
  20 s in, as both of 11 December's flights did, and leave the smallest saucer: R4 now says to keep off it and to paste the link
  again if it goes. (2) A gap in the tests: `seqIndex`'s own default list could fall back to round 1's and the list would stall at
  h14 on the phone; a test now catches it (the mutation fails it, the unmutated copy passes; the build is unchanged). Holds: the
  times (round 1's files: 37.4 s a hold row, 762 s for 20 scans, so about 24 min for the Safari list, about 4 min for Chrome's);
  the switches reach the GPU (back-culled draws 44% as shipped, 89% with `faces=front`); R3's and R6's `&again` replays through
  the race screen with no error; round 1's send timeouts, end status and pause apply unchanged. Cannot tell here: whether the list
  advances by itself in iOS Chrome (R5's cutoff shows it); whether the GPU timer answers on the phone and what it costs (row a
  against round 1's 55.8, and the `gpu` field, show it).
- Round check 2 (on the fixes, about 71k tokens): 0 found. R4's link at 390 x 699 shows the red barn up and to the right in its
  pale column, the level's only goal; won, then the link pasted again in the same page stages the biggest saucer again with the
  goal back at 0 of 1 (headless; Safari's own reload of a pasted address is unchecked, and a wrong load would show as the small
  saucer); the message's rows match the checklist's. Cannot tell: whether the user keeps off the barn for a whole minute.

## Results

## Results (2026-12-13, the iPhone 13, Safari 27.2 and Chrome)

Build 19db59d (`game-Ct53J0FZ.js`). Every row done; every page sent its files: 40 frames files `t32-2-*` (the 38 rows, the bot,
the flight) and 7 `t32-2c-*` (the 6 rows, the bot), 47 events files. Read in chat 5.

| Row | The user's words | Status |
|---|---|---|
| R1 | "30 seconds, lock on, focus off" | done |
| R2 | "done, about 25 min" | done; every row's file in |
| R3 | "yes" | done; bot read below |
| R4 | "90% smoother, might have an occasional micro stutter? if we add a loading screen on launch (to preload assets) to the game would that improve things?", "no, everything looked normal" | smoother; the stutters found: the cards' pictures (below); the loading screen answered below |
| R5 | "done" | done; the Chrome list ran by itself |
| R6 | "yes" | done |
| R7 | "done" | done |
| R8 | "nothing" | passed |


### Read (chat 5, 2026-12-13)

By `node tools/stand_read.ts docs/sessions/frames --round t32-2-` (and `t32-2c-`), the kit's `fps_read.py` on the bot's and the
flight's events files, `tools/jitter_read.ts` on their frames, scratch scripts in chat 5's scratch folder (the card match, the
triangle counts). The bar (TOR-Q06): an average of at least 58 over 30 s, no second under 50.

**Level 6's stand, 30 s each (Safari).** As shipped: a 55.4, a2 55.7, a3 55.3 (mean 55.5, spread 0.4). The list way alone 56.4
(+1.0), the chunk way alone 55.4 (-0.1), back faces off alone 56.6 (+1.1), list with back faces off **58.4, worst second 57
(+2.9)**, chunk with back faces off 55.9 (+0.4). The list way wins at both pairings, by more than twice the spread of the
three shipped runs. Chrome: a 55.3, a2 54.8, list with back faces off 58.6, worst 57.

**Holds, both on, 30 s each.** Safari: h06 59.9, h08 60.0, h10 59.5, h13 60.0, h14 59.9, **h15 56.6 (worst 54)**, h17 59.1
(57), h18 59.9, h19 60.0, **h20 56.5 (55)**. Chrome: h06 59.8, h13 60.0, **h20 56.1 (54)**. Round 1's slowest spots now meet
the bar in 8 of 10 levels.

**Scans, both on, 2 s a spot.** Spots under 58 in 8 levels (6, 10, 13, 15, 17, 18, 19, 20), 1 to 6 a level, the slowest 55.0
(level 10 at 15,15; level 20 at -18,18); round 1 had 1 to 17 a level in 10 levels. Several are not round 1's slowest spots, so
no hold covered them.

**Triangles drawn at those spots with both on** (headless Chrome at 390 x 699, the build of round 2; level 6's stand gives
713,429 as shipped and 523,192 with both, chat 4's numbers): every spot at 523,192 or fewer met the bar (h13 431,935; h08
466,228; h17 496,574; h06 518,001; level 6's stand 523,192), every spot at 575,351 or more missed it (s10 575,351; s13 580,704;
s06 597,187; s19 612,540; s15 616,428; h20 623,999; s20 633,682; h15 634,449; s18 687,561). 14 spots, no exception. The heaviest
needs about a quarter fewer (s18), most of the misses 10 to 20% fewer.

**The GPU timer.** Safari answers on every frame (frames head `gpuTimer: true`, 1,658 to 1,800 answers a 30 s hold); Chrome on
iOS gives none (`gpuTimer: false`). GPU median a frame: 10.5 to 10.9 ms at the holds at 59.5 to 60; 11.1 at level 6's stand
with both (58.4); 11.5 to 11.8 at h15, h20 and the shipped rows (55.3 to 56.6). The chunk way's 11.2 ms at 55.4 fps: its extra
draw calls cost outside the timed GPU work [I]. A frame is missed while the timed part is still about 5 ms under 16.7, so the
timer does not see all of a frame's cost [I].

**The bot on level 20, both on.** Safari: try 1 average 57.4 with its worst second 8 (the page's load falls in its first window;
the longest gap, 357 ms, is before the level is playable), tries 2 to 4: 59.6 to 59.8, worst second 50 to 57. Chrome: try 1
58.1, worst 19 (the load likewise), tries 2 to 4: 59.8 to 59.9, worst 57 to 58. Each restart of the level: one frame of 74 to
91 ms (Safari), 62 to 74 ms (Chrome). `jitter_read.ts`: the drawn saucer stalls or jumps on 0 frames in all three files.

**The flight (R4).** The finger went down at 2.6 s and the barn was taken at 45.2 s (the level's end; the page stayed on the
win card after it): 42.6 s of flight. Every whole second from 4 to 44 had 60 frames (59 in second 3, the touch). Long frames
(over 25 ms) in the flight: the touch's own frame, 49 ms, and the first lift, 30 ms; none after. GPU a frame median 8.9, 95th
percentile 11.7, at most 14.3 ms; the game's own work 2 ms median, at most 8. Before the touch, 1.6 to 2.4 s: 10 frames of 49
to 80 ms.

**What the stutters are: the cards' pictures.** A level's new cards get their pictures drawn one a frame while the level waits
for its first drag (`cardsToDraw`, `src/main.ts`), each 14 to 59 ms on the phone (the `card <id>` marks). When play starts
before they are done (the bot drags at once; a player who starts within the first second does too), each remaining picture
is drawn at the first lift of its kind (`liftedCard`), on that frame. Matched against the frames (a card mark counts when a
frame over 34 ms comes 0 to 30 ms after it): 12 of 14 card marks after the level is playable in each bot run (Safari and
Chrome), 11 of 12 in the flight (all before the touch); the fail case, the same marks moved 1.5 s later or 0.4 s earlier, 0
of 14 (bots) and 0 to 1 of 12 (flight). In the bots' try 1 these are 11 (Safari) and 10 (Chrome) frames of 38 to 70 ms over 33 s of play, at lifts;
tries 2 to 4 have none (a picture is drawn once a page). Nothing else in play was drawn the first time: no frame in the flight
or in tries 2 to 4 shows a late shader or texture.

**The user's question: would a loading screen help?** The game already loads the models, compiles every shader and sends
every texture before a level can be played (the warm-up, TOR-T12-Q82): a loading screen in front of that changes nothing. One
thing is still drawn after the level is playable: the cards' pictures. Drawing them during the load, before the level is
playable, is the useful part of the idea (chat 5's question round, TOR-T32-Q14). The touch's 49 ms frame is the backlog's
"A long frame where the first touch starts the sound", down from 149 to 236 ms in TOR-T15's round 1.

**The stray pair.** `2026-12-12T21-46-31_t32-1-a3` (events and frames): 7 s of round 1's last page, reloaded by Safari's old tab
12 s before round 2's first page; round 1's own a3 is the 20:02:10 file. Not counted; moved out of the repo (it showed as a
second, 5 s a3 in round 1's read).
