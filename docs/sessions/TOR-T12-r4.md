# TOR-T12 round 4: the Farm over https, and where the frame time goes (~17 min, Safari then Chrome)

## Why

Round 3 showed the phone running the game's scripts without its fast compiler (the JIT). The cause is most likely
our test server, not the phone: iOS 27 turns the JIT off on plain `http://` pages, and every round so far loaded the
game over plain http from the PC. A real player on itch.io gets `https://`. So the PC now serves the game over https.

The first try stopped at once: Safari said "the network connection was lost". Most likely Safari does not let a page
through on a certificate nobody vouches for and retries it over plain http, which the https port does not answer; if a
page still fails this time, the PC's connection log shows whether that is what happens. So this
time the phone is told, once, to trust the PC's own small certificate authority (R1). After that the https page
should open with no warning at all. The authority can sign nothing more: its private key was deleted the moment it
signed the PC's certificate. You remove it from the phone at the end of the project (the steps are at the bottom).

R2 and R3 show whether the JIT now runs and what that alone does to the frame rate and to the 5 second freeze when
a level restarts. The next four rows each turn off one part of the picture's cost on the phone's graphics chip, so
the PC can see which part keeps levels 6 and 10 under 58 frames a second. Every game row plays itself.

## Where to start

- The PC's two servers must be running: http://192.168.10.18:4180 (for R1 only) and https://192.168.10.18:4443 (every
  game row); the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected (the PC
  lists the phone as online in Tailscale). Before R2, check that it no longer shows Connected (it can reconnect by
  itself). Switch it back on after R9.
