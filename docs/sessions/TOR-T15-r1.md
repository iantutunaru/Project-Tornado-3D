# TOR-T15 round 1: the frame rate with the new light (~6 min, Safari)

## Why

In TOR-T12's round 5 you preferred the plain daylight (L1) to today's light, because the same soft shadow under every
thing made the map harder to read, and you asked that only the saucer keep a shadow. On the sheet you picked B: plain
daylight with a soft shadow under the saucer only, and no extra shading on the models. That is now the game's light.

R1 measures the frame rate with it on level 10, the heaviest level, as round 5 did. R2 is your look at the new
light on the phone, on level 3 with the saucer small. Every game row plays itself.

## Where to start

- The PC's server must be running: https://192.168.10.18:4443 (the chat says so when it hands you this list). The
  PC's authority you trusted in TOR-T12's round 4 is still on the phone, unless you have removed it since; no step
  installs anything.
- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before
  R1, check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R3.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar).
- **No warning should show on any row.** If a warning shows ("This Connection Is Not Private"), or "the network
  connection was lost": do not accept or retry; stop the round there and tell the chat which row, with a screenshot.
  (If you removed the authority from the phone after TOR-T12, this is what you will see: tell the chat, and it sends
  the steps to install it again.)
- At the bottom left, small white text reads `t15-1... · Safari · ...`. It says `sent N` once the PC has the log;
  `NOT SENT`: stop and tell the chat at once.
- **If the buildings, trees or tractors show black, the crops flat dark, or no models show at all: stop and tell the
  chat which row.**
