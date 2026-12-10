# TOR-T20 round 1: buildings that stop you, new sizes, the new shed, on the PC and the iPhone 13 (~20 min)

## Why

Three things changed since you last flew. The farm's things stand at the sizes you picked on the sheet (C): houses,
sheds and people nearer their real proportions. The outhouse is gone; the open shed with hay, barrels and a
wheelbarrow stands in its place. And a building you are too small to lift now stops you: the saucer halts at its walls
and slides along them, and the building wobbles in yellow. Once you are big enough to lift it, you fly
over it and take it as before. Only buildings do this (shed, house, greenhouse, barn, silo); tractors, carts, fences,
people and the loose things beside a building (a wheelbarrow, a wood pile, a chair) never stop you.

One thing is yours to pick: whether a building that will stop you should show it before you touch it. One version
shows only the yellow flash you know, as your beam reaches the building a moment before the stop; the other also draws a soft dark ring on the ground round every building that would stop you
now, and the ring goes once you can lift that building.

The level clocks do not fit the new sizes yet, so this round runs with no clock.

## Where to start

**On the PC (R1 to R4, ~8 min):**

- The PC's servers must be running (4180 for the PC, 4443 for the phone); the chat says so when it hands you this list.
- Chrome or Edge, one window, taller than wide is fine. Open each address in the same tab.
- Hold the mouse button down on the game and move the mouse to fly; the saucer stops when you let go.
- A click outside the game pauses it: click the game once to go on.

**On the iPhone (R5 to R8, ~10 min):**

- The phone on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before
  R5, check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R8.
- Close every private tab in Safari (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every
  incognito tab in Chrome first.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar).
- **No warning should show.** If one does ("This Connection Is Not Private" or "Your connection is not private"), or
  "the network connection was lost": do not accept or retry; stop there and tell the chat which row.
- **If the buildings, trees or tractors show black, the crops flat dark, or no models show at all: stop and tell the
  chat which row.**
- **R5 and R8 play themselves.** Do not drag. So the phone does not lock, tap the game once about every 20 seconds
  just above the white text at the bottom left, lifting straight off without sliding. Each runs **2 min 20 s**; time
  it with a watch or another device, and don't leave the browser while it runs. After each win a `Level 10 done!`
  card shows and the level starts again by itself: leave it.
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.

**On both:**

- Judge where a building stops you by the small dark round shadow on the ground, in the middle of the beam's pale
  circle, not by the saucer itself: the saucer flies high, so on screen it covers part of the roof or porch when it
  stops.
- The clock at the top reads about 99:00 and does not run out.
- At the bottom left, small white text reads `t20-... · <your browser> · ...`. It says `sent N` once the PC has the
  log; `NOT SENT`: stop and tell the chat.
- On a win card the button reads **Next level** but starts the same level again: don't press it, open the next
  address instead. A race card or race results may also show there: ignore them.

## Rows

### PC

| Row | Where | What to bring back |
|---|---|---|
| R1 | http://localhost:4180/?round=t20-p4n&level=4&noclock&again&fresh&wall=none . Three sheds stand up the screen, behind two tractors. Before you take anything, fly into the sheds and along them, and between two of them (only the smallest saucer fits through; if you have grown, reload the page). Then play until you win (3 tractors). | Being stopped and sliding along: `right`, `sticky` (you catch on corners or walls), or `annoying`? |
| R2 | http://localhost:4180/?round=t20-p4r&level=4&noclock&again&fresh&wall=ring . The same level with the dark ring round the sheds. Fly at the sheds the same way, while you are still the smallest size, then win. | The ring: `helps`, `no difference`, or `ugly`? |
| R3 | http://localhost:4180/?round=t20-p10r&level=10&noclock&again&fresh&wall=ring . The whole farm, with the ring. Play until you take the silo (up the screen, beside the barn). | The sizes: does anything look too big or too small beside the other things or the saucer? `fine`, or name it. |
| R4 | http://localhost:4180/?round=t20-p10n&level=10&noclock&again&fresh&wall=none . The same level without the ring, until you take the silo. | Your pick for the game: `ring` or `none`. R5 and R8 show the ring on the phone; you can change the pick there. |

### iPhone

| Row | Where | What to bring back |
|---|---|---|
| R5 | Safari: tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=t20-s10&test&bot=mid&level=10&noclock&again&fresh&wall=ring , then **2 min 20 s**. | No warning, the models in colour, and the white text says `sent`? `yes`, or which part did not. |
| R6 | In the same tab, https://192.168.10.18:4443/?round=t20-s5&level=5&noclock&again&fresh&wall=none and play until you win (3 houses; you need the fourth size for them). Before you grow, fly into the house up the screen from below and from its sides. A house stops you as a full rectangle, the empty corner left of its porch included. | Being stopped, under your finger: `right`, `too early` (stopped short of the house), `sticky` or `annoying`? |
| R7 | Thinking back to R6 | The houses going up into the saucer: `too slow`, `right` or `too quick`? |
| R8 | Chrome: tabs button, the incognito side, **+**. Go to https://192.168.10.18:4443/?round=t20-c10&test&bot=mid&level=10&noclock&again&fresh&wall=ring , then **2 min 20 s**. | No warning, the models in colour, and the white text says `sent`? `yes`, or which part did not. Add `ring` or `none` only if seeing it on the phone changed your R4 pick. |
| R9 | Anything, PC or phone | Anything odd: a building that stopped you where there was no wall, one you could fly into, something standing inside something else, a stutter, `NOT SENT`. |

