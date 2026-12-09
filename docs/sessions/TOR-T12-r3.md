# TOR-T12 round 3: the Synty Farm on the iPhone 13 again (~25 min: two first loads, Safari, Chrome, two levels by hand)

## Why

In rounds 1 and 2 the Farm took 10 to 20 seconds to start on the phone, and its buildings, trees and tractors then
turned black, because the phone threw away the picture's memory. Both are fixed on the PC: the start-up step that
took 10 seconds on the phone now takes about a tenth of that time, and the largest pictures the models are painted
from are half as wide, so the game asks for about half the video memory. This round checks both on the phone, then
does what round 1 set out to do: it measures whether the phone holds the frame bar (at least 58 frames a second on
average over 30 s, no second under 50) on level 6 and level 10 in Safari and in Chrome, with two lighter variants of
level 10 in case it does not. It begins with two first visits, as a reviewer would make them, to time how long the
game takes before you can fly. It ends with two levels you play yourself, to judge two things only a person can see.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery):
  it halves the frame rate.
- Close every private tab in Safari and every incognito tab in Chrome (earlier rounds' tabs are still open
  otherwise, and Safari reopens them).
- At the bottom left of the game, small white text reads `t12-... · <your browser> · ...`. It says `sent N` once
  the PC has the log; `NOT SENT` anywhere in it means the PC got nothing: tell the chat at once.
- Each row gives its own address. Copy it from the chat's message (long-press the link, **Copy**, then paste it into
  the address bar) rather than typing it. The PC's address: `192.168.10.18:4180`.
- **If the buildings, trees or tractors show black, the pumpkins or crops flat dark, or no models show at all, in
  any row: stop the round and tell the chat which row.** The rows after it would measure a broken picture.
- **Rows the game plays itself (R3 to R8):** after the page opens, the saucer flies by itself and starts the level
  again by itself after each win. Do not drag. Hold the phone upright or lay it face up, and so it does not lock
  itself, tap the game once about every 20 seconds just above the white text at the bottom left (not the browser's
  bar below it), lifting straight off without sliding (a tap that does not slide does not steer). Each run is
  **90 seconds** by a timer, started when the world shows; move on at 90 s (after about 2 and a half minutes a
  race results screen stops the saucer).
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link; the
  new page starts by itself.

## Rows

### Safari: two first visits (the page times them)

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to http://192.168.10.18:4180/?round=t12-3l1&fresh and watch. Level 1 has no buildings: two fields with pumpkins and farmers in light. **The moment the pumpkins and farmers appear on the fields, drag your finger to fly** (don't wait to look around: the page times the gap from the address to your first drag). Fly for about 10 seconds; the level's clock is 15 s, so a `Level 1 done!` or `Time's up` card may show before then, which is fine. | Did the pumpkins, farmers and trees show in colour, and does the white text say `sent`? (e.g. `colour yes, sent 2`) |
| R2 | Close that private tab (tabs button, swipe it away), open a new one with **+**, and do R1 again with http://192.168.10.18:4180/?round=t12-3l2&fresh | The same as R1. |

### Safari: the game plays itself

| Row | Where | What to bring back |
|---|---|---|
| R3 | In the same tab, http://192.168.10.18:4180/?round=t12-3s6&test&bot=mid&level=6&noclock&again&fresh and let it play 90 s. | Does the white text say `sent`, and did the models stay in colour? |
| R4 | In the same tab, http://192.168.10.18:4180/?round=t12-3s10&test&bot=mid&level=10&noclock&again&fresh , 90 s. | The same as R3. |
| R5 | In the same tab, http://192.168.10.18:4180/?round=t12-3s10d1&test&bot=mid&level=10&noclock&again&fresh&dress=1 , 90 s (fewer plants and props). | The same as R3. |
| R6 | In the same tab, http://192.168.10.18:4180/?round=t12-3s10c0&test&bot=mid&level=10&noclock&again&fresh&cue=none , 90 s (no warm glow). | The same as R3. |

