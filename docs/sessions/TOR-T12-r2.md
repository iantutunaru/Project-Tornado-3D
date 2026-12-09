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
