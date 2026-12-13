# TOR-T28 round 2: the UI's pictures on their first showing, on the iPhone 13 (~15 min)

## Why

In round 1 (R7, on the itch.io draft) you saw that the first time a part of the screen opens, its pictures come in a
moment late: the first card that flies up after a lift, and the race's screen, showed gaps or no background for a
moment. The browser fetched each of those pictures only when that screen first asked for it. Now, once the farm takes
your finger, the game fetches every UI picture in the background (TOR-T28-Q5), so every screen should look whole from
its very first showing. The build is no bigger, but each visit now downloads about 0.3 MB more (measured in headless
Chrome), the pictures of screens it never opens.

The PC's server is much faster than itch.io, so R1 and R2 measure the timing (the page sends when the pictures were all
in and when the first card flew), and R3 is the real test, on the itch.io draft with the new build.

## Where to start

- The PC's server must be running: https://192.168.10.18:4444 (the chat says so when it hands you this list).
- The phone upright, on the same Wi-Fi as the PC. **Tailscale off** (Settings, **VPN**) for R1 and R2, back on after
  R2. Low Power Mode off.
- **Safari:** close every private tab first (tabs button, **Private**, long-press **Done**, **Close All Tabs**).
- **Chrome:** close every Incognito tab first (tabs button, the Incognito side, **Edit**, **Close All Tabs**).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- At the bottom left, small white text reads `t28-... · iOS-Safari-... · ...`; it says `sent N` once the PC has the
  log. `NOT SENT`: stop and tell the chat.

## Rows on the PC's server (iPhone 13)

| Row | Do | Bring back |
|---|---|---|
| R1 | **Safari**, tabs button, **Private**, **+** (a new private tab). Paste https://192.168.10.18:4444/?round=t28-r2s . Level 1 opens with the game's name. Drag to fly and play level 1 to the win, watching the **first card that flies up** after you lift something new. On the win card tap **Continue** (not the credits ad, not Play again): the **race's screen** opens for the first time (the crews, the tubes, the banner). Tap its button, **Next level**: level 2 opens. **Before you drag**, tap the **pause** button, then **Home**. On home open the **Shop**, close it, and open the **Album**. | For the first card, the race's screen, the shop and the album: was each **whole from the first moment** (frame, background, icons all there), or did anything pop in late? e.g. `card whole · race whole · shop whole · album whole`, or which one and what was missing. |
| R2 | **Chrome**, a new **Incognito** tab. Paste https://192.168.10.18:4444/?round=t28-r2c . The same as R1. Tailscale back on after this row. | As in R1. |

## The itch.io draft (the PC, about 3 min, before R3)

1. The new file: `E:\Documents\Claude\Games for CV\Project Tornado 3D\dist-zip\project-tornado-3d-0f6c0b7.zip` (6.5 MB).
2. itch.io, your **Dashboard**, the draft from round 1 (`t28 test`), **Edit**.
3. **Uploads:** delete the old zip (its trash icon), upload the new one, tick **This file will be played in the
   browser**. The embed options stay as they were. **Save**.

## Row on the itch.io draft

| Row | Do | Bring back |
|---|---|---|
| R3 | **iPhone, Safari, a new private tab** (so nothing from round 1 is cached). Log in to itch.io there (your step), open the draft's page https://iantutunaru.itch.io/t28-test , tap **Run game**. Play level 1 to the win, watching the first card that flies up; on the win card tap **Continue** and look at the race's screen. | As in R1, for the first card and the race's screen: `card whole · race whole`, or what popped in late. |
| R4 | Anything odd in R1 to R3: a jerk at the start you did not see before, a screen that looks different, a message. | `nothing`, or what and where. |

Reply in one line, e.g. `R1 card whole · race whole · shop whole · album whole · R2 the same · R3 card whole · race whole · R4 nothing`.

## Automatic (done)

- The build: `npm run build` of 0f6c0b7's code, served by `npm run preview` on 4180 (headless checks) and the https
  preview on 4444 (the phone); its zip `dist-zip/project-tornado-3d-0f6c0b7.zip`, 6,470,259 bytes, 73 files,
  `zip_check.py`: plays from a nested folder (the round 1 zip deleted, so it cannot be uploaded).
