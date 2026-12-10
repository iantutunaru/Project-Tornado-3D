# TOR-T12 round 5: the frame rate with the thinned farm, and the new goal rings (~20 min, Safari then Chrome)

## Why

In round 4 the game missed the frame bar (an average of 58 frames a second, no second under 50) on levels 6 and 10,
in Safari and in Chrome, by 1 to 2 frames. With the trees, bushes and grass tufts switched off it met the bar on
every level. So the farm now draws fewer of them: as the saucer grows and the camera pulls back, the small plants
fade out and a flat painted patch on the ground takes their place, and the trees thin out (you picked this on the
sheet in the last chat). The game also prepares the whole picture while the saucer waits over bare ground at the
start, to remove the long frames you felt right after a level loads.

The other change you will see is the goal marker: a flat ring under the kinds of things the level asks for that you
can lift early (crops, fences, crates and the like), and the pillar only on the big ones (houses, barns, the silo).

R1, R2, R4 and R5 measure the frame rate with today's settings on levels 6 and 10, the two that missed. R3 is your
look at the rings (level 3), R4 also your look at the thinning (level 10, where the camera pulls back far). R6 and R7
each turn off one more thing on level 10 (the soft shadows, the edge smoothing), so if level 10 still misses the bar
the PC already knows which of the two would close the gap there, with no extra round. Every game row plays itself.

## Where to start

- The PC's server must be running: https://192.168.10.18:4443 (the chat says so when it hands you this list). The
  PC's authority you trusted in round 4 is still on the phone; no step installs anything.
- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before
  R1, check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R8.
- Close every private tab in Safari (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every
  incognito tab in Chrome first.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar).
- **No warning should show on any row.** If a warning shows ("This Connection Is Not Private" or "Your connection is
  not private"), or "the network connection was lost": do not accept or retry; stop the round there (skip the later
  rows) and tell the chat which row, with a screenshot.
- At the bottom left, small white text reads `t12-5... · <your browser> · ...`. It says `sent N` once the PC has the
  log; `NOT SENT`: stop and tell the chat at once.
- **If the buildings, trees or tractors show black, the crops flat dark, or no models show at all: stop and tell the
  chat which row.**
