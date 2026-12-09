# TOR-T12 round 1: the Synty Farm on the iPhone 13 (~20 min: Safari, then Chrome, then two levels by hand)

## Why

The Farm is no longer coloured boxes: every thing is a Synty model, the ground is Synty's terrain under its roads,
trees, grass and props fill the world, things the saucer can lift now glow a little warmer, and each level's goal
stands under a tall pillar of light. All of that costs the phone more work than the grey box did: the heaviest view
the PC has counted draws about three times the triangles of the Synty test block that met the frame bar in the first
phone check. This round finds out whether the phone still holds the bar (at least 58 frames a second on average over
30 s, no second under 50) on level 6 and level 10, the two largest Farm levels, in Safari and in Chrome. The game
plays itself in those rows and sends its frame rate and load time to the PC, so you only watch and keep the phone
awake. Two more runs in Safari try the two ways to lighten the picture if the bar is missed: fewer plants and props,
and no warm glow. Then you play two levels yourself to judge two things only a person can see.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery):
  it halves the frame rate.
- Close every private tab in Safari and every incognito tab in Chrome (earlier rounds' tabs are still open
  otherwise).
- At the bottom left of the game, small white text reads `t12-... · <your browser> · ...`. It says `sent N` once
  the PC has the log; `NOT SENT` anywhere in it means the PC got nothing: tell the chat at once.
- Each row gives its own address. Copy it from the chat's message (long-press the link, **Copy**, then paste it into
  the address bar) rather than typing it. The PC's address: `192.168.10.18:4180`.
- **Rows the game plays itself (R1 to R6):** after the page opens, the saucer flies by itself and starts the level
  again by itself after each win. Do not drag. Hold the phone upright or lay it face up, and so it does not lock
  itself, tap the game once about every 20 seconds just above the white text at the bottom left (not the browser's
  bar below it), lifting straight off without sliding (a tap that does not slide does not steer). Each run is
  **90 seconds** by a timer, started when the world shows; move on at 90 s (after about 2 and a half minutes a
  race results screen stops the saucer).
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link; the
  new page starts by itself.

## Rows

### Safari: the game plays itself

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to http://192.168.10.18:4180/?round=t12-s6&test&bot=mid&level=6&noclock&again&fresh and let it play 90 s. | Did the world show with models (houses, trees, a barn), and does the white text say `sent`? |
| R2 | In the same tab, http://192.168.10.18:4180/?round=t12-s10&test&bot=mid&level=10&noclock&again&fresh, 90 s. | Does the white text say `sent`? |
| R3 | In the same tab, http://192.168.10.18:4180/?round=t12-s10d1&test&bot=mid&level=10&noclock&again&fresh&dress=1, 90 s (fewer plants and props). | Does the white text say `sent`? |
| R4 | In the same tab, http://192.168.10.18:4180/?round=t12-s10c0&test&bot=mid&level=10&noclock&again&fresh&cue=none, 90 s (no warm glow). | Does the white text say `sent`? |

### Chrome: the game plays itself

| Row | Where | What to bring back |
|---|---|---|
| R5 | Chrome: tabs button, the incognito side, **+**. Go to http://192.168.10.18:4180/?round=t12-c6&test&bot=mid&level=6&noclock&again&fresh (the white text should now name Chrome), 90 s. | Does the white text name Chrome and say `sent`? |
| R6 | In the same tab, http://192.168.10.18:4180/?round=t12-c10&test&bot=mid&level=10&noclock&again&fresh, 90 s. | Does the white text say `sent`? |

### Safari: you play

