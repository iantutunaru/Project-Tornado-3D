# TOR-T12 round 4: the Farm over https, and where the frame time goes (~12 min, Safari then Chrome)

## Why

Round 3 showed the phone running the game's scripts without its fast compiler (the JIT). The cause is most likely
our test server, not the phone: iOS 27 turns the JIT off on plain `http://` pages, and every round so far loaded the
game over plain http from the PC. A real player on itch.io gets `https://`. So the PC now serves the game over https.
Because its certificate is made on the PC rather than bought, Safari and Chrome warn about it once, and you accept
that warning yourself. The first two rows show whether the JIT now runs and what that alone does to the frame rate and to the
5 second freeze when a level restarts. The next four rows each turn off one part of the picture's cost on the phone's
graphics chip, so the PC can see which part keeps levels 6 and 10 under 58 frames a second. Every row plays itself.

## Where to start

- The PC's https server must be running at https://192.168.10.18:4443 ; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- Close every private tab in Safari and every incognito tab in Chrome first.
- **The addresses start with `https://` and use port 4443**, not 4180. Copy each from the chat's message
  (long-press the link, **Copy**, paste into the address bar).
- **The warning:** the first time, the browser shows "This Connection Is Not Private" (Safari) or "Your connection is
  not private" (Chrome). It is our own PC's certificate. In Safari tap **Show Details**, then **visit this website**,
  then **Visit Website**. In Chrome tap **Advanced**, then **Proceed to 192.168.10.18 (unsafe)**. If it asks again in a
  later row, accept it the same way.
- At the bottom left, small white text reads `t12-4... · <your browser> · ...`. It says `sent N` once the PC has the
  log; `NOT SENT` means tell the chat at once.
- **If the buildings, trees or tractors show black, the crops flat dark, or no models show at all: stop and tell the
  chat which row.**
