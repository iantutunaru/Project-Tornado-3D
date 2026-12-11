# TOR-T23 round 3: the frame rate with everything in, the evening light, the card's wait (~15 min, iPhone 13, Safari and Chrome)

## Why

Since the last phone round the game gained the size-up pop, things that react to the beam, the bump, the upgrades and the shop
(the other ticket, now merged), a light of its own on levels 11 to 20 (an afternoon on 11 to 15, the golden hour on 16 to 19, the
sunset on 20), and a short wait before the win's card: about a second, so you see the last thing go in with its flash. This round
measures whether the game still runs smoothly with all of it on levels 6 and 10, in Safari and in Chrome, then looks at the evening
light and the card's wait in your hand.

## Where to start

- The PC's server must be running: https://192.168.10.18:4444 (the chat says so when it hands you this list). Nothing is installed.
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, **Battery**).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch it off if it shows Connected; check again before R1 (it can
  reconnect by itself). Back on after the last row.
- Close every private tab in Safari (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every incognito tab in Chrome.
- Copy each address from its own box in the chat's message (its copy button, or select and copy) and paste it into the address bar;
  don't tap it.
- **No warning should show on any row.** If one does ("This Connection Is Not Private", "Your connection is not private") or "the
  network connection was lost": don't accept or retry; stop the round and tell the chat which row.
- At the bottom left, small white text reads `tor-t23-r3-... · <your browser> · ...`, and `sent N` once the PC has the log. `NOT SENT`:
  stop and tell the chat at once.
- **If the buildings, trees or tractors show black, or no models show at all: stop and tell the chat which row.**
- **R1 to R4 play themselves.** Don't drag. So the phone does not lock, tap the game about every 20 seconds just above the white text at
  the bottom left (not the browser's bar), lifting straight off without sliding. Time each row with the Clock app's timer, started just
  before you paste the link, and don't leave the browser while it runs (leaving pauses the game). The saucer wins and the level starts
  again by itself; after each win the `Order filled!` card shows, then the race's screen; leave them.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to https://192.168.10.18:4444/?round=tor-t23-r3-s6&test&bot=mid&level=6&noclock&again&fresh , then **1 min 50 s**. | No warning, the models in colour, and does the white text say `sent`? (e.g. `R1 yes`) |
| R2 | In the same tab, https://192.168.10.18:4444/?round=tor-t23-r3-s10&test&bot=mid&level=10&noclock&again&fresh , **2 min 20 s**. | The same as R1. |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R3 | Chrome: tabs button, the incognito side, **+**. Go to https://192.168.10.18:4444/?round=tor-t23-r3-c6&test&bot=mid&level=6&noclock&again&fresh , **1 min 50 s**. | The same as R1. |
| R4 | In the same tab, https://192.168.10.18:4444/?round=tor-t23-r3-c10&test&bot=mid&level=10&noclock&again&fresh , **2 min 20 s**. | The same as R1. |

### Back in Safari: you fly

| Row | Where | What to bring back |
|---|---|---|
| R5 | Safari, a new private tab: https://192.168.10.18:4444/?round=tor-t23-r3-g16&level=16&noclock&fresh . The golden hour. Fly about a minute (slide anywhere; the saucer stops when you lift your finger). Things too big to lift yet glow yellow while the beam is on them; the things the level asks for carry white marks. | Do the yellow, the white marks and what you can lift read at a glance in this light? `yes`, or what is hard to see. |
| R6 | In the same tab, https://192.168.10.18:4444/?round=tor-t23-r3-g20&level=20&noclock&fresh . The sunset, the darkest of the three. Fly about a minute as in R5. | The same as R5. |
| R7 | In the same tab, https://192.168.10.18:4444/?round=tor-t23-r3-k&level=1&fresh . Win level 1 (its clock gives 15 s; lost: **Retry**) and watch the last thing go in: the card waits about a second. Tap **Continue** (not the ad), then **Next level** on the race's screen. On level 2 lift a few things, then take your finger off and let the clock run out (30 s from your first slide): the `Time's up` card comes at once, and anything still rising drops under it. | The win's wait: `right`, `too long` or `too short`. And the fail's card: `at once` or `wait too` (the chat's question 1). |
| R8 | Anything, any row | Anything odd. |

Reply in one line, e.g. `R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 right, at once · R8 nothing`, and answer the chat's
two questions.

## Undo

Nothing to undo: the round only plays, and closing the private and incognito tabs forgets it. Tailscale back on after the last row.

## Automatic (done)

- Build: `npx vite build` of d149f93 (the branch rebased onto `main` at 62489db, the other ticket merged; the code as at b484beb), served over https
  on 4444 and over http on 4181.
- The coordinator's full check at b484beb: 371 of 371, `tsc` clean.
- The play check (`play_check.mjs`, `tools/play_check.json`): 116 of 116. Its new row, that no card shows at the moment of the win,
  passed here and failed on a scratch build with no wait ("carded is true").
- The light per level: each level drawn headless at 390 x 664 matches the same level forced to its light, but for a box round the
  beam (at most 4,244 of 1,035,840 pixels); level 16 against today's light differs on 963,462. The light's test fails on a copy that
  keeps the first level's light.
- The round check (`round-checker`, chat 7): the links, the certificate (covers 192.168.10.18, valid to 2027-03-10), the card's wait
  (1,024 ms after the win; `Time's up` at once), the frame windows (level 6 gives tries 2 and 3 a full 30 s each, level 10 tries 2 to 4)
  and the lights of levels 16 and 20 hold; `npm test` 371 of 371, `tsc` clean, the play check 116 of 116. Its three wording findings
  (the win's card is `Order filled!` followed by the race's screen; R7's clock, Continue and fail lines) are fixed here.
- Cannot tell here: the frame rate on the phone (R1 to R4), the colours as the phone's screen shows them (R5, R6), how the wait feels (R7).