### Chrome: the game plays itself

| Row | Where | What to bring back |
|---|---|---|
| R7 | Chrome: tabs button, the incognito side, **+**. Go to http://192.168.10.18:4180/?round=t12-3c6&test&bot=mid&level=6&noclock&again&fresh (the white text should now name Chrome), 90 s. | Does the white text name Chrome and say `sent`, and did the models stay in colour? |
| R8 | In the same tab, http://192.168.10.18:4180/?round=t12-3c10&test&bot=mid&level=10&noclock&again&fresh , 90 s. | The same as R3. |

### Safari: you play

| Row | Where | What to bring back |
|---|---|---|
| R9 | Back in Safari's private tab, http://192.168.10.18:4180/?round=t12-3s3&level=3&noclock&again&fresh , then play level 3 by dragging until you win (no clock). Look at the fields while you fly over them. | The goal's pillars of light over level 3's fields: do they help you find the goal, or crowd the picture? (`help`, `crowd`, or a few words) |
| R10 | In the same tab, http://192.168.10.18:4180/?round=t12-3s10t&level=10&noclock&again&fresh , then play level 10 until the saucer is at its biggest: the ring on the ground around it then stays full. Fly to the silo, the tall round tower under the pillar, and look at the pillar before you lift it. | At its biggest, could you still see the silo's pillar beside the beam? (`yes`, `barely`, `no`) |
| R11 | Over R9 and R10 | Did you ever fly to a tree, a fixed prop (a well, a trough, a signpost, a bench, a power pole) or a barrel beside a building expecting to lift it? (`no`, or which thing and where, e.g. `bench by a house`) |
| R12 | Anything | Anything odd: a stutter you could point to, a missing or black model, `Paused` in the middle of play, `NOT SENT`, a page that took long to show the world. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 yes · R8 yes · R9 help · R10 barely · R11 no ·
R12 nothing`.

## Automatic (done)

- Build: `npm run build` of commit 4b72790 (clean tree; its code is 9c6a0f0's, the commits after it change docs only);
  `farm_kinds.glb` 9,416,896 bytes, as chat 21's build that passed the bundle check (TOR-T12-Q73). Preview server
  `tor-preview` on port 4180, listening on the network; the PC's Wi-Fi address 192.168.10.18. The server sends every
  file with `Cache-Control: no-store` (read with `curl -I` on the bundle), so every load in the round downloads the
  whole game: R1 and R2 are first visits however Safari keeps its private tabs.
- `npm test`: 161 pass, 0 fail.
- `ready_check.mjs` on `http://localhost:4180/?test`: no script error, console error or failed request.
  `play_check.mjs` with `tools/play_check.json` on 4180: all 44 passed, exit 0, no page errors.