- `npm test` 476 of 476 (`warmPictures.test.ts` new: passes; on scratch copies a reader that skips quotes failed one
  test, one that reads a line's first `url()` only failed both); `tsc` clean.
- The play check's new run (a first visit to level 1, the bot's win, the race's screen; then home, the shop, the
  settings, the album, the upgrades, the chooser, the looks): 4 of 4 passed, no picture off the list fetched; with
  `&warm=0`, 3 of 4 failed, the card frames, the race's banner, tubes, crews, medals and clock, and home's close, note,
  album frames and lock fetched late: R7's note, measured headless.
- The round's events: `pictures` (when all were in, how many) and `card_fly` (each card's flight). Headless, a first
  visit with the bot and `?round` on 0f6c0b7: playable 892 ms, pictures 940 ms (55 asked, 0 failed), the first card's
  flight 1781 ms; with `&warm=0`, pictures asked 0 (on 6883883). Both events are logged in a round only (`?round=`): a first try in every run shifted
  the event log a play-check run reads by position (2 rows failed); without `?round` neither shows (the probe).
- The full play check: 200 of 200 on the read's fixes (before the events); on 0f6c0b7's build (started 16:46:33,
  after its build at 16:45:33): 200 of 200, no page errors, 10 min 42 s.
- The fresh read of the diff: 4 findings, 4 fixed (the ticket's run log).
- The round check, run 1: 7 findings, 7 fixed: the pause step on level 2 would ask the race's warning (now: before the
  first drag); the card's and the race's buttons named; R7 was seen on itch.io, which the PC's server cannot stand in
  for (R3 on the draft added); no event told when the pictures were in or the card flew (both logged now); the build
  was newer than its commit (committed, the full check run again); "nothing more is downloaded" was untrue (Why says
  so); the message lacked three start lines. Its cannot-tell: real iOS reuse and timing (this round). Run 2: 5 findings, 5 fixed: the Upgrades step
  in R1 (that screen has no X between levels; a fresh save cannot reach it without the ad), the message's zip name,
  the size (the warm-up adds about 0.3 MB to a visit that opens nothing else, headless Chrome: 964 KB of pictures
  against 652 KB with `&warm=0`; not 0.9 MB), the draft's address in R3, and the events' figures named with `?round`.
  Every run-1 fix held. Open: R3 sends no events (itch.io), the phone's own drawing and timing (this round).

## Results (2026-12-13, the user)

The user's line: `R1 card whole · race whole · shop whole · album whole · R2 the same · R3 card whole · race whole ·
R4 nothing`. Every row passed.

| Row | What came back | What it settles |
|---|---|---|
| R1 Safari | whole, all four; events: playable 1119 ms, pictures 1214 ms (55 asked, 0 failed), the first card's flight 2592 ms | the pictures were in 95 ms after playable, 1.4 s before the first card; R7's note fixed on the PC's server |
| R2 Chrome | the same; playable 1639 ms, pictures 1740 ms (55, 0), the first card 3087 ms | the same, 101 ms after playable |
| R3 the draft, Safari, a private tab | card whole, race whole | R7's note fixed where it was seen, inside itch.io's frame with 0f6c0b7's zip |
| R4 | nothing | |

The frame rate (`fps_read.py`, 29 s of level 1, its win, the race's screen, level 2 and home; not a frame bar run, which
round 1 made on levels 18 and 20): the first second after the load 22 fps (Safari) and 35 (Chrome), round 1's 7 to 21
(TOR-T28-Q6 leaves it out). After it, Safari's seconds were all 51 or more but one of 51 and one of 53, averages 56.9 with
home; Chrome had two seconds of 48 in level 1 (its 2nd and 7th) and one of 43 on home. `jitter_read.ts` on Chrome's
frames: the drawn saucer never stalled or jumped; 24 long frames, 9 of 11 finger downs on the screens' buttons with a long
frame within 2 frames, the longest 192 ms at 6.9 s and 148 ms at the first finger up (the sound starts there); the
pictures were all in at 1.74 s, before the first long frame (2.12 s). Round 1's Chrome visit of level 1 had no second
under 50 from its third on: the 48 at the 7th second is new in one run, its cause not measured (taps on the cards'
buttons, the race's screen; n = 1). A line in the backlog.