- **Every game row plays itself.** Do not drag. So the phone does not lock, tap the game once about every 20 seconds
  just above the white text at the bottom left (not the browser's bar below it), lifting straight off without
  sliding. Time R1 with a watch or another device, or start the Clock app's timer just before you paste the link, and
  don't leave Safari while a row runs (leaving it pauses the game). The saucer wins and the level starts again by
  itself: after each win a `Level N done!` card shows; leave it.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.
- At the start of a row the saucer may hold still over bare ground for a moment until the farm's models appear;
  that is expected.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=t15-1s10&test&bot=mid&level=10&noclock&again&fresh , then **2 min 20 s**. | No warning, the models in colour, and does the white text say `sent`? (e.g. `R1 yes`) |
| R2 | In the same tab, https://192.168.10.18:4443/?round=t15-1s3&test&bot=mid&level=3&noclock&again&fresh , then watch the first 20 s closely. A soft dark shadow sits on the ground under the saucer, inside the beam, and moves with it; crops, fences and people have no shadow. | Does the saucer's shadow read on the phone, and does anything look like it floats above the ground without its shadow? (e.g. `R2 yes, nothing floats`, or `R2 shadow too faint`, or `R2 yes, but the fences float`) |
| R3 | Anything | Anything odd: a stutter you could point to (when: right after the load, at a restart, late in a run), a long freeze, a black model, `NOT SENT`, a warning. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes, nothing floats · R3 nothing`.

## Undo

Nothing this round.

## Automatic (done)

- Build: `dist` is the build of commit 77bf895 (the light L1s as the default, TOR-T15-Q1), the working tree clean
  but for this file.
- Servers: `tor-preview` (4180) and `tor-preview-https` (4443), both `--host`, from `.claude/launch.json`. The Wi-Fi
  address is still 192.168.10.18 (`ipconfig`).
- `ready_check.mjs http://192.168.10.18:4180/?test&level=10`: no errors, no failed requests. `play_check.mjs` with
  `tools/play_check.json` on 4180 (`--limit 300`): 44 of 44 passed, no page errors. `npm test` 181 of 181,
  `tsc --noEmit` exit 0.
- What the light change touched, and its siblings: the light table and the blob shadows only (`src/view/light.ts`,
  `src/view/scene.ts`); the sheet's 20 shots on the build (levels 3 and 10, steps 1 and 5) showed the blob under the
  saucer alone in L1s and none under things; `shot_diff.mjs`: L1s against L1f 0.06% of the pixels, all under the
  saucer.
- Round check 1 (`round-checker`, 136k tokens; both links on 4443 in headless Chrome at 390x844@2, its files in the
  chat's scratch `rc1`, its 2 round files moved there out of `docs/sessions/`): R1 ready at 0.7 s, the mid bot flying,
  5 wins (26.0 to 133.1 s) each followed by a restart, `sent 23`, 0 errors; `fps_read.py` full 30 s windows on tries 2
  and 5 (try 5 ends at 133 s, 7 s before 2:20). R2 ready at 0.3 s, wins at 10.7 and 22.6 s, `sent 5`, 0 errors; shots
  at 3 to 20 s: a soft dark blob inside the beam under the saucer that follows it, none under crops, fences, people,
  trees; it reads at phone size but is small (a dark core about 17 CSS px inside a disc of about 45). The level check
  read 10 and 3 (its fail case, a level 9 link, failed); the default against L1 differs only round the saucer (0.08%),
  L1 against L2 across the screen (the diff's fail case). A scratch `vite build` of HEAD matches `dist` (`diff -rq`
  empty); `npm test` 181, tsc 0, `ready_check` clean, the play check 44 of 44; no change under `src/sim/`, `src/bot/`,
  `src/race/`, `src/meta/`. 1 found, 1 fixed: the message had cut R3's when-hints and R1 and R2's example answers.
- Cannot tell from the PC: the frame bar on the phone and which tries' windows come out full there, whether the blob
  reads under Safari, and whether the authority is still on the phone.
- Round check 2 (`round-checker`, 39k tokens, the message only): the three links identical in checklist and message
  (its compare printed DIFFER on a copy with R2's level changed); the first finding fixed; 8 found: the message still
  shortened the start list (the stop conditions on a warning and on black models, `Paused`, timing R1 without leaving
  Safari, how to tap, the Tailscale re-check, the wait at a row's start) and R2's "on the ground". Fixed: the message
  carries the start list and the rows of this file in full. Open: none.

## Results (2026-12-10, chat 1, iPhone 13, iOS Safari 27.2; build of 77bf895)

The user: "R1 - yes, all good, sent · R2 - yes, reads, nothing floats, definitely can improve the shadow texture
under the saucer · R3 - all good".

Both rows sent their files (`docs/sessions/events/` and `frames/`, `2026-12-10T14-45-25_t15-1s10` and
`2026-12-10T14-48-37_t15-1s3`), read with the kit's `fps_read.py`, `tools/round_events.py`, `tools/round_frames.py` and
a scratch read of every frame over 100 ms with the touches near it. `jit` 17 ms (the JIT on).

- **The frame bar on level 10 with L1s** (an average of 58, no second under 50, over a level's first 30 s; levels
  after the first, which holds the load, as round 5 counted them): 4 of 5 meet it, averages 59.1 to 59.9, worst
  seconds 58, 58, 54 and 58 on the four that meet. The one that misses, try 2 (average 59.1, worst second 44), holds
  one frame of 236 ms at 32.7 s: the user's first touch of the page (finger down at 32.49 s, up at 32.74 s), where
  the game's sound starts (`audio` suspended at 32.78 s, running at 32.94 s, page time). Level 3 has the same: a
  149 ms frame at 3.85 s, the first touch, the sound running at 3.86 s. Round 5's R2 had one of 228 ms at its first
  touch. Across the row (6 to 171 s): 58 of 9,606 frames over 20 ms (0.6%), the game's own work 2 ms a frame
  (median, at most 17). Round 5's R6 (L1, no blob) had 20 of 9,330 (0.2%) and met the bar on 5 of 5; its frames file holds no
  touch (no finger down) and its log no sound start, so it had no such frame.
- **Time to playable:** 2.2 s (`playable`), the models' bundle at 1.3 s.
- **Long frames after load:** the two before `playable` as in round 5 (145 ms building the models, 402 ms the
  warm-up's first draw); after it only the first-touch frames above, and on level 3 one of 119 ms at 48.1 s as the
  page was left (`pause` at 48.0 s).
- **Looks, the user's words:** the saucer's shadow reads and nothing floats (R2); "definitely can improve the shadow
  texture under the saucer" (R2), offered as fix now or backlog.
- Settled: Done when 4, the frame bar on level 10 in Safari with the pick, met on 4 of 5 levels after the first, the
  fifth missed by the first touch's sound start, not the light.