- Build size (`build_size.mjs dist`, the game page's first load): 10.8 MB raw, 5.4 MB gzip, 4.9 MB brotli;
  `farm_kinds.glb` 9.4 MB of it (4.5 MB gzip), the three meadow ground patterns 0.67 MB, the game's script 107 kB.
  Round 1's build: 12.6 MB raw.
- `load_check.mjs` on `http://localhost:4180/?test&fresh` (the first visit, level 1; headless Chrome, CPU 4x slower,
  cache off, 390x844 at 3x): no network slowing, playable at 1.59 s (median of 3; 1.55, 1.59, 1.60); on the slowed
  4G stand-in (`slow4g`, 562.5 ms, 1.44 Mbps), playable at 60.1 s (one run). 10.3 MB crossed the wire in each. The
  kit's playable is the first drawn frame; the round's R1 and R2 time the user's first drag (`first_tap`), the bar
  TOR-T12-Q74 names.
- What the files will give, so no row asks for it: in every events file the `jit` event (about 4 ms: the phone runs
  scripts with its JIT; about 60 ms: without, as rounds 1 and 2 looked), the start-up marks (`view`, `layout`,
  `masks`, `paint`, `ground`, `bundle`, `built`), any `context_lost` or `error`, `playable`, and in R1 and R2
  `first_tap` (ms from the address to the first drag, the user's reaction included); the frame rate per level and
  minute against the bar (`fps_read.py`), every frame's time and its long frames (`tools/jitter_read.ts` on each
  frames file), the screen, pixel ratio and GPU name.
- What the PC measured in chat 21 for this build's two fixes: the ground's masks in WebKit with its JIT off 8.4 to
  11.5 s before, 1.0 to 1.5 s after (with the JIT: 56 to 76 ms); a production page in WebKit, JIT off, built at
  4.8 s; video memory on level 6 273 MB before, 145 MB with no texture over 2048 (`__game.textures()`). Whether
  145 MB keeps the phone's picture is what R1 to R8 show.
- Round check 1 (`round-checker`; headless Chrome at 390x844 on every link, round files kept from the receiver, so
  none written): 2 found, 2 fixed. (1) R1 and R2 asked the user to drag on seeing buildings, but level 1 has none,
  only fields with pumpkins and farmers: a user waiting for buildings would drag late and inflate the time R1 and R2
  measure; they now say to drag the moment the pumpkins and farmers appear, and the stop rule names flat dark crops,
  round 2's symptom. (2) Level 1's 15 s clock can end the 10 s flight on a card: the row says that is fine. It found
  as holding: R1 and R2 open level 1 with the title, a tap without a slide logs nothing, the first drag logs
  `first_tap` once, `jit` 3.8 and 4.2 ms, every start-up mark, `sent N`, no error or `context_lost`; R3 to R8 on the
  right level, never paused, the bot winning and restarting; `dress=1` 729,508 triangles at level 10's step 5
  against 950,486, `cue=none` unchanged; R9 and R10 in the player's hands with the 99 minute clock; a scratch build of
  HEAD identical to the served one; its fail cases (level 7 expected on R3's link; `first_tap` before any drag)
  failed. Round check 2 (the fixed rows): 0 found; the pumpkins and farmers appear only once the models are built
  (the bundle held back 6 s: empty fields until then), and the cards' words named as on screen. Cannot tell from the
  PC: the frame rate, `first_tap`, whether the phone runs its JIT, whether 145 MB keeps the picture.

## Results (2026-12-10, iPhone 13, iOS Safari 27.2 and Chrome 158)

The user's reply: "R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 yes · R8 yes · R9 crowd · R10 yes, but
the pillar was ill fited (could be more fited to the base of the model + fade it by about 25% + make it glow in
gradient from 25% to 100% to make it easier to detect) · R11 no · R12 FPS overall is so-so". Eleven loads arrived
(`docs/sessions/events/` and `frames/`, `2026-12-09T23-*_t12-3*`; R8's link loaded twice, the first 5 s long).
Read by a scratch summary of each events file and of each frames file from 6 s on (the level's frames only).

| Row | Level | jit ms | layout | masks | built | first drag | fps a second (avg, min) | work a frame (median, p90) | frames over 20 ms |
|---|---|---|---|---|---|---|---|---|---|
| R1 Safari | 1 | 61 | 179 | 254 | 1,157 | 1,466 | 59.9, 59 | 3, 6 | 5 of 1,137 |
| R2 Safari | 1 | 59 | 214 | 290 | 1,373 | 1,378 | 60.0, 60 | 4, 5 | 1 of 222 |
| R3 Safari | 6 | 60 | 926 | 2,239 | 4,399 | (bot) | 55.7, 53 | 5, 6 | 155 of 1,069 |
| R4 Safari | 10 | 59 | 807 | 1,995 | 4,045 | (bot) | 56.8, 52 | 5, 6 | 140 of 1,375 |
| R5 Safari, fewer plants | 10 | 62 | 964 | 2,244 | 4,460 | (bot) | 57.1, 52 | 5, 6 | 95 of 1,388 |
| R6 Safari, no glow | 10 | 75 | 1,134 | 2,737 | 5,414 | (bot) | 57.3, 54 | 5, 6 | 129 of 1,413 |
| R7 Chrome | 6 | 68 | 1,260 | 2,979 | 6,302 | (bot) | 56.0, 53 | 5, 6 | 150 of 1,418 |
| R8 Chrome | 10 | 74 | 1,017 | 2,520 | 4,838 | (bot) | 57.1, 54 | 5, 6 | 127 of 1,451 |
| R9 Safari, played | 3 | 67 | 267 | 427 | 1,531 | 2,392 | 59.3, 55 | 3, 5 | 5 of 856 |
| R10 Safari, played | 10 | 64 | 984 | 2,341 | 4,694 | 4,803 | 56.6, 46 | 4, 5 | 227 of 2,276 |

Times in ms from the page's start; the masks and built marks as the page logged them, so `masks` includes the
layout before it. The fps columns count whole seconds of the frames file from 6 s to its last frame, the first and
last second left out.

- **Round 2's two faults are gone.** No `context_lost` and no `error` in any of the eleven files, and every row
  kept its models in colour (R1 to R8 yes). The ground's masks took 1.2 to 1.7 s on levels 6 and 10 (the masks mark less the layout mark) (round 2:
  9.4 to 10.3 s), and the models were built at 4.0 to 6.3 s (round 2: 13.7 to 14.8 s).
- **The first visit meets the load bar** (TOR-T12-Q74, about 3 s to the first tap on Wi-Fi): the first drag came at
  1.47 s and 1.38 s, the models built at 1.16 s and 1.37 s; the whole game (10.3 MB) downloaded on every load.
- **The phone ran without its JIT again**, in Safari and in Chrome alike (both are WebKit on iOS): the probe read
  59 to 75 ms in all eleven loads, against 2 to 4 ms with the JIT and 60 to 62 without it in WebKit on the PC.
  Why is unknown; Lockdown Mode is off (the user, chat 21). What it costs now: about 2 to 3 s before a big level
  starts (layout and masks), 4 to 6 s before its models show. It does not cost the frame rate: the game's own work
  is 5 ms a frame (median; p90 6 ms) on levels 6 and 10.
- **The frame bar is missed on levels 6 and 10** in both browsers: 55.7 to 57.3 fps a second on average against 58.
  The worst whole second, start-up left out, was 52 to 54 in the bot rows (the bar: none under 50) and 46 in R10,
  at 44 s, just after its win, with one gap of 153 ms. Levels 1 and 3 hold 59.3 to 60. About 1 frame in 10 on the big levels comes
  20 or 21 ms after the one before rather than 17. The game's work stays at 5 ms, so the time goes outside the
  script, most likely in the GPU [I]. Fewer plants and props (R5, 950,486 to 729,508 triangles at level 10's step 5)
  and no glow (R6) moved the average by 0.3 to 0.5 fps, within one run's spread, so neither the triangle count nor
  the glow sets the limit [I]. The user's own word, R12: "so-so".
- **Each run is shorter than asked:** the loads came about 43 s apart (R4 to R5: 126 s), so each bot row holds
  19 to 25 s of steady play and one win, under the bar's 30 s. The ten rows agree within 1.6 fps, which is why they
  are read together here.
- **The first frame with the models** stalls once: 347 ms in R10 at 5.2 s, 142 ms in R7 at 8.9 s (shaders and
  textures sent to the GPU on first use [I]).
- **R9:** the goal's pillars crowd level 3's fields. **R10:** the silo's pillar could still be seen at the biggest size,
  but the user would fit it to the model's base, make it about 25% fainter and fade it in a gradient from 25% to
  100%. **R11:** no thing was taken for liftable that is not.

What it settles: the start and the lost picture are fixed; the load bar is met; the frame bar is not, on the two
largest levels, by 1 to 2 fps on average, and not because of scripts, triangles or the glow. Unknown: what in the
GPU's frame costs the most on the phone, and why the phone runs without its JIT.