- **Every game row plays itself.** Do not drag. So the phone does not lock, tap the game once about every 20 seconds
  just above the white text at the bottom left (not the browser's bar below it), lifting straight off without
  sliding. Each row says how long it runs (R3 20 s, R4 90 s; R1 1 min 50 s and the other level 10 rows 2 min 20 s, which gives the PC two full measuring windows each): time it with a watch or another device, or start the Clock
  app's timer just before you paste the link, and don't leave the browser while a row runs (leaving it pauses the
  game). The saucer wins and the level starts again by itself within that time: after each win a `Level N done!`
  card shows; leave it.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.
- At the start of a row the saucer may hold still over bare ground for a moment until the farm's models appear;
  that is expected.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=t12-5s6&test&bot=mid&level=6&noclock&again&fresh , then **1 min 50 s**. | No warning, the models in colour, and does the white text say `sent`? (e.g. `R1 yes`) |
| R2 | In the same tab, https://192.168.10.18:4443/?round=t12-5s10&test&bot=mid&level=10&noclock&again&fresh , **2 min 20 s**. | The same as R1. |
| R3 | In the same tab, https://192.168.10.18:4443/?round=t12-5s3&test&bot=mid&level=3&noclock&again&fresh , then watch the first 20 s closely. Level 3 asks for crops and fences: every crop and every fence has a flat ring around its foot, and the rings stay after a count at the top is full (`Crops 12/12`). | Can you tell at a glance which kinds the level wants, by their rings? Add a word if the rings on a kind should go once its count is full. (e.g. `R3 yes`, or `R3 yes, but they should go at 12/12`, or `R3 no: lost in the grass`) |
| R4 | In the same tab, https://192.168.10.18:4443/?round=t12-5s10b&test&bot=mid&level=10&noclock&again&fresh , 90 s (R2 again, to see whether the phone got slower as it warmed). Watch it from about 20 s until the first `Level 10 done!` card: the saucer is big there and the camera far back, so the small plants have faded into flat patches on the ground and the trees have thinned. | `sent` and the models in colour, as R1; and does the farm still look like a living farm when the camera is far back, and do you see plants pop away? (e.g. `R4 yes, fine, no pop`, or `R4 yes, bare` or `R4 yes, pop: bushes vanish one by one`) |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R5 | Chrome: tabs button, the incognito side, **+**. Go to https://192.168.10.18:4443/?round=t12-5c10&test&bot=mid&level=10&noclock&again&fresh , then **2 min 20 s**. | No warning, does the white text name Chrome and say `sent`, and the models in colour? |

### Safari, one switch a row

| Row | Where | What to bring back |
|---|---|---|
| R6 | Back in Safari, the same private tab. Go to https://192.168.10.18:4443/?round=t12-5L1&test&bot=mid&level=10&noclock&again&fresh&look=L1 , **2 min 20 s** (plain daylight: flatter light, no soft shadows under things). | The same as R1. |
| R7 | In the same tab, https://192.168.10.18:4443/?round=t12-5aa0&test&bot=mid&level=10&noclock&again&fresh&aa=0 , **2 min 20 s** (no edge smoothing: edges may look a little jagged). | The same as R1. |
| R8 | Anything | Anything odd: a stutter you could point to (when: right after the load, at a restart, late in a run), a long freeze, a black model, `NOT SENT`, a warning. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes · R3 yes · R4 yes, fine, no pop · R5 yes · R6 yes · R7 yes · R8 nothing`.

## Undo

Nothing this round. The authority from round 4 comes off the phone at the ticket's close (TOR-T12-Q76): Settings,
General, **VPN & Device Management**, **TOR LAN test authority 2026-12-10**, **Remove Profile**.

## Automatic (done)

- Build: `dist` is commit a1db0d0's build (`game-3uitcEqZ.js`; the code is 43254c3's: the dressing thinned by
  default, TOR-T12-Q87; flat spots, Q88; the goal marker B, Q89; the light L2r, Q90; chat 25's warm-up before the level
  is shown, Q82). The working tree clean at the build; the round checker's scratch `vite build` of HEAD matches
  `dist` (`diff -rq` empty).
- Servers: `tor-preview` (4180) and `tor-preview-https` (4443), both `--host`, from `.claude/launch.json`. The Wi-Fi
  address is still 192.168.10.18 (`ipconfig`); the server certificate is valid to 2027-03-10.
- `ready_check.mjs http://192.168.10.18:4180/?test&level=6`: no errors, no failed requests. `play_check.mjs` with
  `tools/play_check.json` on 4180 (`--limit 300`): 44 of 44 passed, no page errors. `npm test` 178 of 178,
  `tsc --noEmit` exit 0 (the round checker).
- Round check 1 (`round-checker`, every game link on 4443 in headless Chrome at 390x844@2; its files in the chat's
  scratch `rc1`, and its 14 round files moved there out of `docs/sessions/`): each link reached its level with the mid
  bot flying and restarted after a win (first win 25.3 s on level 6, 25.8 to 26.5 s on level 10, 11.3 s on level 3),
  `sent 10` to `15`, 0 errors (the same check with the level off by one failed on all 7); level 3's rings clear on
  crops and fences in the first 15 s; `aa=0` reads antialias false, `look=L1` drops the blob shadows; a retry keeps
  the layout (`masks` and `paint` once a load), `warm` 74 to 150 ms after `built`. 4 found, 4 fixed: the thinning
  question moved from level 3 (the bot never passes step 2 there, the camera stays close) to level 10 at 15 to 25 s
  (step 4, where the thinning and spots show against `&thin=0`); R3 says the rings mark every crop and fence and stay
  after the count is full (`goalKinds` in `src/view/scene.ts`); Why no longer claims level 3's frame rate (its tries
  last about 10 s, no 30 s window) or a loading screen; the switch rows named as level 10's. Also from its report:
  60 s gave exactly one full 30 s window on levels 6 and 10, 0.4 to 0.6 s to spare on level 6, so the rows were made
  longer (round check 2 set the lengths).
- Round check 2 (the fixed parts; nine 93 s headless runs on 4443, files in the chat's scratch `rc2`, its 16 round
  files moved there): `fps_read.py`'s 10 s windows run freely while a try repeats every 26.7 s, so at 90 s only try 2
  gave a full 30 s window (level 10's try 3 short by 0.27 to 0.38 s, level 6's by 3.9 s); round 4's phone files flip
  the same coin. Full on level 10: tries 2 and 5 (try 5 ends about 134 s after load); on level 6: tries 2 and 4 (about
  102 s). R4's step 4 starts at 16.9 to 17.0 s (step 3, medium distance, before), the first win at 26.8 to 28.0 s; from
  17 s the thinning and spots show against `&thin=0` (R4b_21s against R4thin0_21s), and again on the second try. Check
  1's lead (a 128 to 160 ms frame at 6.2 to 6.5 s) was its own screenshots: shot-free loads have no frame over 103 ms
  after 1 s. 5 found, 5 fixed: R1 runs 1 min 50 s and the level 10 frame rows 2 min 20 s (R4, the look and warm-up
  row, stays 90 s); R4 watched from about 20 s to the first `Level 10 done!`; the lead dropped; check 1's ranges
  corrected (25.8 s, 74 ms); the message's Chrome heading. Held: every frame row 4 starts, 3 wins, `sent 15`, 0 errors;
  the 7 links and the numbering R1 to R8 identical in checklist and message (its own reader agreed with `fps_read.py` on
  a full try and a short one). Open: none.
