# TOR-T21 round 1: the rebuilt farm on the iPhone 13 (~15 min, Safari then Chrome)

## Why

The farm's ten levels are laid out anew, as you approved them on the map sheets: real roads that cross, plots side by side along
them, hedges between the plots, corn and wheat behind the pumpkins, woods with ponds, and our own stone wall round the edge. The
roads now go on through the wall into the distance. This round checks four things only the phone and you can tell: whether the
phone keeps its frame rate on the biggest map, whether the corn and wheat look like something to take, whether you can lose your
saucer among the trees, and whether the open road at the edge looks like a way out.

## Where to start

- **This round comes second, after the sound round (TOR-T26).** That one is on port 4443; this one is on **4444**:
  https://192.168.10.18:4444 . This build does not have the new sounds yet: a short blip when something is lifted is all there is.
- The PC's server must be running (the chat says so when it hands you this list).
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows Connected. Back on after R8.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every incognito
  tab in Chrome.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop there and
  tell the chat which row.
- At the bottom left, small white text reads `tor-t21-r1-... · <your browser> · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- If buildings, trees or tractors show black, or no models show at all: stop and tell the chat which row.
- You fly by sliding your finger; the saucer stops when you lift it.
- In R1 to R6 and R8 the clock reads about 99 minutes and does not run out, and a win card's **Next level** starts the same level
  again: paste the next address instead. In every row a race card may also show on the card: ignore it.
- `Paused` when you come back from copying an address is the previous row's page: don't tap it, paste the new one.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4444/?round=tor-t21-r1-a&test&bot=mid&level=6&noclock&again&fresh . It plays itself for **2 min 20 s** (time it on a watch or another device): don't drag. So the phone does not lock, tap the game about every 20 seconds just above the white text, lifting straight off without sliding. After each win the level starts again by itself. | No warning, the models in colour, and the white text says `sent`? `yes`, or which part did not. |
| R2 | In the same tab, https://192.168.10.18:4444/?round=tor-t21-r1-b&level=6&noclock&again&fresh . Play the level your own way until you take the red barn (up the screen from the start; you need the biggest size for it). | While you played, did you at any moment go for the green corn plants or a flat, plain orange-yellow wheat field, expecting to take them? `no`, `corn`, `wheat` or `both`. |
| R3 | https://192.168.10.18:4444/?round=tor-t21-r1-c&test&level=6&noclock&again&fresh&stage=-20,30,5 . You start as the biggest saucer. **First let it stand for 35 seconds:** no flying, only one tap without sliding after about 20 seconds, so the phone does not lock. Then fly over the whole map for about a minute, all four edges too. Keep off the red barn up and to the right (it stands in a pale column of light): taking it ends the level. If you do, reload the page. | The look of the whole map: `fine`, or what looks off and where (left, right, top, bottom)? Past the wall the trees end and plain dark ground begins: say if that bothers you. |
| R4 | https://192.168.10.18:4444/?round=tor-t21-r1-d&level=6&noclock&again&fresh . You start on the road, as the smallest saucer. Slide right and hold: you follow the road for about 11 seconds, until the saucer stops at the gap in the wall. | The road going on past the wall: `clearly the edge`, or `looked like a way out`? And the stop itself: `fine` or `annoying`? |
| R5 | https://192.168.10.18:4444/?round=tor-t21-r1-e&test&level=6&noclock&again&fresh&stage=-35,-45,1 . You start as the smallest saucer in the middle of the woods. Fly about among the trees for 20 seconds. The trees in front of your saucer thin out so that you can see it and its beam. | Did you always know where your saucer was? `yes` or `lost it`. And the trees thinning out: `fine`, or what bothers? |
| R6 | https://192.168.10.18:4444/?round=tor-t21-r1-f&test&level=6&noclock&again&fresh&stage=0,20,2 . You start over corn. Fly in short slides and lift your finger with the beam on the corn, then on a green hedge between two plots; watch each for 2 seconds. The hedge is meant to move only a little. | The plants moving under the beam: `right`, `too much`, `too little`, or which of corn and hedge does not move or looks wrong? |
| R7 | https://192.168.10.18:4444/?round=tor-t21-r1-g&level=1&fresh . This one has its real clock. Win level 1 (5 farmers, the tall figures; if the clock beats you, **Retry**), then tap **Next level**. On level 2 slide a little so that the clock starts, lift your finger and let it run out (about half a minute). Then tap **Retry**. | Both changes of level, after **Next level** and after **Retry**: `fine`, or a wait, a jump or something missing on the map? |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R8 | Tabs button, the incognito side, **+**. Go to https://192.168.10.18:4444/?round=tor-t21-r1-h&test&bot=mid&level=6&noclock&again&fresh . It plays itself for **2 min 20 s**, as R1: a tap about every 20 seconds, no dragging. | No warning, the models in colour, and the white text names Chrome and says `sent`? `yes`, or which part did not. |
| R9 | Anything, any row | Anything odd: a stutter you could point to, something standing on a road or inside something else, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 yes · R2 no · R3 fine · R4 clearly the edge, fine · R5 yes, fine · R6 right · R7 fine · R8 yes · R9 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets it. Tailscale back on after R8.

## Automatic (done)

Ready for the user: both round checks ran, and what they found is settled or listed here.

- Build: `npx vite build` of 173443c's sources (built again in chat 8, no source changed since); `tor-preview` (4180) serves it, and
  4444 serves the same folder over https; both answer 200. The Wi-Fi address is 192.168.10.18 (`ipconfig`).
- The pack's stone wall left the models' bundle: 9,744,792 to 9,406,668 bytes (4.51 MB gzipped); `bundle_check` passes. `tsc` clean, the
  view's 77 tests pass.
- `play_check.mjs` with `tools/play_check.json` on 4180, after the fixes (173443c): all 48 passed.
- `ready_check.mjs` on the rows' links (without `round=`, with `&test`), again on the fixed build in chat 8: all 8 ready, no script error,
  console error or failed request; on a port with no server it fails.
- The rows walked in headless Chrome with a scripted finger, on the build before the fixes: R4 stops at the gap in the wall after
  11 s; R7's level 2 runs out in 30 s, **Retry** gives the same map back with the full clock; R6's corn and hedges move under
  the beam, a paused game does not (the trees' bending can hardly be seen since the fixes: round check 2). The bot of R1 and R8 wins level 6 in 30.2 s, four wins a row.
- Round check 1 (`round-checker`): 6 found, 6 settled. Fixed in the game: (1) the woods hid the small saucer whole, so a tree in front of it
  now thins out (the saucer seen at 18 woods spots: 47 to 62%, from 1 to 62% before; 61 is whole); (2) trees from past the wall stood
  over level 1's corner, and over 6 more levels, and hid the farm's last metres: none does now (a test on all ten levels); (4) the
  grass ended 1.5 m short of the wall: it reaches it. Fixed in this list: (3) R6 in short slides, since the speed is fixed; (5) the
  race card in every row; (6) R3 stands 35 s. Left open: past the trees the ground is plain and dark (R3 asks).
- Round check 2 (`round-checker`, on what the fixes touched): 6 found, 2 settled in this list, 4 looks left open. Settled: the trees
  under the beam are thinned, so their bending can hardly be seen (moved pixels at two spots 537 to 56 and 1215 to 424): R6 asks of
  corn and hedge only; this list said otherwise. Left open: a crown just behind the saucer is cut open too, and fine dots cross the saucer's
  top when a crown is in front (R5 asks what bothers); past the wall on level 10's north road, and on level 7's west road, a clump of
  trees covers a part of the road's side. Holds: the thinning at all five sizes (67 to 82% of the saucer's and beam's pixels as with
  no trees, 23 to 52% with the thinning off); no tree past the edge over the farm or its wall, and the grass up to the wall, on all ten levels
  (120 shots); R3, R5, R6 and R7 walked. Cannot tell here: the frame rate, and whether the dots shimmer in motion (R5).
- Shots after the fixes, 27 places on levels 1 and 6: nothing logged; the worst view found, R3's start, 812,335 triangles in 211 calls.
- Not measured here: the frame rate (the phone's own, read from R1, R3 and R8).

## Results (2026-12-11, the iPhone 13)

Build 173443c. The user on the whole: "we will need to add some prebaked shadow as the level reads flat at the moment"; "the woods behind
town should be sparser, but extend more into background so there are no gaps behind woords".

| Row | The user's words | What the phone's files say | Status |
|---|---|---|---|
| R1 | "all good, sent" | level 6, the bot, Safari, 5 wins: averages 56.9 (the load's try), 57.7, 57.8, 58.0, 58.1, no second under 50 after the first try (worst 52) | **misses the bar** (58) by 0.2 to 0.3 on two of four tries |
| R2 | "all good, everything reads correctly" | won in 27 s; 60 fps up to the biggest size, then down to 55 | passed |
| R3 | "woods beyond town end too abruptly (see comments above). also area beyond playable area can be a darker color tint, so player knows where playable area ends" | the biggest saucer: 52.0 to 56.8 in every 10 s, 54.0 over the first 30 s | **failed**: the look past the wall; **misses the bar** |
| R4 | "see comment above" | 60 fps steady at the smallest size | the road's end is taken as R3's darker tint; whether the stop at the wall is fine was not said |
| R5 | "yes" | no file: this address never reached the PC, between R4's page and R6's | **not seen**; asked again in the next round, the trees thinning out too |
| R6 | "right" | 60 fps | passed |
| R7 | "fine" | level 1 won, level 2 ran out, **Retry**, then won; 60 fps | passed |
| R8 | "yes, sent" | level 6, the bot, Chrome: 57.9 (the load's try), then 58.3, 58.5, 58.4, 58.7, worst second 54 | passed |
| R9 | "nothing" | | passed |

- **The frame rate** (`fps_read.py`, `jitter_read.ts`): the game's own step takes 2 to 3 ms a frame, also in the slow view, so the time goes
  to the drawing. It falls with the saucer's size, so with how much of the map is on screen: R4's small saucer 16.7 ms a frame on average,
  R3's biggest 18.1 ms. Which part of the drawing it is (the triangles, the trees' thinning, the ground) is not known.
- Playable in 1.0 s (level 1) to 2.2 s (level 6 with the bot).
