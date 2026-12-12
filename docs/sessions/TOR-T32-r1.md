# TOR-T32 round 1: what costs the frames, measured on the iPhone 13 (~25 min, Safari; the phone lies still for ~21 of them)

## Why

When the biggest saucer stands still over a busy part of the map, the phone draws a little under its 60 pictures a second.
This round finds out which part of the picture costs the most, and where on each of the 20 levels the picture is heaviest,
before anything is cut. You start one page and leave the phone alone: it stands the saucer in one place for 36 seconds at a
time, first with the picture as it ships, then with one part left out each time (so the picture changes on purpose: less
sharp, the ground gone, the trees gone, and so on), then it visits a grid of places on every level, and ends with the picture as
it ships once more. A finger on the glass does nothing on these pages, so a touch cannot spoil a measurement. The phone sends
its own numbers to the PC; you bring back only what it cannot see.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list): https://192.168.10.18:4444 .
- The phone **off its charger** (a charging phone runs warmer), charged above 50%, on the same Wi-Fi as the PC.
- **Low Power Mode off** (Settings, Battery): with it on, the phone draws at most 30 pictures a second.
- **Tailscale off** for the round: Settings, **VPN**, switch it off if it shows Connected. Back on in R4.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**).
- Copy the address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop and tell
  the chat which row.
- At the bottom left, small white text reads `t32-1-a · iOS-Safari-... · sent N`. Its middle part changes as the page moves on
  (`t32-1-ratio`, `t32-1-aa`, ... `t32-1-scan01` to `t32-1-scan20`, `t32-1-a3`). `NOT SENT` anywhere: note the name beside it.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Three settings changed for the round** (each put back in R4). (1) Settings, **Display & Brightness**, **Auto-Lock**: note what it is now, then **Never**, so the screen stays on while nobody touches it. (2) Control Centre (swipe down from the top right): note whether the **Portrait Orientation Lock** (a padlock in a round arrow) is on, then turn it **on** (the tile turns white with the padlock in colour), so the picture never turns sideways on the table. (3) Control Centre, **Focus**: note whether a Focus is on, then **Do Not Disturb** on, so no banner or call covers the game. | The old Auto-Lock value, whether the lock was on and whether a Focus was on, e.g. `30 seconds, lock off, focus off`. |
| R2 | Safari, tabs button, **Private**, **+**. Paste https://192.168.10.18:4444/?seq=0&round=t32-1&test&fresh&noclock . Level 6 opens with the biggest saucer standing still in a field. Check the white text says `t32-1-a` and, within a few seconds, `sent`. Then lay the phone **flat on the table, face up, its top edge away from you**, and leave it for **about 22 minutes** (start a timer on another device or glance at the clock). Don't touch it, don't lock it, don't switch apps. The page reloads itself 30 times; levels 1 to 20 go by. At the end it stops on `Paused` with `all rows done` in the white text: **don't tap it**, just read the text. | `done` if you find `all rows done`, and roughly how many minutes it took. If after **25 minutes** there is no `all rows done`: the name in the white text at that moment, or what Safari shows instead (an error page has no white text). |
| R3 | Only if the phone felt warm when you picked it up after R2. | `warm` or `hot`; nothing if it felt normal. |
| R4 | **Undo:** close the private tab (tabs button, long-press **Done**, **Close All Tabs**); Auto-Lock back to the value from R1; the Portrait Orientation Lock off again if it was off; Do Not Disturb off unless a Focus was on before; Tailscale back on if you use it. | `done`. |
| R5 | Think back to the phone round on 11 December, where the bot played level 6 and you then flew and stood the biggest saucer, and you said it "sometimes doesn't feel very smooth". When was that, as far as you remember? (a) while flying, now and then a small jerk; (b) at the start of a level or after a size step; (c) standing still, the picture not quite steady; (d) can't tell. | A letter, or your own words. |
| R6 | Anything, any row | Anything odd: a page that looked broken (not just a part missing), a warning, `NOT SENT`. |

Reply in one line, e.g. `R1 30 seconds, lock off, focus off · R2 done, 22 min · R3 nothing · R4 done · R5 a · R6 nothing`.

## Undo

R1's three settings and Tailscale are put back in R4. Closing the private tab forgets the game's state; nothing is written anywhere else.

## Automatic (done)

- Build: `npx vite build` of the round's code (9bb9de7 and the round checks' fix commits, below; `game-B8za1sWZ.js`); `tor-preview` (4180) and
  `tor-preview-https-4444` serve it; 4444 answers 200 at the Wi-Fi address 192.168.10.18 (`ipconfig`). npm test 425 of 425, tsc clean.
- Done when 1, the stand: `play_check.mjs` with `tools/play_check.json`'s two TOR-T32 runs: with `&stand` three strokes across the
  glass leave the saucer at (-20, 30), the clock not started (pass); the same check without `&stand` fails (the saucer at -17.33).
- The whole play-through, `play_check.mjs` with `tools/play_check.json` on 4180: all 177 passed.
- `ready_check.mjs` on all 31 rows (no `round=`; 10 by this chat, 21 by the round check): each staged where its row says, level 6 at
  (-20, 30) or the level's middle, at the biggest size, no script error, console error or failed request; a closed port exits 1.
