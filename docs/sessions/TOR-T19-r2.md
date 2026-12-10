# TOR-T19 round 2: the beam's pull on the iPhone 13 (~12 min, Safari then Chrome)

## Why

On the PC you picked D: a thing in the beam slides to the middle and rises, a big one taking up to half a second,
and a thing you leave early drops back. That is now the game's rule, with the other three versions gone. This round
checks it on the phone: how it feels under your finger, whether things fall in the way they fall into a hole
(your remark, which the chat took as a question to test before any change), and whether the phone still keeps its
frame rate. R1 and R5 play themselves; in R2 and R3 you play.

## Where to start

- The PC's server must be running: https://192.168.10.18:4443 (the chat says so when it hands you this list). The
  PC's authority you trusted in TOR-T12's round 4 is still on the phone, unless you have removed it since; no step
  installs anything.
- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before
  R1, check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R5.
- Close every private tab in Safari (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every
  incognito tab in Chrome first.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar).
- **No warning should show on any row.** If a warning shows ("This Connection Is Not Private" or "Your connection is
  not private"), or "the network connection was lost": do not accept or retry; stop the round there and tell the
  chat which row, with a screenshot.
- At the bottom left, small white text reads `t19-... · <your browser> · ...`. It says `sent N` once the PC has the
  log; `NOT SENT`: stop and tell the chat at once.
- **If the buildings, trees or tractors show black, the crops flat dark, or no models show at all: stop and tell the
  chat which row.**
- **R1 and R5 play themselves.** Do not drag. So the phone does not lock, tap the game once about every 20 seconds
  just above the white text at the bottom left (not the browser's bar below it), lifting straight off without
  sliding. Each runs **2 min 20 s** (two full measuring windows for the PC): time it with a watch or another device,
  or start the Clock app's timer just before you paste the link, and don't leave the browser while it runs (leaving
  it pauses the game). The saucer wins and the level starts again by itself; after each win a `Level 10 done!` card
  shows: leave it.
- **In R2 and R3 you fly** by sliding your finger; the saucer stops when you lift it. To stay over a thing, lift
  your finger while the beam is over it. The clock reads 99:00 (99:02 on level 6) and does not run out. On a win
  card the button reads **Next level** but starts the same level again: don't tap it, paste the next address. A race
  card or race results may also show on the win card: ignore them.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.
- At the start of a row the saucer may hold still over bare ground for a moment until the farm's models appear;
  that is expected.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=t19-2s10&test&bot=mid&level=10&noclock&again&fresh , then **2 min 20 s**. | No warning, the models in colour, and does the white text say `sent`? (e.g. `R1 yes`) |
| R2 | In the same tab, https://192.168.10.18:4443/?round=t19-2s1&level=1&noclock&again&fresh and play until you win (beam up 5 farmers, the tall figures; take other small things too for about 20 s before the fifth). | The small things under your finger: `easy` or `fiddly`? |
| R3 | In the same tab, https://192.168.10.18:4443/?round=t19-2s6&level=6&noclock&again&fresh and play until you take the barn (up the screen; you need the biggest size for it). | The big takes on the phone: `too slow`, `right` or `too quick`? |
| R4 | Thinking back over R2 and R3 | Did things feel like they fell in, the way they fall into a hole, or did you have to work for them? `fell in` or `worked for`, and a word on which things if it was only some. |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R5 | Chrome: tabs button, the incognito side, **+**. Go to https://192.168.10.18:4443/?round=t19-2c10&test&bot=mid&level=10&noclock&again&fresh , then **2 min 20 s**. | No warning, does the white text name Chrome and say `sent`, and the models in colour? |
| R6 | Anything | Anything odd: a stutter you could point to (when: as a thing rises, at a take, right after the load), a thing that rose or dropped in a way that looked wrong, `NOT SENT`, a warning. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 <easy/fiddly> · R3 <slow/right/quick> · R4 <fell in/worked for> · R5 yes · R6 nothing`.

## Undo

Nothing this round; Tailscale back on after R5.

## Automatic (done)

- Build: `dist` is the build of commit dbbce2f's sources (the pick as the default, TOR-T19-Q10); servers `tor-preview` (4180) and `tor-preview-https` (4443), both `--host`. The Wi-Fi address is still
  192.168.10.18 (`ipconfig`).
- `npm test` 194 of 194, `tsc --noEmit` exit 0. The changed and new checks, each run on its fail case in a scratch
  copy of `src/`: the no-point-of-no-return test fails when the finish past half is put back (1 failing); with the
  old rule put back as the default, six pull tests fail. The three tests that waited for a step up on the first
  tick (the view's ease, the arrow's and the bot's seat) now wait until the step up comes; their checks of the ease
  are unchanged (not shown to fail again).
- `ready_check.mjs` on the three game links (R2's and R3's with `&test` added) over `http://192.168.10.18:4180` (headless Chrome does not trust the
  phone's authority, so 4443 refuses it there; 4443 and 4180 serve the same `index.html`): no script error, console
  error or failed request. `play_check.mjs` with `tools/play_check.json` on 4180: all 44 passed.
- `node tools/noclock_probe.ts 20` (the game's pull, no clock, 20 seeds, the upgrades expected per level): every
  skill wins levels 1 to 10 on every seed; medians low / mid / high on level 10 39.1 / 29.4 / 29.8 s, the longest run
  52.5 s (low, level 9). Level 10's bot wins well inside R1's and R5's 2 min 20 s.
- Round check 1 (`round-checker`, the links without `round=` on 4180, 14 checks): 3 found, 3 fixed. (1) The line on
  rows with more than one question was missing (R5 asks three things): restored from the earlier phone rounds. (2) The
  ready_check line did not say R2 and R3 were checked with `&test` added: said. (3) The stop line had dropped "the
  crops flat dark": restored. Held: R1's and R5's level 10 bot wins every try in about 31 s and restarts 1.5 s after
  the card, so tries 2 and 3 give full 30 s windows inside 2 min 20 s; R2 reads Farmers 0/5 and 99:00, R3 the barn
  and 99:02; Next level replays with `&again`; the Why true of the code (no variants, `commit` gone); R4 asks
  TOR-T19-Q11's question; `npm test`, tsc, the mutants, play_check and the probe as stated; `dist` the build of HEAD.
  No second check: the three fixes copy the earlier rounds' lines. Cannot tell: the feel and the frame rate on the
  phone, whether the phone still trusts 4443.

## Results (2026-12-10, iPhone 13, iOS Safari 27.2 and Chrome 158; build dbbce2f)

The user's reply: "R1 - yea, sent · R2 - excellent, all good · R3 - right · R4 - worked well · R5 - all good · R6 -
all good".

| Row | The user | The events and frames files |
|---|---|---|
| R1 | yes, sent | Safari, level 10, the mid bot: 6 wins of 30.87 s each, `playable` at 2.25 s |
| R2 | excellent, all good (read as `easy`) | level 1 won twice (20.7 and 10.2 s) |
| R3 | right | level 6 won, 39.5 s |
| R4 | "worked well", read back as it fits both answers; the user: "No change, fell in" | |
| R5 | all good | Chrome, level 10: 6 wins of 30.87 s, `playable` at 2.97 s |
| R6 | all good | |

- **The frame bar on level 10** (an average of 58, no second under 50, over a level's first 30 s; levels after the
  first, which holds the load, as TOR-T12's round 5 and TOR-T15's round 1 counted them; `fps_read.py`): Chrome 5 of
  5 meet it, averages 59.7 to 59.9, worst seconds 56 to 58. Safari 4 of 5 meet it, averages 59.8 to 59.9, worst
  seconds 57 to 59; the one that misses, try 5 (average 59.3, worst second 43), holds one frame of 239 ms at 136.3 s:
  the user's first touch of the page (finger down at 136.0 s, up at 136.3 s, `jitter_read.ts`), where the game's
  sound starts (`audio` suspended, then running, at 136.1 and 136.3 s page time), the same cause as TOR-T15's miss.
  Over the Safari row (1 to 200 s): 16 of 11,877 frames over 34 ms; the drawn saucer stalled or jumped on 1 frame.
- **The rows played by hand:** the long frames are in the first 2.7 s (the load and the warm-up's first draw, 342 ms
  on level 6, 303 ms on level 1, before `playable`) and at touches; after it level 6's seconds read 57 to 60.
- Settled: Done when 2 (flown on the PC and the iPhone, the pick kept, the frame bar holds as TOR-T15 read it);
  the pull is right on the phone (R2, R3); things fall in, so TOR-T19-Q11's fix round is not needed (R4).
