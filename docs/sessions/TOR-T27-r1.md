# TOR-T27 round 1: the looks on the iPhone 13 (~14 min, Safari)

## Why

Stars now unlock looks: three saucers (pink at 12 stars, sun yellow at 28, violet at 50) and three hats for the cat
(straw hat at 5, propeller cap at 20, crown at 38). Home has a new round button with a straw hat beside the cat (and a
tap on the cat itself) that opens the Looks screen: saucers in one row, hats in the other, locked ones dimmed with
their star count. A tap on an open look wears it, in the levels too. When a win unlocks a look, the win card shows
"New hat!" or "New saucer!" with a small picture of it.

This round checks two things on the phone. First, that a look costs no frame rate: R1 and R2 let the game play
itself on level 20 (the level with the most farmers) for 3 minutes each, first with today's teal saucer and no hat,
then with the violet saucer and the crown, the look with the most parts, so the PC can compare the two. Second, the
looks themselves by hand: the unlock line on the win card, the Looks screen, a pick, and the hat worn in a level.

## Where to start

- The PC's server must be running: https://192.168.10.18:4444 (the chat says so when it hands you this list).
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off
  (Settings, Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before
  R1, check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R7.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then
  **+**: the whole round runs in this one private tab.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- **No warning should show on any row.** If a warning shows ("This Connection Is Not Private"), or "the network
  connection was lost": do not accept or retry; stop the round there and tell the chat which row, with a screenshot.
- At the bottom left, small white text reads `t27-1... · iOS-Safari-... · ...`. It says `sent N` once the PC has the
  log; `NOT SENT`: stop and tell the chat at once.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.

## Rows

| Row | Do | Bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4444/?round=t27-1a&test&bot=mid&level=20&noclock&again&fresh&saucer=teal&hat=none , then **3 min**. This row plays itself: do not drag. So the phone does not lock, tap the game once about every 20 seconds just above the white text at the bottom left (not the browser's bar below it), lifting straight off without sliding. Time it with the Clock app's timer, started just before you paste the link, and don't leave Safari while it runs (leaving it pauses the game). After a win an `Order filled!` card and then the race's screen show, and the level starts again by itself, although the race's button reads `Next level`; leave them, and skip your tap while they show. A card such as `Trailer` may pop up over the farm early on; leave it too. | Does the white text say `sent`? (e.g. `R1 yes`) |
| R2 | Straight after R1, go to https://192.168.10.18:4444/?round=t27-1b&test&bot=mid&level=20&noclock&again&fresh&saucer=S4-violet&hat=crown , then **3 min**, exactly as R1: no drag, a tap about every 20 seconds, the timer. | Does the white text say `sent`, and is the saucer violet (from above a violet disc with rings and green lights), with a small gold crown on the cat's head in the glass dome, bigger in the cat's picture that slides in at the top left, under the clock, for 2 s at each start and size step? `yes`, or what you saw instead. |
| R3 | Go to https://192.168.10.18:4444/?round=t27-1c&test&bot=high&level=1 (this one keeps its progress in the tab). Level 1 plays itself and is won in a few seconds: on `Order filled!` tap **Continue**, then on `The Saucer Race starts now` tap **Next level**. Level 2 plays itself too and is won in a few seconds. | On level 2's `Order filled!` card: is there a small picture of the cat in a straw hat, with `New hat!` and `Straw hat` beside it, over `Order filled!`? `yes`, or what shows. |
| R4 | On that card tap the round **home** button at the top left. Home shows the big cat with a small round button on its right holding a straw hat, with a green mark. Tap that button. The `Looks` screen opens: a big saucer at the top, then `Saucers` with four tiles and `Hats` with four tiles. | Did the four saucer tiles show their saucers at once, after a moment, or stay empty? And was the green mark on the round button? (e.g. `R4 at once, mark yes`) |
| R5 | On `Looks`, tap the second saucer tile (dimmed, a lock and `12`) right on its saucer picture. Nothing should happen: no click sound, no gold ring on it. Then tap the **Straw hat** tile (its green mark stays while `Looks` is open, and its tick shows beside the mark). | Did the locked saucer stay as it was, and did the gold ring and tick move to `Straw hat`, with the cat in the big saucer at the top now in the straw hat? `yes`, or what happened. |
| R6 | Tap the **X** at the top right. Home again: the cat should wear the straw hat. Tap **Play**: level 3 plays itself. Watch the little cat in the saucer's dome while it flies; stop at the `Order filled!` card. | Did the cat wear the straw hat on home and in the dome on level 3? `yes`, or where it did not. |
| R7 | Anything | Anything odd: a stutter you could point to (when: at a load, when `Looks` opened, at a pick), a picture cut off, `NOT SENT`, a warning. |

A row with more than one question: `yes` when every part held, otherwise say which part did not. Reply in one line,
e.g. `R1 yes · R2 yes · R3 yes · R4 at once, mark yes · R5 yes · R6 yes · R7 nothing`, then the chat's question, e.g.
`Q1 a`.

## Undo

Nothing this round. R3 to R6 keep their progress in the private tab only; closing it removes it.

## Automatic (done)

- Build: 4444 serves `dist`, the build of `1d60447` (the read of the diff's fixes, the saucer pictures' timing mark, no sound on a locked tile).
- Draws and triangles per look on level 20, the preview build at the same moment after load (the game's `info()`):
  79 draws with every look; teal 631,336 triangles (twice, the same), S1-pink 630,936, S3-sun 630,888, S4-violet with the
  crown 631,888 (552 more than teal, 0.09%). A hat is drawn into the dome's picture, so it adds no draw: 20 textures
  with and without it. So R2's look is the heaviest, and the other two saucers draw fewer triangles than teal.
- "No worse" for the frame rate, set before the round (as TOR-T35 round 1): R2's average over its tries 2 to 4 (each
  try's first 30 s, `fps_read.py`) at most 0.5 fps under R1's, and its worst second in those tries at most 3 under
  R1's; the screen rate (`tools/jitter_read.ts`, from the frames files) within 0.5 Hz of R1's. The look runs second, so
  the phone's warming can only count against it. Level 20 sits just under 58 fps with teal (TOR-T35 round 1: 57.70
  and 57.87), so the bar's 58 is read beside the pair, not as its pass.
- The saucer tiles' pictures: each drawn by the game's own renderer the first time `Looks` opens; a round logs each
  drawing's time (`mark` events, "saucer <id>, <px> px, <ms> ms"; 11 to 42 ms a picture on the PC). R4's answer is
  read with them.
- R3's flow checked headless on the preview build at 390x664: the high bot won level 1 with 3 stars and level 2 with
  3 more (6), and level 2's card showed "New hat! Straw hat" with its picture; home's round button carried the mark;
  `Looks` showed all nine pictures (four saucers, four hat tiles, the big one); a real click on the locked Pink tile
  wore nothing, one on `No hat` wore it.
- `ready_check.mjs` over http on the same build (4180) with R1's, R2's and R3's query: no error, no failed request,
  R1 and R2 on level 20; it fails on a closed port (exit 1).
- `play_check.mjs` with `tools/play_check.json` on 4180, the build of `1d60447`: all 173 passed (about 7 min). On chat 3's build 10 of
  173 failed, all on the test side (the cards' `offMiddle` measured the hidden "New hat!" line, home's button counts lacked the looks
  button): fixed in `1d60447`.
- The guard on a locked tile (R5): no sound started on a scripted click on the locked Pink tile's picture, one on each open button
  (the looks button, `No hat`); the round check saw the same with real touches, and 2 to 3 with Pink worn when `disabled` was taken off.
- Round check, first run: nothing stopped the round; 6 findings, 6 fixed: the build line named a commit the build no longer matched (now
  `1d60447`); this list's play_check line was empty; a locked tile still popped its button sound (fixed in `1d60447`); R5 did not say the
  green mark stays and half covers the tick; R2 described a bell and a crown the phone shows as a violet disc with rings and green lights
  and a small gold crown; R3's levels end in a few seconds, not 10 and 20; the message's R1 lacked the race's `Next level` and the
  `Trailer` card. It confirmed: nothing from R1 or R2 carries into R3 (only `tor.ab` and `tor.events` written; `tor.progress.v1` and
  `tor.race.v1` appear only with R3); R3 to R6's words, buttons and places at 390x664; the pink saucer's card and mark; the draws and
  triangles above; 3 min covers try 4's first 30 s (wins at 39.4, 81.8, 124.1 s; try 4's 30 s end about 158 s).
- Round check, second run (on the fixes): 1 finding, fixed: R2's cat picture at the top left slides in only for 2 s at each start and size
  step (now said). It confirmed the sound guard, R5's mark and tick, R2's look up close, R3's timing and the message's R1.
- Cannot tell, left for the round: the frame rate, the tiles' drawing time and Safari's handling of a tap on a locked tile, on the phone.
- `npm test` 411 of 411, `tsc` clean.

## Results (2026-12-12, the iPhone 13 in Safari 27.2, one private tab)


The user's lines: "R1 - sent / R2 - yes, sent. Saucer was violet and cat had a crown, all good / R3 - yes, there is a
picture with new hat / R4 - yes, all good / R5 - yes. all good / R6 - yes, all good / R7 - no, all good / Q1 - agreed /
Q2 - agreed". Files, all sent: `events/2026-12-12T18-46-09_t27-1a` (R1), `18-49-56_t27-1b` (R2), `18-53-48_t27-1c` (R3
to R6), each with its frames file. The build: `dist` rebuilt from `8fed92b` (no code change since `1d60447`).

