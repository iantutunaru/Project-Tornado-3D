# TOR-T22 round 1: levels 11 to 20 on the iPhone 13 (~12 min, Safari then Chrome)

## Why

Levels 11 to 20 are in the game. Level 20 is the heaviest one so far: the biggest map with the most things on it. This round
measures whether the phone keeps its frame rate there, and asks three things only a hand on the phone can tell: how the new windmill
feels to bump into and to lift, whether the farms in the deep woods of level 17 can be found, and how the big maps look in motion.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). The address is https://192.168.10.18:4444 .
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows Connected. Back on after R7.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every incognito
  tab in Chrome.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop there and
  tell the chat which row.
- At the bottom left, small white text reads `tor-t22-r1-... · <your browser> · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- You fly by sliding your finger; the saucer stops when you lift it. The saucer is still the plain grey one: its new look is another
  ticket's.
- The clock reads about 99 minutes in every row and does not run out: the real clocks come later (TOR-T30). A race card may show on
  a win card: ignore it. After a win the card's button reads `Next level`, but in these links it starts the same level again.
- `Paused` when you come back from copying an address is the previous row's page: don't tap it, paste the new one. Only R5 goes on
  in R4's page: there, tap it once.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4444/?round=tor-t22-r1-a&test&bot=mid&level=20&noclock&again&fresh . It plays itself for **2 min 20 s** (time it on a watch or another device): don't drag. So the phone does not lock, tap the game about every 20 seconds just above the white text, lifting straight off without sliding. After each win the level starts again by itself. | The models in colour, and the white text says `sent`? `yes`, or which part did not. |
| R2 | In the same tab, https://192.168.10.18:4444/?round=tor-t22-r1-b&test&level=20&noclock&again&fresh&stage=0,40,5 . You start as the biggest saucer. Fly over the whole map for about **a minute**, to all four edges, without stopping. Keep off the red barn and the two silos next to it (they stand in pale columns of light): taking both ends the level. If that happens, reload the page. | Does the flight feel smooth, and does the land look right? `fine`, or what and where. |
| R3 | https://192.168.10.18:4444/?round=tor-t22-r1-c&test&level=18&noclock&again&fresh&stage=-44,-22,5 . The biggest saucer again, over the orchards (rows of round fruit trees). Fly about for **40 seconds** and stay over the orchards on the left half of the map: the houses and farmers win the level. If it ends, reload the page. | Did you expect the beam to take the fruit trees? `no`, or `yes`. |
| R4 | https://192.168.10.18:4444/?round=tor-t22-r1-d&test&level=15&noclock&again&fresh . You start small, with the windmill straight up the screen, across the road. Slide up until the saucer stops at it (it flashes yellow), then push against it from the left and from the right as well. | The stop: `fine`, or `bumps on air` if it stops too far from the legs? |
| R5 | Stay on R4's page, no new address. If it says `Paused`, tap once. Now play on: lift things until you are big enough for the windmill, then lift it. Watch closely: the lift takes about half a second, then the win card covers it. | Lifting the windmill: `fine`, or what looked or felt off? |
| R6 | https://192.168.10.18:4444/?round=tor-t22-r1-e&test&level=17&noclock&again&fresh . A few farms in deep woods. Play until you win: 4 houses and 8 sheds. | Did you always know where to fly next? `yes`, or `lost` and roughly where. |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R7 | Tabs button, the incognito side, **+**. Go to https://192.168.10.18:4444/?round=tor-t22-r1-f&test&bot=mid&level=20&noclock&again&fresh . It plays itself for **2 min 20 s**, as R1: a tap about every 20 seconds, no dragging. | The models in colour, and the white text names Chrome and says `sent`? `yes`, or which part did not. |
| R8 | Anything, any row | Anything odd: a stutter you could point to, something floating or overlapping, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 yes · R2 fine · R3 no · R4 bumps on air · R5 fine · R6 yes · R7 yes · R8 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets it. Tailscale back on after R7.

## Automatic (done)

- Build: `npx vite build` of 5a84a9b; 4180 and 4444 (https) served it, 4444 at the Wi-Fi address 192.168.10.18 (`ipconfig`). `tsc` clean; the sim's, the
  view's, the meta layer's and the bundle check's 196 tests pass.
- The test bots win every level from 1 to 20 with no clock, 3 runs a skill, the middle one level 20 in 26 s (`tools/noclock_probe.ts 3`).
- `play_check.mjs` with `tools/play_check.json` on 4180, on 944a0ba and again on 5a84a9b: all 48 passed.
- `ready_check.mjs` on the five kinds of link (without `round=`): all ready, nothing logged; on a port with no server it fails.
- The rows walked in headless Chrome with a scripted finger, nothing logged: R2 and R3 open at size 5 (798k and 669k triangles in view),
  R4's saucer stops 4.3 m from the start, in front of the windmill, and flies round it.
- Since the sheets, on levels 2 and 4 to 10: 18 scarecrows moved into the fields, 58 pumpkins gone under them, 123 farmers face another way;
  nothing else moved (two dumps compared; a farmer moved 1 cm is found). All 18 seen among the pumpkins.
- Round check 1 (`round-checker`, on 944a0ba): 6 found, 6 settled, all in this list's wording: R3 could be won by flying on and gave its answer away, R5's lift
  is over in half a second, what `Next level` does here, where R4's windmill stands, and what moved since the sheets. Holds: the bot wins level 20 five
  times in 2 min 12 s, the four edges flown, R4's stop at the front and both sides, all 18 scarecrows.
- Round check 2 (on the fixed rows): 2 found, 2 settled, both wording. After it the read of the diff found a bare stripe in the corn behind some
  scarecrows; fixed in 5a84a9b, which changes no row and no place of a thing: 13 fields on 8 levels, 4 of them and the windmill's shadow looked at.
- Cannot tell here: the frame rate (the phone's own, from R1, R2, R3 and R7), the feel of R4 and R5, getting lost in R6. Not shown to fail: the bots' wins
  and the scripted walk.

## Results (2026-12-11, the iPhone 13)

Build 8404f61 (the game of 5a84a9b). Seven rows pass by the user's word; R4 gives one fix. The frame bar (an average of 58 over 30 s, no second under 50) holds in
play on level 20 and is missed by a little with the biggest saucer flying over it.

| Row | The user's words | What the phone's files say | Status |
|---|---|---|---|
| R1 | "yes" | level 20, the bot, Safari, 6 wins: tries 2 to 6 average 58.1 to 58.7, worst second 52 to 55, but one of 49 in try 5, the second the page was left; the first try holds the load (8 in its first second) | passed; **meets the bar in play**, but for that second |
| R2 | "fine" | level 20, the biggest saucer, 66 s: after the load 59.9, 58.6, 56.8, 57.2, 57.8 in each 10 s, the slowest 30 s 57.3, worst second 54 | the look passed; **under the bar by 0.7** |
| R3 | "no, it's ok" | level 18, the biggest saucer, 62 s: the slowest 30 s after the load 58.3, worst second 55 | passed, meets the bar |
| R4 | "windmill needs a smaller hitbox, especially in the back" | 7 bumps | **fix:** TOR-T22-Q13, Q14 |
| R5 | "fine" | level 15 won in 55 s | passed |
| R6 | "yes" | level 17 won in 35 s; 59.8 and more after the load | passed |
| R7 | "sent, yes" | level 20, the bot, Chrome, 6 wins: tries 2 to 6 average 58.8 to 59.2, worst second 55 | passed, **meets the bar** |
| R8 | "none" | | passed |

- **Against level 6** (TOR-T21's round 2: 59.2 to 59.7 in Safari): level 20 runs about 1 frame a second lower there.
- **The drawn saucer** never stalled or jumped in any of the six runs (`jitter_read.ts`); one frame of 72 to 95 ms falls at a level's start, as before.
- **Page left:** R1 was paused four times, 92 s in all; those seconds are in no average.
- **Why the windmill bumped on air:** its wall was the box round the whole model, while the tower stands at the model's front: 4.1 m of open ground behind
  the legs (the tail hangs 8 m up), 1.4 m at each side, 0.4 m in front (the model cut at 19 heights).