Reply in one line, e.g.
`R1 <right/sticky/annoying> · R2 <helps/no difference/ugly> · R3 <fine/what> · R4 <ring/none> · R5 yes · R6 ... · R7 <slow/right/quick> · R8 yes · R9 nothing`.

## Undo

Nothing this round; Tailscale back on after R8.

## Automatic (done)

- Build: `npx vite build` of commit 8e78694's sources; servers `tor-preview` (4180) and `tor-preview-https` (4443),
  both `--host`, serving the same `index.html`. The Wi-Fi address is 192.168.10.18 (`ipconfig`).
- `ready_check.mjs` over `http://192.168.10.18:4180` (headless Chrome does not trust the phone's authority, so 4443
  refuses it there) on levels 4 and 10 with each cue, level 5, and the bot's level 10 link, each with `&test`: no
  script error, console error or failed request.
- `play_check.mjs` with `tools/play_check.json` on 4180: all 44 passed.
- Looked at in headless Chrome at phone size: the ring on and off at six places (levels 4, 5, 6, 10; saucer sizes 1,
  3 and 4): it shows round every building too big to lift, level 10's dark yard included, and on none at a size that
  lifts it. A drag into level 4's sheds: the saucer stops at the wall, the shed flashes yellow, and a turn to the side
  slides it out between two sheds.
- The bot never sticks: `tools/stuck_probe.ts`, levels 1 to 10, 200 seeds, three skills, 6,000 runs won, none stuck
  (again on 8e78694; its fail case, the bot without its way round the walls, had 43 stuck runs on level 10). With no clock
  the middle bot wins level 10 in 27.0 s (median of 20 seeds, longest 29.9 s; `tools/noclock_probe.ts 20`), well
  inside R5's and R8's 2 min 20 s.
- `npx tsc --noEmit`: exit 0; the ticket's own tests 146 of 146.
- Round check 1 (`round-checker`, the links without `round=` on 4180, 8 checks): 6 found, 6 fixed in this list. (1) The
  house is L-shaped and its walls are a full rectangle, so from level 5's start the saucer stops over bare ground, its
  edge 1.3 m short of the porch: said in R6, with `too early` as an answer (two boxes a house is the fix if it bothers).
  (2) The saucer is drawn high and covers the roof or porch when it stops: judge by its shadow. (3) "Shows nothing
  beforehand" was not exact: the too-big yellow starts 0.18 to 0.35 s before the stop. (4) Between two sheds only the
  smallest saucer fits: said. (5) Two phone lines from TOR-T19's round 2 restored (black models; Tailscale checked
  again). (6) The message says that both servers run. Held: every building on levels 1 to 10 stops the disc at its
  box from 16 sides at each step and is lifted from its own step on (the same check with the walls turned 90 degrees
  fails by 0.40 to 0.58 m); the ring follows the box and goes once the building can be lifted; a scratch build of
  HEAD equals `dist`. Cannot tell: the feel and the rise (R1, R6, R7); the frame rate and the certificate on the
  phone; the sizes against real things (R3).
- Round check 2 (the fixed parts, 5 checks): 3 found, 3 fixed. (1) A bug: the second size of saucer crept through the
  gap between two sheds that is narrower than it (17 of the 32 such gaps on levels 4 to 10 held, 15 let it in). Fixed
  in 8e78694: the new test fails on the sim before and passes now, all 32 gaps hold, and the stuck probe, the tests and
  the play check were run again on the new build. Not seen by a third check (two a round). (2) The loose things beside a
  building do not stop you: said. (3) Two circles show on the ground; the small dark one is what stops: said. Held: all
  four sides of level 5's first house are reached at the smallest size and each stops the saucer at its walls; the
  message matches this list.

## Results (2026-12-10, the PC in Chrome 158, the iPhone 13 in Safari 27.2 and Chrome 158)

| Row | The user's words | What it settles |
|---|---|---|
| R1 | "right (though needs more reaction to bumping against things, both from saucer and the shed)" | stopping and sliding hold; the reaction is too weak (below) |
| R2 | "no difference" | with R4: the ring goes |
| R3 | "silo looks to tall even against the largest saucer" | true: the silo pair is 15.24 m tall, the saucer flies at 13 m at its last size (the barn 7.46 m, the house 4.59 m) |
| R4 | "no ring" | TOR-T20-Q8: nothing before contact |
| R5 | "yes, sent" | no warning, models in colour, logs in |
| R6 | "not too soon, but needs more feedback to the player" | the one rectangle a house holds (TOR-T20-Q7), no two boxes; the same weak reaction as R1 |
| R7 | "right" | the house's rise stays at 0.5 s |
| R8 | "yes, sent" | as R5; the R4 pick not changed |
| R9 | "nothing" | |

- **Why the bump reads as nothing** (a scratch run on the sim: each building at every step it blocks, 40 sides each): the
  beam is twice the disc, so the too-big wobble (0.35 s) starts 1 to 29 ticks before the stop, and the view skips
  the bump's own wobble while one runs: 602 of 640 bumps showed nothing new. The saucer itself has no reaction.
- **The frame bar** (`fps_read.py`, level 10 with the ring, the heavier case): every try after the first meets it, 5 of 5 in
  Safari (averages 59.0 to 59.9, worst seconds 55 to 59) and 5 of 5 in Chrome (59.3 to 59.9, 56 to 58). The first try
  misses in both (57.5 and 58.0, worst seconds 36 and 33): the long frames in the first 2 seconds after load that every
  round since TOR-T12 has shown (TOR-T19's round 2: 30 and 42), and in Chrome a second of 49 as the sound starts.
- `t19-2s6` of 20:33 is not a row: the phone's Safari reopened TOR-T19's last link for 7 s.