- Cannot tell from the PC: the rings, the thinning, pop, the frame rate and the long frames on the phone, and which
  try's window comes out full there (it depends on the load's timing).

## Results (2026-12-10, chat 27, iPhone 13, iOS Safari 27.2 and Chrome 158; build a1db0d0)

The user: "R1 - yes (almost no micro stutter) · R2 - yes · R3 - yes, all good and readable · R4 - sent, farm looks
alive · R5 - all good, sent · R6 - all good, I prefer this look as soft shadows look the same under every object,
which make reading the map harder as even fences have the same soft shadow as a tractor for example. I think only UFO
should keep either a soft shadow or have a light shadow · R7 - all good, sent, I don't mind the jagged edges give like
a PSP-era vibe, so might actually lean into that look more as an experiment · R8 - all good".

Every row sent its files (`docs/sessions/events/` and `frames/`, `2026-12-10T11-4*` and `11-5*`, one a row), read with
the kit's `fps_read.py`, `tools/round_events.py`, `tools/round_frames.py` and a scratch read of every frame over
100 ms. `jit` 4 to 18 ms in every row (the JIT on).

- **The frame bar is met** (an average of 58, no second under 50, over a level's first 30 s; levels after the first,
  which holds the load):

  | Row | Switch | Levels meeting the bar | Averages | Worst second | Frames over 20 ms | Round 4's row |
  |---|---|---|---|---|---|---|
  | R1 | level 6 | 5 of 5 | 58.4 to 59.4 | 54 | 1.7% | R2: 0 of 1, 56.5, 12% |
  | R2 | level 10 | 5 of 5 | 59.4 to 59.7 | 57 | 0.6% | R3: 0 of 2, 57.3, 9% |
  | R4 | level 10 again | 3 of 3 | 58.6 to 59.1 | 52 | 0.7% | |
  | R5 | Chrome, level 10 | 5 of 5 | 59.2 to 59.8 | 56 | 0.4% | R8: 1 of 3, 57.0 to 58.1, 9% |
  | R6 | light L1 | 5 of 5 | 59.9 | 57 | 0.2% | R7: 1 of 2, 6% |
  | R7 | no anti-aliasing | 5 of 5 | 59.9 to 60.0 | 58 | 0.2% | R5: 2 of 3, 3% |
  | R3 | level 3 (10 s tries) | 5 of 5 | 59.9 to 60.0 | 59 | 0.3% | |

  The levels counted include the last, open one of each row (7 to 16 s). The first level of every row misses: its
  first window holds the load, worst second 26 to 37. The game's own work stays at 2 to 3 ms a frame (median). R4, run
  after R1 to R3 (about 7 minutes in), reads 0.3 to 0.6 lower than R2: the phone warming, at most [I].
- **Time to playable:** 1.2 to 2.1 s from the page's start (`playable`); the models' bundle at 0.8 to 1.6 s.
- **Long frames after load:** two in every row, both before `playable`, while the saucer waits over bare ground: the
  frame that builds the models (130 to 170 ms, between `bundle` and `built`) and the warm-up's first draw (284 to
  331 ms, between `built` and `warm`). Round 4 had them after the level was playable (215 to 322 and 228 to 337 ms).
- **Restarts:** no frame over 100 ms within 2.5 s of any of the 33 restarts the logs hold (round 4: 128 to 192 ms at
  each; a scratch read pairing each `level_start` with the frames file's times). No frame over 100 ms
  at the first lifts (round 4: 103 to 136 ms at about 6.8 s), but for one of 102 ms at 5.3 s in R5 (Chrome).
- **Other frames over 100 ms:** R2 228 ms at 12.7 s, the moment its log records `first_tap` (the first touch of the
  page, at 12.5 s) [I]; R5 and R6 153 and 160 ms at 162 s, at the row's end as the page was left (`pause` at the same moment); R2 164 ms at
  163.0 s, 2.3 s after its last win and 3.7 s before its `pause`, where a restart would fall that its log does not
  hold (the cause not known).
- **R8's micro-stutters** (round 4's complaint): the user, "almost no micro stutter" (R1), "all good" (R8).
- **Looks, the user's words:** the rings "all good and readable" (R3); the thinned farm "looks alive" (R4); L1 preferred:
  the same soft shadow under a fence and a tractor makes the map harder to read, so only the saucer should keep a soft
  or light shadow (R6); the jagged edges "give like a PSP-era vibe", worth leaning into as an experiment (R7).
- Settled: Done when 8's frame bar on levels 6 and 10 in Safari and Chrome, and the time to playable. Not measured
  here: the build's size (`build_size.mjs` at the close).
