# TOR-T35 round 1: the smaller download, on the iPhone 13 (~12 min, Safari)

## Why

The game's files are now smaller: the farm's models and pictures went from 9.0 MB to 4.7 MB, and the ground's
pictures from 0.67 to 0.51 MB, so the whole game page is 10.5 MB instead of 15.0 MB. The pictures hold exactly the
same pixels as before, just packed better, and the models' shapes are stored in shorter numbers that the game turns
back into the same shapes as it loads (the baked shade and the lighting directions are rounded too, by at most half
a step of colour and 0.4 of a degree). Nothing on screen should change, and the phone should draw each frame with
the same work as before.

This round checks that on the phone, with the old game and the new one side by side, from two addresses: port
**4445** is the game as it was before (the big files), port **4444** the game as it is now. R1 and R2 let the game
play itself on level 20 (the level with the most farmers) for 3 minutes on each, so the PC can compare the frame
rate of the two. R3 and R4 are level 2 by hand, the old game and then the new one, for your eyes. The phone warms up
over the round, which can only slow the later rows, which are the new game's, so a tie is a fair result.

## Where to start

- The PC's two servers must be running: https://192.168.10.18:4445 for R1 and R3, and https://192.168.10.18:4444 for
  R2 and R4 (the chat says so when it hands you this list). The PC's authority you trusted in TOR-T12's round 4 is
  still on the phone, unless you have removed it since; no step installs anything.
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings,
  Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before
  R1, check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R5.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then
  **+**: the whole round runs in this one private tab.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- **No warning should show on any row.** If a warning shows ("This Connection Is Not Private"), or "the network
  connection was lost": do not accept or retry; stop the round there and tell the chat which row, with a screenshot.
- At the bottom left, small white text reads `t35-1... · iOS-Safari-... · ...`. It says `sent N` once the PC has the
  log; `NOT SENT`: stop and tell the chat at once.
- **If the buildings, trees or tractors show black, the ground shows grey or checkered, or no models show at all:
  stop and tell the chat which row.**
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.
- At the start of a row the saucer may hold still over bare ground for a moment until the farm's models appear;
  that is expected.

## Rows