- The list ran by itself in a real page (level 6's hold, then level 1's and level 10's scans): each spot named in the frames file,
  `tools/stand_read.ts` read them; each `&hide=` switch takes out what it names (shots against the plain stand).
- Round check 1 (`round-checker`): 8 found, 8 settled. Fixed in the game: (1) `all rows done` was wiped by the next frames send
  3 s later and the loop kept drawing; now the text stays and the game pauses at the end; (8) the last periodic frames send was not
  awaited before the next row opened; now it is. Fixed in this list: (2) the message carries "Where to start" too and the file goes to
  the phone; (3) the Portrait Orientation Lock, and (4) Do Not Disturb, as named writes with their undo; (5) R2's end at 25 minutes,
  not "stuck for 2 minutes"; (6) this part; (7) R5 named by date, not ticket id. Holds: no level ends by itself while it stands, no
  race card shows, the batches stay under the 64 KB keepalive cap, the PC does not sleep. Cannot tell here: whether 31 reloads hold in
  one private tab, and whether anything blurs Safari for 22 minutes (the phone run shows both).
- Round check 2 (on the fixes): 5 found, 5 settled. Fixed in the game: (1) a frames send that never got an answer stopped the list for
  good with a healthy-looking status (a scratch server that held the uploads kept row a2 for 100 s): each wait now gives up after 10 to
  15 s, and each upload with no answer in 15 s is dropped, so it frees its connection (with the uploads held, row a2 now opens row
  10 at 61.9 s and says `frames NOT SENT`; before, it stayed past 100 s); (5) the end's status keeps `all rows done` beside a `frames NOT SENT`. Fixed in this list: (2) R2 says not to tap the end's
  `Paused` (a tap resumes drawing), R4 closes the tab; (3) R1 notes whether a Focus was on and R4 puts it back; (4) how the lock's
  tile looks when on. Cannot tell here: R1's Control Centre paths on iOS 27, and whether Safari times out a stuck send by itself.

## Results

## Results (2026-12-12, the iPhone 13, Safari 27.2)

Build 32fdb67 (`game-B8za1sWZ.js`). Every row done; all 31 pages sent their files (`docs/sessions/frames/*t32-1*`), read by
`node tools/stand_read.ts docs/sessions/frames --round t32-1`. No touch reached a stand (touches 0 in every hold).

| Row | The user's words | Status |
|---|---|---|
| R1 | "Auto Lock was on 30 seconds, Lock was on, no Focus" | done |
| R2 | "done, took about 20 minutes" | done; every row's file in |
| R3 | "didn't change temperature, almost cold" | no heat: a3 at the end 55.8 against a's 55.8 at the start |
| R4 | "done" | done |
| R5 | "there were some microstutters when flying around, not anything critical, but dips below stable 60 fps" | (a), flying |
| R6 | "none, all good" | passed |

**What each part costs** at level 6's stand (-20, 30), the biggest saucer, 30 s each after a 5 s settle:

| Row | Left out | fps | Worst second | Against the look as it ships |
|---|---|---|---|---|
| a, a2, a3 | nothing (as it ships) | 55.8, 56.1, 55.8 | 54, 53, 49 | the mean, 55.9; spread 0.3 |
| things | what the beam lifts (buildings, vehicles, farmers, props) | 60.0 | 60 | +4.1 |
| scenery | trees, hedges, walls, crops, low plants | 59.4 | 58 | +3.5 |
| ground | the painted ground and its still shadows | 57.1 | 54 | +1.2 |
| ratio | 44% of the pixels (`&ratio=1.5`) | 56.5 | 53 | +0.6 |
| moving | the lifted things' shadows | 55.7 | 53 | -0.2 (noise) |
| see | the trees' thinning (`&see=0`) | 55.7 | 53 | -0.2 (noise) |
| aa | the edge smoothing (`&aa=0`) | 55.4 | 52 | -0.5 (noise) |
| cast | every shadow (`&cast=0`) | 55.4 | 53 | -0.5 (noise) |

- **The look as it ships misses the bar standing still:** 55.9 over three runs, worst second 49 to 54.
- **What costs is the models, not the pixels:** the things and the scenery each bring the stand to the bar alone; fewer pixels,
  the edge smoothing, the shadows and the thinning save nothing past the noise. The game's script stays at 3 ms a frame (median;
  95th percentile 4) in every row, so the cost is the phone's drawing of the models: their vertices (the farmers' clips run in the
  vertex shader since TOR-T14) or their draw calls [I: which of the two is chat 2's to split]. TOR-T21's round 2 saw 59.1 at 1.5
  (build 5bccc97, before TOR-T14's clips and TOR-T27's looks): what moved the cost since is not known.
- **The heaviest views** (scan, 2 s a spot after a 0.5 s settle): under 58 on levels 6 (54.0 at (15, -15)), 8 (57.0), 10 (55.0),
  13 (53.5 at (48, 16), the slowest of all), 14 (57.0), 15 (55.0), 17 (56.0), 18 (55.5), 19 (55.5) and 20 (55.0 at (18, 18));
  levels 1 to 5, 7, 9, 11, 12 and 16 at 58 or over at every spot. The scan's 2 s are a pointer, not the bar's 30 s.