| Row | Where | What to bring back |
|---|---|---|
| R7 | Back in Safari's private tab, http://192.168.10.18:4180/?round=t12-s3&level=3&noclock&again&fresh , then play level 3 by dragging until you win (no clock). Look at the fields while you fly over them. | The goal's pillars over level 3's fields: do they help you find the goal, or crowd the picture? (`help`, `crowd`, or a few words) |
| R8 | In the same tab, http://192.168.10.18:4180/?round=t12-s10t&level=10&noclock&again&fresh , then play level 10 until the saucer is at its biggest: the ring on the ground around it then stays full. Fly to the silo, the tall round tower under the pillar, and look at the pillar before you lift it. | At its biggest, could you still see the silo's pillar beside the beam? (`yes`, `barely`, `no`) |
| R9 | Over R7 and R8 | Did you ever fly to a tree, a fixed prop (a well, a trough, a signpost, a bench, a power pole) or a barrel beside a building expecting to lift it? (`no`, or which thing and where, e.g. `bench by a house`) |
| R10 | Anything | Anything odd: a stutter you could point to, a missing or black model, `Paused` in the middle of play, `NOT SENT`, a page that took long to show the world. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 help · R8 barely · R9 no · R10 nothing`.

## Automatic (done)

- Build: `npm run build` of commit fc04ff9 (clean tree); preview server `tor-preview` on port 4180, listening on the
  network; the PC's Wi-Fi address 192.168.10.18, the Wi-Fi profile Private.
- `npm test`: 159 pass, 0 fail.
- `ready_check.mjs` on `http://localhost:4180/?test`: no script error, console error or failed request.
  `play_check.mjs` with `tools/play_check.json` on 4180: all 44 passed, exit 0, no page errors. Every link the
  round opens, loaded by the round checker's own scenario (without `round=`): each reaches the state its row says,
  no page error; its fail case (level 7 expected on R1's link) failed.
- Build size (`build_size.mjs dist`, the game page's first load): 12.6 MB raw, 7.1 MB gzip, 6.6 MB brotli;
  `farm_kinds.glb` is 11.2 MB of it (6.2 MB gzip), the three meadow ground patterns 0.67 MB, the game's script
  104 kB.
- `load_check.mjs` on `http://localhost:4180/?test&level=6&fresh` (headless Chrome, CPU 4x slower, cache off,
  390x844 at 3x, medians of 3): no network slowing, playable at 2.41 s (TOR-T01's test block: 0.65 s); on the
  4G stand-in (`--net target4g`, 150 ms, 1.6 Mbps down), playable at 62.0 s. 12.1 MB crossed the wire in both: the
  preview server sends the files uncompressed. Over the PC's Wi-Fi the phone gets the same 12.1 MB, so R1 and R5's
  playable is the Wi-Fi case; a phone network is not tested in this round.
- A headless dry run of the round's two bot links (a scratch scenario, headless Chrome 390x844, `round=pc-t12r1-6`
  and `pc-t12r1-10`, 75 s each): all 4 checks passed, no page error; an events file and a frames file arrived for
  each. The mid bot won level 6 in 23.9 s and level 10 in 25.0 s and started each again 1.5 s later, so a 90 s run
  holds three or four climbs from the smallest size to the largest; the race a fresh page opens needs five finished
  levels to end, which a 90 s run does not reach. Playable at 706 ms (level 6, the first load) and 253 ms (level 10,
  the second load in the same browser). The PC's headless frame rate (124 fps, uncapped) says nothing about the phone; its longest gaps, 240 to
  277 ms, came at the level starts. The dry run's files are kept in the chat's scratch folder, not in git.
- What the files will give, so no row asks for it: the frame rate per level and minute against the bar
  (`fps_read.py` on each events file), every frame's time and its long frames (`tools/jitter_read.ts` on each frames
  file), the time to playable (`playable`, ms from the page's start; R1 and R5 are the first loads in a fresh private
  tab), the screen, pixel ratio and GPU name.
- What the PC has counted (`info()`, the browser pane at 390x844, one reading each, chat 19): level 6 at step 3,
  114 draw calls and 632,142 triangles; level 10 at step 5, 268 calls and 937,258 triangles. The Synty test block
  that met the bar on this phone in TOR-T01 drew 303,478 triangles in about 488 calls.
- Round check 1 (`round-checker`; headless Chrome on the round's links without `round=`, so no files written): 5
  found, 5 fixed. (1) The hand-over's watch item, flying to a tree, a fixed prop or a barrel expecting to lift it,
  had no row: R9 asks it. (2) R7's and R8's links ended in a full stop, which a copy can carry into `fresh.` and
  keep the tab's progress: they end in a space now. (3) The ready check covered `?test` only: every link is now
  covered by the checker's scenario (above). (4) A fresh page's race ends after about 150 s and stops the saucer:
  the 90 s note says to move on. (5) The message left out where to tap and how to answer a two-part row: both
  added. It found as holding: R1 and R2 played 95 s each by the bot, 3 or more wins, never paused; R7 and R8 open
  with the player in control and a 99 minute clock; taps never steer while the bot flies; `dress=1` cuts level 10
  at step 5 from 950,486 to 729,508 triangles, `cue=none` leaves the triangles as they are; the ring is drawn full
  at the last step and level 10's one silo stands under a pillar; the checklist and the message carry the same
  links. Cannot tell from the PC: the frame rate, the time to playable and Safari against Chrome on the iPhone 13;
  the look (judged on sheets 1 to 3 and in R7 and R8).
- Round check 2 (the fixed rows and the message): 2 found, 2 fixed. R9 left out the power poles, the fifth fixed
  kind the game places (`src/view/dressing.ts`, `FIXED`); and a bench stands both loose on house plots (fixed) and
  on the farmhouse's porch (lifts with the house, TOR-T12-Q68), so R9 asks which thing and where. It found as
  holding: the barrels are all part of a building's model (barn, silo pair, farmhouse); level 3 shows a trough,
  level 10 a well, a bench and the barrels; R7's and R8's links load as before with the trailing space; the two
  files match. Cannot tell: whether the checklist reached the phone before the message (sent first).

## Results (2026-12-10, iPhone 13, iOS Safari 27.2)

Stopped at R1. The user's reply: "R1 - the game takes a long time to load and no assets load", with a screenshot: the
terrain, the roads, the saucer and its ring under `t12-s6 · iOS-Safari-27.2 · sent 2`, and no model at all (no crop,
tree, fence or building). Five page loads of R1's link arrived (`docs/sessions/events/` and `frames/`,
`2026-12-09T22-1*_t12-s6_*`):

- From `session_start` to `level_start` (all synchronous: the view, the layout, the ground's masks and paint, the
  bot) took 10.4 to 20.5 s; the PC's headless dry run took 0.19 s. Playable at 10.6 to 23.7 s.
- The load with the most play (22:17:32, 79 s) drew 3 frames (gaps 64, 41 and 221 ms) and none after, yet logged a
  tap 19 s later and its sound's state: the page's script ran while its drawing loop had stopped. The loop asks for
  its next frame only at the end of `frame()` (`src/main.ts`), so an error thrown while drawing stops it for good;
  the page had no error handler in its log.
- A TOR-T10 round tab that Safari reopened on the same server (22:16:37, `?round=t10r2&fresh&noclock&level=4`, the
  same build, no bot) started in 0.22 s, was playable at 2.0 s and kept drawing (39 to 59 fps a window, one step of
  1.8 s), so the slow start and the stop are not on every link.

What it settles: R1 fails; the rest of the round waits. Unknown: what threw (or stopped the loop), and which start-up
step takes the 10 s. The round's log now carries errors and start-up marks (17d74a7); round 2 reads them.
