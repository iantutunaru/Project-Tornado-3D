# TOR-T12 round 2: why the models did not show on the iPhone (~3 min, Safari)

## Why

In round 1's first row the Farm on the phone showed its ground and roads but none of its models, took 10 to 20
seconds to start, and stopped moving after a moment. On the PC the same page starts in under a second with every
model. The page now sends the PC any error it hits and how long each start-up step takes, which the phone could not
tell us before. This round loads two pages: the same self-playing level 6 as before, and level 6 with you steering
and no self-playing saucer. Comparing the two says whether the self-playing saucer or the level itself is the
cause; the page's own record says what failed.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC. Low Power Mode off (Settings, Battery).
- Close every private tab in Safari first (round 1's are still open otherwise).
- At the bottom left, small white text reads `t12-... · iOS-Safari-27.2 · ...`. It says `sent N` once the PC has
  the record; `NOT SENT` means tell the chat.
- Copy each address from the chat's message (long-press, **Copy**, paste into the address bar).

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to http://192.168.10.18:4180/?round=t12-d1&test&bot=mid&level=6&noclock&again&fresh and wait 40 seconds after the world shows, without dragging. So the phone does not lock, tap once about every 20 seconds just above the white text at the bottom left (not the browser's bar below it), lifting straight off without sliding; such a tap does not steer. | Did models show (crops, fences, trees, buildings), and does the white text say `sent`? (e.g. `no models, sent 3`) |
| R2 | In the same tab, http://192.168.10.18:4180/?round=t12-d2&level=6&noclock&again&fresh , then, once the world shows, drag to fly around for about 30 seconds. | Did models show, and does the saucer keep moving while you drag? (e.g. `models yes, moves yes`) |
| R3 | Anything | Anything odd: how long each page took to show the world, `NOT SENT`, a page that froze. |

Reply in one line, e.g. `R1 no models, sent 3 · R2 models yes, moves yes · R3 nothing`.

## Automatic (done)

- Build: `npx vite build` of commit 22bd3d0 (the probe, 17d74a7, with the round check's fix), served by `tor-preview` on port 4180, listening on the
  network at 192.168.10.18.
- The probe (17d74a7): in a round, the page's log now carries `error` events (script errors, console errors,
  rejected promises), `context_lost` and `mark` events (ms since the page started) after the view, the layout, the
  sim, the ground's masks and paint, the bot, the bundle's arrival and the models' build. Its check: a scratch
  scenario on R1's link that raises one script error, one console error and one rejected promise; on this build
  the log held all three with their messages and stacks and every mark in order (view 233 ms to built 729 ms,
  headless Chrome on the PC); on the build before it (fc04ff9, served on port 4191) both checks failed. After the
  round check's fix, `console.error` with an object that has no string form logs `[unprintable]`, prints to the real
  console first, and the errors after it are still logged (the same scenario with that call added); the old way of
  turning it into text throws "Cannot convert object to primitive value". `tsc` clean, `npm test` 159 of 159.
- Round check 1 (`round-checker`; headless Chrome on both links, every report answered inside its scenario, so no
  file written): 4 found, 4 fixed, 1 small left. (1) The probe's console wrapper could throw on an object with no
  string form before the real console ran: it now prints first and never throws. (2) R1 said to wait without
  touching, but a phone left alone locks itself: R1 asks for the usual tap every 20 s. (3) R2's 30 s could pass
  on a blank page during a slow start: they start once the world shows. (4) The message now says the server is
  running. Left as is: a plain error with no file logs `at: ":undefined:undefined"`. It found as holding: R1's link
  flies the bot on level 6 with the 99 minute clock; R2's has no bot, the player steers and models show; the probe
  logs each kind of error without throwing on empty fields, adds one event per console error and no loop, and logs
  marks per load, never per frame; R1 against R2 differ only by the bot. Cannot tell from the PC: anything on iOS
  Safari itself; R2 runs second in the tab, with the bundle cached, so its start is not a like-for-like load time.
- Round check 2 (the fixed rows and the probe): the fixes hold, 2 small found, 2 fixed: R1's 40 s now start once the
  world shows; the Build line names 22bd3d0. It found as holding: the null-object call prints, logs
  `[unprintable]` and does not throw (it threw on 17d74a7); one event per console error; every error kind and mark as
  before; R1 flies the bot, R2 lets the player steer. Left: only a hostile object with a throwing getter could still
  escape the handlers, which neither three.js nor the browser hands over.

## Results (2026-12-10, iPhone 13, iOS Safari 27.2)

The user's reply: "R1 - models yes, loaded after some time, but really long loading times · R2 - models yes,
textures - no (see screenshot attached), moves - yes · R3 - just R1 and R2". R2's screenshot: the ground, roads and
plots textured; every building, tree, tractor and grass tuft black; crops, bales and fences flat dark yellow; the
benches flat blue. Two loads arrived (`docs/sessions/events/` and `frames/`, `2026-12-09T22-3*_t12-d*_*`); the
marks, ms since the page started:

| Step | R1 (bot) | R2 (no bot) | PC headless (pc-probe) |
|---|---|---|---|
| view | 194 | 145 | 233 |
| layout | 1,040 | 1,098 | 269 |
| masks (`groundMasks`) | 10,431 | 11,370 | 424 |
| paint, ground | 10,497 | 11,441 | 429 |
| bundle arrived | 11,512 | 12,439 | 662 |
| built | 13,748 | 14,812 | 729 |

- **The slow start is the ground's masks** (`groundMasks`, `src/view/groundPaint.ts`): 9.4 s (R1) and 10.3 s (R2)
  on the phone against 155 ms on the PC, and again at R1's restart (11.2 s, 41.2 to 52.4 s), so every retry and
  next level waits as long. The layout takes 0.85 to 0.95 s against 36 ms. Not the bot: R2 has none and is as slow.
  Which part of `groundMasks` (the area maps, the blurs, the furrow mask) is unknown.
- **The WebGL context was lost** in R2, 3.0 s after the models were built (22:36:57.8) and again at the win
  (22:37:51.7); R1 logged none. The bundle's six textures take about 266 MB of video memory uncompressed with their
  mipmaps (`look_B_meadow` and `PolygonNatureBiomes_Meadow_Texture_01` 4096 by 4096, 89 MB each; `look_B_farm`,
  `FlowersFlat_01`, `Grass_01`, `Grass_Texture_01` 2048 by 2048, 22 MB each; read from the built GLB's PNG headers).
  The black and flat models fit textures lost with the context [I]; round 1's R1 (no models at all) logged no
  context loss only because the page could not report one then [I].
- **No script error** in either load: round 1's stopped loop is not explained by a throw [I: round 1 had no probe].
- **Frame rate** (`fps_read.py`, all windows): R1 25 s, average 54.4, worst second 41; R2 54 s, average 55.9, worst
  37, 24 frames over 34 ms. Both miss the bar, but each holds a level load or a lost context, so neither is a
  reading of play.

What it settles: both rows are answered; the round has found two faults to fix before the frame bar can be read. A
third round goes to a fresh chat (the cap of two a chat).
