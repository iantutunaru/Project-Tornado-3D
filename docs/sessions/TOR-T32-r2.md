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
| R3 | "yes" | done |
| R4 | "90% smoother, might have an occasional micro stutter? if we add a loading screen on launch (to preload assets) to the game would that improve things?", "no, everything looked normal" | smoother; a stutter to find in `t32-2-fly`'s frames; the loading screen a question for chat 5 |
| R5 | "done" | done; the Chrome list ran by itself |
| R6 | "yes" | done |
| R7 | "done" | done |
| R8 | "nothing" | passed |