- Close every private tab in Safari and every incognito tab in Chrome first.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar).
- **No warning should show on any game row.** If a warning shows ("This Connection Is Not Private" or "Your
  connection is not private"), or "the network connection was lost": do not accept or retry; stop the round there
  (skip the later rows, Chrome too) and tell the chat which row, with a screenshot. The PC logs every connection, so
  it can read what happened.
- At the bottom left, small white text reads `t12-4... · <your browser> · ...`. It says `sent N` once the PC has the
  log; `NOT SENT`: stop and tell the chat at once.
- **If the buildings, trees or tractors show black, the crops flat dark, or no models show at all: stop and tell the
  chat which row.**
- **Every game row plays itself.** Do not drag. So the phone does not lock, tap the game once about every 20 seconds
  just above the white text at the bottom left (not the browser's bar below it), lifting straight off without
  sliding. Each run is **60 seconds**: time it with a watch or another device, or start the Clock app's timer just
  before you paste the link, and don't leave the browser while a row runs (leaving it pauses the game). The saucer
  wins once and starts the level again in that time, and the restart is part of what the row measures: after each win
  a `Level N done!` card shows; leave it, the level starts again by itself.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.

## Rows

### Once: trust the PC's authority (a change on the phone, undone at the bottom)

| Row | Where | What to bring back |
|---|---|---|
| R1 | 1. Safari, an ordinary tab (not Private). Go to http://192.168.10.18:4180/lan-ca.cer . Safari asks whether to allow a configuration profile: **Allow** (if it asks which device, **iPhone**), then **Close**. 2. Open **Settings** straight away (a downloaded profile not installed within a few minutes is dropped; if it is gone, open the link again): near the top, **Profile Downloaded** (if it is not there: General, **VPN & Device Management**, the profile under Downloaded Profile). Tap it, **Install**, enter your passcode, and tap **Install** each time it asks again (the screens say the profile is not signed and the root certificate is unverified; that is expected), then **Done**. 3. Settings, General, About, scroll to the bottom, **Certificate Trust Settings**: switch on **TOR LAN test authority 2026-12-10**, then **Continue**. | Did the switch end up on? If not, the step where it stopped and what the screen said (e.g. `R1 yes`, or `R1 no: step 1, Safari showed the file as text`). |

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R2 | Safari: tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=t12-4s6&test&bot=mid&level=6&noclock&again&fresh , then 60 s. | No warning, the models in colour, and does the white text say `sent`? (e.g. `no warning, colour yes, sent 9`) |
| R3 | In the same tab, https://192.168.10.18:4443/?round=t12-4s10&test&bot=mid&level=10&noclock&again&fresh , 60 s. | `sent`, and the models in colour? |
| R4 | In the same tab, https://192.168.10.18:4443/?round=t12-4r15&test&bot=mid&level=10&noclock&again&fresh&ratio=1.5 , 60 s (the picture drawn at a lower resolution: it may look a little softer). | The same as R3. |
| R5 | In the same tab, https://192.168.10.18:4443/?round=t12-4aa0&test&bot=mid&level=10&noclock&again&fresh&aa=0 , 60 s (no edge smoothing: edges may look a little jagged). | The same as R3. |
| R6 | In the same tab, https://192.168.10.18:4443/?round=t12-4d0&test&bot=mid&level=10&noclock&again&fresh&dress=0 , 60 s (no trees, bushes, grass tufts or yard props; the small flowers painted on the ground stay). | The same as R3. |
| R7 | In the same tab, https://192.168.10.18:4443/?round=t12-4L1&test&bot=mid&level=10&noclock&again&fresh&look=L1 , 60 s (plain daylight: flatter light, no soft shadows under things). | The same as R3. |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R8 | Chrome: tabs button, the incognito side, **+**. Go to https://192.168.10.18:4443/?round=t12-4c10&test&bot=mid&level=10&noclock&again&fresh , then 60 s. | No warning, does the white text name Chrome and say `sent`, and the models in colour? |
| R9 | Anything | Anything odd: a stutter you could point to, a long freeze when the level starts again, a black model, `NOT SENT`, a warning. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 yes · R8 yes · R9 nothing`.

## Undo (at the project's end, not now)

Settings, General, **VPN & Device Management**, **TOR LAN test authority 2026-12-10**, **Remove Profile**, enter your
passcode, **Remove**. That also takes it off the Certificate Trust Settings list. The chat reminds you at the
ticket's close (TOR-T12-Q76).

## Automatic (done)

- Build: `dist` is commit c43f8a0's build (round 3's build plus the `drawn` event, the https preview and the
  `&ratio=` and `&aa=` switches, `src/view/render.ts`); `farm_kinds.glb` 9,416,896 bytes. Since then only
  `vite.config.ts` changed (the connection log and `/lan-ca.cer`, both server-side). Chat 24: a scratch build of HEAD
  2ed4bf6 is identical to `dist` file for file (`diff -rq`); the same compare after one changed byte in the scratch
  copy reported the file.
- Servers (chat 24): `tor-preview` on 4180 and `tor-preview-https` on 4443, both `--host`, from `.claude/launch.json`.
  The Wi-Fi address is still 192.168.10.18 (`ipconfig`). The server certificate (`.cert/lan.crt`, CN tor-lan-test)
  names 192.168.10.18, localhost and 127.0.0.1, valid to 2027-03-10, signed by `TOR LAN test authority 2026-12-10`.
- Trust, from Node at the Wi-Fi address (chat 24): `https://192.168.10.18:4443/` with the authority as the only root:
  200; with Node's own roots and no authority: refused (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`).
  `http://192.168.10.18:4180/lan-ca.cer`: 200, `application/x-x509-ca-cert`, 848 bytes, byte for byte `.cert/ca.cer`;
  `/.cert/lan.key` on 4180 answers the page, not the key.
- Chat 23: the connection log (`tools/tls_log.ts`) and `/lan-ca.cer` (`tools/lan_ca.ts`), each with tests failed by
  scratch mutants; `npm test` 171 of 171, tsc clean.
- Chat 22's checks on the game rows, unchanged since (the links are the same but for the warning): `ready_check.mjs`
  clean on 4180; `play_check.mjs` 44 of 44; every link reaches its level with the mid bot flying, first win at 26 to
  27 s, restart at 27 to 28 s, 3 level starts in 60 s, `sent 11` or `12`, jit 3.7 to 4.9 ms on the PC; the switches
  take effect (`drawn`: 780x1688 at ratio 2 with antialias on for R3 and R8, 585x1266 at ratio 1.5 for R4, antialias
  off for R5; L1 drops the blob shadows). Two round checks then: 5 found, 5 fixed (among them the rings row dropped:
  level 10 has one goal thing, so it could not show the pillars' cost); then 0 found.
- Round check 1 of chat 24 (`round-checker`, every game link on 4443 in headless Chrome at 390x844@2 with the leaf
  certificate pinned): each link reached its level with the mid bot flying (the fail case, level 7 expected, failed on
  all 7), restarted after a win at 25.8 to 27.1 s, its status line read `sent 6` (the receiver takes the files over
  https), 0 errors, jit 2.8 to 4.6 ms; the switches took effect (`ratio=1.5` 585x1266 against 780x1688, `aa=0`
  antialias false, `dress=0` 64 calls and 420,925 triangles against 120 and 602,509, `look=L1` 119 and 601,891).
  The authority's certificate: DER, CA:TRUE pathlen 0, Key Usage Certificate Sign and CRL Sign, RSA 2048, SHA-256,
  the name as R1 gives it; the server's: serverAuth, CA:FALSE, 90 days (inside Apple's 825-day rule for a root the
  user installs); no `ca.key` in `.cert/`; five key paths on 4443 answer the page. `npm test` 171 of 171, tsc clean,
  `ready_check.mjs` clean on 4180. 6 found, 6 fixed: Tailscale off on the phone (TOR-T12-Q76: no VPN while measuring);
  three Where to start lines missing from the message; the file sent to the phone; "stop" now stops the round;
  the retry over http written as likely, not fact (the research's section 4, [I]); this receiver line. Its R1
  wording for the screens it could not check against Apple's page (a device prompt, Install asked more than once,
  a profile dropped after minutes) is in R1.
- Round check 2 (the fixed parts): 2 found, 2 fixed: the connection log tests the http retry only if a page still
  fails (Why); `NOT SENT` now says stop in both the checklist and the message. Its cannot-tell, now in Where to start:
  Tailscale may reconnect by itself, so R2 starts after a look at the VPN switch. Held: the 8 row links match the
  message (a scratch message with `aa=1` was reported as R5); 4443 answers with the authority and refuses without.
- Rerun by the chat after the fixes: `tsc --noEmit` exit 0; `ready_check.mjs http://192.168.10.18:4180/?test` no errors,
  no failed requests.
- Cannot tell from the PC: whether iOS 27 takes the authority's certificate from that link as a profile; whether
  Chrome on iOS trusts an authority the user installed; whether the JIT runs over https (R2's `jit` says); the frame
  rate on the phone.

## Results, first try (2026-12-10, chat 22, iPhone 13, iOS Safari 27.2; the self-signed certificate, no authority)

Stopped at R1 (then the level 6 row). The user: "R1 can't open it for now", with a screenshot: "Safari can't open the
page because the network connection was lost" under the address 192.168.10.18, no certificate warning shown. No
`t12-4` file arrived in `docs/sessions/`. At the same time the server listened on 0.0.0.0:4443 and the PC's own
request to `https://192.168.10.18:4443/` answered 200. Explained by the research (`docs/research/phone-https.md`,
sections 3 and 4) and answered by TOR-T12-Q76: the authority the phone trusts.