| Row | Do | Bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4445/?round=t35-1o&test&bot=mid&level=20&noclock&again&fresh (port **4445**: the game as it was before), then **3 min**. This row plays itself: do not drag. So the phone does not lock, tap the game once about every 20 seconds just above the white text at the bottom left (not the browser's bar below it), lifting straight off without sliding. Time it with the Clock app's timer, started just before you paste the link, and don't leave Safari while it runs (leaving it pauses the game). After a win an `Order filled!` card and then the race's screen show, and the level starts again by itself, although the race's button reads `Next level`; leave them, and skip your tap while they show. A card such as `Trailer` may pop up over the farm early on; leave it too. Watch the farm as it plays. | No warning, the models in colour, and does the white text say `sent`? (e.g. `R1 yes`) |
| R2 | Straight after R1, go to https://192.168.10.18:4444/?round=t35-1n&test&bot=mid&level=20&noclock&again&fresh (port **4444**, the game as it is now). Then **3 min**, exactly as R1: no drag, a tap about every 20 seconds, the timer. Watch the farm as it plays, as in R1. | Does the white text say `sent`, and does anything look different from R1: the buildings, the trees, the fences, the crops, the ground, the farmers? `same`, or what differs. |
| R3 | Go to https://192.168.10.18:4445/?round=t35-1p&fresh&level=2&noclock (port **4445**, the old game). Level 2 opens. Tap the farm once, quickly, for the sound, then fly around the farm by hand: past the yards, the fields and the trees at the edge, lifting a few things on the way. Stop when the `Order filled!` card shows (level 2 ends after 6 crates) or after **40 s**, whichever comes first. | Does the white text say `sent`? (e.g. `R3 yes`) |
| R4 | Go to https://192.168.10.18:4444/?round=t35-1q&fresh&level=2&noclock (port **4444**, the new game). Level 2 again: tap once for the sound, then fly the same way, and stop the same way: at the `Order filled!` card or after **40 s**. | Does the white text say `sent`, and does anything look different from R3: the buildings, the trees, the fences, the crops, the ground, the farmers? `same`, or what differs. |
| R5 | Anything | Anything odd: a stutter you could point to (when: right after the load, at a restart, late in R1 or R2), a model or picture that looks blurrier, blockier or a different colour, `NOT SENT`, a warning. |

A row with more than one question: `yes` or `same` when every part held, otherwise say which part did not. Reply in
one line, e.g. `R1 yes · R2 sent, same · R3 yes · R4 sent, same · R5 nothing`, then the chat's two questions, e.g. `Q1 a · Q2 a`.

## Undo

Nothing this round.

## Automatic (done)

- Builds: 4444 serves `dist`, the build of `f185872` (the tree clean; the game's code is the same as at `b7432fb`,
  whose build the chat 1 checks were run on, and the bundle is byte for byte the one `npm run kinds` makes: 4,682,856
  bytes, the ground's three WebPs); 4445 serves a scratch copy's build of `5a73ddc` (the last commit before this
  ticket's code) with the old bundle (9,026,652 bytes) and the ground's three PNGs, from chat 1's before folder. Each
  server's `index.html` matches its own build folder (one checksum each, the two different). The certificate covers
  192.168.10.18 and checks against `.cert/ca.crt` on both ports (pass: 4444 and 4445 answer 200; fail: the same
  request with no authority given, UNABLE_TO_VERIFY_LEAF_SIGNATURE). 4445's round files land in the scratch copy:
  R1's and R3's events and frames files are copied into the project's `docs/sessions/events/` and `frames/` right
  after the round, before they are read.
- `ready_check.mjs` over http (headless Chrome does not trust the phone's authority), on 4181 (the `f185872` build)
  with R2's query and with level 2 and level 12, and on 4182 (the `5a73ddc` build) with R1's query and level 12: no
  error, no failed request, each on its level; it fails on a closed port (4183, exit 1). R1's query on 4182 sent its
  file to the scratch copy's receiver.
- `play_check.mjs` with `tools/play_check.json` on 4181 (the `f185872` build): all 172 passed, no page errors (364 s).
- "No worse" for the frame rate, set before the round: R2's average over its tries 2 to 4 (each try's first 30 s,
  `fps_read.py`) at most 0.5 fps under R1's, and its worst second in those tries at most 3 under R1's; the screen rate
  (`tools/jitter_read.ts`, from the frames files) is read beside it, and a gap over 0.5 Hz between the two runs'
  screen rates (TOR-T14 round 1: 0.37 Hz) also sends the pair to a second round, since the phone then drew at a
  different pace. Try 4's first 30 s ends about 159 s after the load (the round check's
  headless bot runs on both builds: wins at 40, 82 and 125 s, try 4 from about 129 s), so the rows run 3 min. A miss is not read as a cost at once: the phone warms
  over the round, so the pair runs again in a second round in the other order (the new game first), and the user
  hears both. The first try
  is read apart, since it holds the load (TOR-T14 round 1: a 330 to 380 ms stall in both builds then). TOR-T14 round
  1's R2 (the same bot run on `5256cf0`, the clips build) gave 58.1 to 58.3 fps over tries 2 to 4, worst seconds 52
  to 55: the spread between tries was 0.2 fps.
- Round check, first run: nothing stopped the round; 7 findings, 7 fixed. R1 and R2 at 2 min 20 s ended before try
  4's first 30 s (now 3 min); the "no worse" rule named no screen rate and no next step on a miss (both added); R3
  and R4 ran different lengths and level 2 usually ends before them (now both stop at `Order filled!` or 40 s); the
  message's second question said nothing on screen changes until a re-bake, but the bundle's models already draw the
  rounded shade (at most 0.498 of a colour step off, normals at most 0.378 degrees; the old bundle against itself: 0
  and 0), so the Why now says so and the question was rewritten; the message lacked Where to start and the questions'
  reply; R1 did not name the `Trailer` card or the race's `Next level` button. It confirmed: the two builds differ only
  in the bundle, the ground's three files, the game's script (`floatGeometry`) and `index.html`'s script name, every
  other file the same by checksum (the farmers' clip file too); both bot runs keep the same timeline (wins at 39.6
  and 39.7, 82.3 and 82.4, 124.8 s); R3's and R4's link opens level 2 straight from a fresh save, no title or hint,
  and a win stops at `Order filled!` with Continue; level 2 live shots before and after differ only on the saucer,
  the farmers and the status line, as two shots of one build do; `npm test` 402 of 402, `tsc` clean.
- Round check, second run (on the fixes): nothing broken; 4 findings, 3 fixed here (the old build's frames files to
  be copied too; what a screen rate gap leads to; the message's second question now says the lighting directions'
  rounding stays under both answers, only the shade's bits are the choice), 1 for the ticket's hand-over (its line on
  the re-bake, corrected at the close); R4 now asks `sent` too. It confirmed 3 min covers try 4's first 30 s (its
  windows end by 150.6 s on the old build), level 2's goal of 6 crates, the `Trailer` card and the `Next level` button,
  and the shade numbers (0.498 of a step, 0.378 degrees, COLOR_0 1,103,488 to 551,744 bytes).
- Cannot tell, left for the round: the frame rate and the look on the phone; whether the phone still trusts the
  authority; Safari's reading of WebP pictures inside the model file (checked in headless Chrome only).

## Results (2026-12-12, the iPhone 13 in Safari 27.2, one private tab)

The user's lines: during R1, a screenshot with "R1 - cards icons have decreased in size. Anywhere else?"; then "R1 -
sent / R2 - sent / R3 - sent / R4 - sent / R5 - all good / Q1 - agreed / Q2 - agreed". R2's and R4's look questions
were answered "sent" only; read with R5's "all good" as no difference seen, read back to the user in round 2. Files,
all sent: `events/2026-12-12T16-09-24_t35-1o` (R1, the 4445 build, copied from the scratch copy with its frames file;
an earlier load at 16-04-36 ran 35 s while the chat looked at the card, and is left out), `16-13-05_t35-1n` (R2; a
load at 16-12-51 ran 1 s), `16-16-32_t35-1p` (R3, copied), `16-17-12_t35-1q` (R4), each with its frames file.

| Row | Came back | What it settles |
|---|---|---|
| R1 | sent; the cards' pictures look smaller | The old build, the bot on level 20, 198 s, five tries (`fps_read.py`): try 1 56.4 fps over its first 30 s, worst second 14, a 360 ms stall (the load); tries 2 to 4 57.8, 57.9, 57.4 (average 57.70), worst seconds 52, 52, 52. Screen 57.888 Hz, 75 frames over 25 ms (`jitter_read.ts`). The small card pictures: the same in both builds (the round check's headless shots at 20 s); a flying card's picture box is 21 by 59 px in an 88 px card, since the card's `9%` padding (TOR-T33 chat 4, b236495) is of the whole screen there; the album's is 70 by 85 and right. Fixed in this ticket (TOR-T35-Q3). |
| R2 | sent | The new build, the same run straight after R1, 193 s: try 1 56.3, worst second 26, a 348 ms stall (the load); tries 2 to 4 57.9, 57.7, 58.0 (average 57.87), worst seconds 52, 54, 54. Screen 57.877 Hz, 50 frames over 25 ms. "No worse" holds: 0.17 fps above R1 (the rule allows 0.5 under), worst second 52 against 52 (3 under allowed), screen rates 0.011 Hz apart (0.5 allowed). Both builds sit just under the bar's 58 over tries 2 to 4 here (TOR-T14 round 1's clips build: 58.1 to 58.3), so level 20's bot run is at the bar's edge whatever the bundle. |
| R3 | sent | Level 2 on the old build, won at about 10 s of play. |
| R4 | sent | Level 2 on the new build, won at about 10 s of play. |
| R5 | all good | Nothing odd. |
| Q1 | agreed | TOR-T35-Q1: the pixel check that leaves out the box round the saucer is Done when 2's proof. |
| Q2 | agreed | TOR-T35-Q2: the baked shade stays at 8 bits. |