| Row | The user | Read |
|---|---|---|
| R1 | sent | Teal, no hat; the bot on level 20, 219 s, five tries won and a sixth open (`fps_read.py`): try 1 55.2 fps over its first 30 s, worst second 7, a 322 ms stall (the load); tries 2 to 4 58.2, 58.1, 58.2 (average 58.17), worst seconds 53, 51, 52; try 5 58.6. Screen 58.079 Hz, 35 frames over 34 ms, 64 over 25 ms (`jitter_read.ts`). |
| R2 | yes, sent; violet, a crown, all good | Violet and the crown, the same run straight after R1, 216 s: try 1 55.6, worst second 6, a 365 ms stall (the load); tries 2 to 4 58.0, 58.0, 57.9 (average 57.97), worst seconds 53, 54, 54; try 5 58.3. Screen 57.956 Hz, 28 frames over 34 ms, 44 over 25 ms. "No worse" holds: 0.20 fps under R1 (0.5 allowed), worst second 53 against R1's 51 (3 under allowed), screen rates 0.12 Hz apart (0.5 allowed). Beside the bar: both pairs sit at 58 over tries 2 to 4 (R1 58.1 to 58.2, R2 57.9 to 58.0), as TOR-T35 round 1 found level 20 at the bar's edge (57.70, 57.87). Done when 4's frame bar holds with the heaviest look. |
| R3 | yes, a picture with the new hat | Level 1 won with 3 stars, level 2 with 3 more; `look_unlock` hat `straw` at 6 stars on level 2's win (18:54:04.7). |
| R4 | yes, all good (read as: the saucers showed at once, the mark was there) | The four saucer tiles drawn before the screen showed (`mark` events just before `looks_open`): teal 629 ms (the first picture, the renderer's first use), then pink 18 ms, sun 17 ms, violet 19 ms, the big one 68 ms; about 0.75 s from the first drawing's start to `looks_open`, which the user did not see as a stutter (R7). A note for the backlog: warming the picture renderer before the first open. |
| R5 | yes, all good | `look_wear` hat `straw` (18:55:06.5); then `none` and `straw` again 0.8 s and 0.9 s later (a tap on `No hat` and back, the user's own); the locked Pink tile left no event and no sound, as built. The end state: the straw hat worn. |
| R6 | yes, all good | Home after the X (`upgrades-close`, the close button's shared name), level 3 started with the straw hat worn and won (3 stars). |
| R7 | no, all good | Nothing to follow. |

Q1, agreed: (a), each look not yet seen keeps its mark (TOR-T27-Q13). Q2, agreed: (a), the looks' words join the
agreed word list as they are (TOR-T27-Q14).