- **Every row plays itself.** Do not drag. So the phone does not lock, tap the game once about every 20 seconds just
  above the white text at the bottom left (not the browser's bar below it), lifting straight off without sliding.
  Each run is **60 seconds**: time it with a watch or another device, or start the Clock app's timer just before you
  paste the link, and don't leave the browser while a row runs (leaving it pauses the game). The saucer wins once
  and starts the level again in that time, and the restart is part of what the row measures: after each win a
  `Level N done!` card shows; leave it, the level starts again by itself.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=t12-4s6&test&bot=mid&level=6&noclock&again&fresh , accept the warning, then 60 s. | Did the warning show and did you get past it, did the models show in colour, and does the white text say `sent`? (e.g. `warning yes, colour yes, sent 9`) |
| R2 | In the same tab, https://192.168.10.18:4443/?round=t12-4s10&test&bot=mid&level=10&noclock&again&fresh , 60 s. | `sent`, and the models in colour? |
| R3 | In the same tab, https://192.168.10.18:4443/?round=t12-4r15&test&bot=mid&level=10&noclock&again&fresh&ratio=1.5 , 60 s (the picture drawn at a lower resolution: it may look a little softer). | The same as R2. |
| R4 | In the same tab, https://192.168.10.18:4443/?round=t12-4aa0&test&bot=mid&level=10&noclock&again&fresh&aa=0 , 60 s (no edge smoothing: edges may look a little jagged). | The same as R2. |
| R5 | In the same tab, https://192.168.10.18:4443/?round=t12-4d0&test&bot=mid&level=10&noclock&again&fresh&dress=0 , 60 s (no trees, bushes, grass tufts or yard props; the small flowers painted on the ground stay). | The same as R2. |
| R6 | In the same tab, https://192.168.10.18:4443/?round=t12-4L1&test&bot=mid&level=10&noclock&again&fresh&look=L1 , 60 s (plain daylight: flatter light, no soft shadows under things). | The same as R2. |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R7 | Chrome: tabs button, the incognito side, **+**. Go to https://192.168.10.18:4443/?round=t12-4c10&test&bot=mid&level=10&noclock&again&fresh , accept Chrome's warning, then 60 s. | Did you get past the warning, does the white text name Chrome and say `sent`, and the models in colour? |
| R8 | Anything | Anything odd: a stutter you could point to, a long freeze when the level starts again, a black model, `NOT SENT`, a warning you could not get past. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 yes · R8 nothing`.

## Automatic (done)

- Build: `npm run build` of commit c43f8a0 (clean tree): round 3's build plus the `drawn` event (below), the https preview and the `&ratio=`
  and `&aa=` switches (`src/view/render.ts`); `farm_kinds.glb` unchanged, 9,416,896 bytes. Served by
  `vite preview --mode https` (`.claude/launch.json`, `tor-preview-https`) on port 4443, listening on the network,
  with a self-signed certificate made by `tools/lan_cert.sh` for 192.168.10.18, localhost and 127.0.0.1, valid to
  2027-01-08, in the git-ignored `.cert/`. The same `dist` also on http port 4180 (`tor-preview`) for the headless
  checks, since headless Chrome refuses a certificate it does not trust (`ready_check.mjs` on the https address:
  `net::ERR_CERT_AUTHORITY_INVALID`).
- The https server answers on the Wi-Fi address (`curl --cacert .cert/lan.crt https://192.168.10.18:4443/`: 200, the
  certificate's name matching the address), and its receiver takes a round's file over https (a POST of an empty
  events file named `pc-https-check`: 200, written to `docs/sessions/events/`, then moved to the chat's scratch
  folder); the same POST without the certificate trusted was refused (`SEC_E_UNTRUSTED_ROOT`).
- `npm test`: 164 pass, 0 fail; `tsc` clean. The new switches' tests (`src/view/render.test.ts`, 3) pass on the code
  and fail on each of three scratch mutants: edge smoothing on only for `aa=1` (2 fail), any ratio taken (1 fail),
  the screen's own ratio ignored (1 fail).
- `ready_check.mjs` on `http://localhost:4180/?test`: no script error, console error or failed request.
  `play_check.mjs` with `tools/play_check.json` on 4180: all 44 passed, exit 0 (a first run stopped at a connection
  refused when the chat's temporary server reached its own time limit; the rerun on `tor-preview` passed).
- The page now logs `drawn` (the canvas's size, the pixel ratio, antialias) in every round (commit after 5026651), so
  R3's and R4's files show whether the switch took effect on the phone: on the preview build `drawn` read antialias
  false with `&aa=0` and true without (the browser pane, two loads, their files moved to scratch); the ratio's effect
  at 390x844@3 was measured by the round checker (canvas 585x1266 with `ratio=1.5` against 780x1688).
- Round check 1 (`round-checker`; every link on 4180 without the receiver, 60 s each): 5 found, 5 fixed. (1) "60
  seconds by a timer" named no timer, and the Clock app would pause the game: the row now says how to time it.
  (2) `dress=0` also removes the trees, bushes and rocks, while the painted flowers stay (539,569 triangles and 121
  calls at step 5 against 950,486 and 280): R5 says so. (3) The rings row on level 10 swapped a single marker (level
  10's goal is one silo, level 6's one barn), so it could not show the pillars' cost, which round 3 found only where
  they crowd (level 3, which ran at 59.3 fps): the row is dropped, which changes TOR-T12-Q75's row list (put to the
  user with the round). (4) The message did not say the server runs: it opens with the address. (5) Nothing told the
  user to leave the win card alone: Where to start says so. It found as holding: every link reaches its level with the
  mid bot flying, never paused, the first win at 26 to 27 s and the restart at 27 to 28 s, 3 level starts in 60 s,
  `sent 11` or `12`, jit 3.7 to 4.9 ms on the PC; the switches take effect (antialias false with 0 samples against
  true with 4; L1 drops the blob shadows); `dist` identical to a scratch build of HEAD; 4443 listens on the Wi-Fi, the
  profile Private, the firewall open for node on Private networks; `/.cert/lan.key` on 4443 returns the page, not the
  key; its fail cases (level 7 expected on R1's link; a win in a 5 s window) failed. Cannot tell from the PC: whether
  the JIT runs behind an accepted warning and whether the reports get through after it (R1's `jit` and `sent` say);
  the warning screens' exact words on iOS 27; the frame rate on the phone.
- Round check 2 (the fixed rows): 0 found. The message matches the checklist; at 390x844@3 `drawn` read 780x1688,
  ratio 2, antialias on for R2 and R7, 585x1266 at ratio 1.5 for R3, antialias off for R4 (each link the others'
  fail case); both ports serve the build with `drawn`.

## Results (2026-12-10, iPhone 13, iOS Safari 27.2)

Stopped at R1. The user: "R1 can't open it for now", with a screenshot: "Safari can't open the page because the network connection was lost" under the address 192.168.10.18, no certificate
warning shown. No `t12-4` file arrived in `docs/sessions/`. At the same time the server listened on 0.0.0.0:4443 and
the PC's own request to `https://192.168.10.18:4443/` answered 200. What it settles: the round cannot run on this
set-up as it stands. Unknown: why the phone's connection drops. Next: research first, then the set-up (the user;
the ticket's hand-over).
