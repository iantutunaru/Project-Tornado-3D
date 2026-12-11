# TOR-T21 round 2: the farm with your picks, on the iPhone 13 (~13 min, Safari then Chrome)

## Why

Your three picks are in the game: sparser woods that reach out of sight, dark land past the wall, and a shadow under everything. In
round 1 the phone fell a little short of its frame rate when the saucer is at its biggest. This round measures it again, and three
short stands show which part of the picture costs the most, in case it still falls short. It also asks the two things round 1 left
open: the woods with the small saucer, and the edge of the farm. What passed in round 1 is not asked again.

## Where to start

- This build has **no new sounds**: a short blip when something is lifted is all there is. The sounds are on the other page
  (TOR-T26). If that page is open on the phone, close it first.
- The PC's server must be running (the chat says so when it hands you this list). The address is https://192.168.10.18:4444 .
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows Connected. Back on after R10.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every incognito
  tab in Chrome.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop there and
  tell the chat which row.
- At the bottom left, small white text reads `tor-t21-r2-... · <your browser> · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- You fly by sliding your finger; the saucer stops when you lift it.
- In every row but R9 the clock reads about 99 minutes and does not run out. A race card may show on a win card: ignore it.
- `Paused` when you come back from copying an address is the previous row's page: don't tap it, paste the new one. Only R8 goes on in
  R7's page: there, tap it once.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4444/?round=tor-t21-r2-a&test&bot=mid&level=6&noclock&again&fresh . It plays itself for **2 min 20 s** (time it on a watch or another device): don't drag. So the phone does not lock, tap the game about every 20 seconds just above the white text, lifting straight off without sliding. After each win the level starts again by itself. | The models in colour, and the white text says `sent`? `yes`, or which part did not. |
| R2 | In the same tab, https://192.168.10.18:4444/?round=tor-t21-r2-b&test&level=6&noclock&again&fresh&stage=-20,30,5 . You start as the biggest saucer. **First let it stand for 35 seconds:** no flying, only one tap without sliding after about 20 seconds. Then fly over the whole map for about a minute, all four edges too. Keep off the red barn up and to the right (it stands in a pale column of light): taking it ends the level. If you do, reload the page. | The look, with the dark land past the wall, the woods and the shadows: `fine`, or what looks off and where? Known already, name them only if they bother you: the wheat shows no shadows on it; a fence's shadow is a solid strip; the small things in a house's yard (bucket, chair) have none; at the edges the dark trees past the wall cover a part of the saucer's white ring. |
| R3 | https://192.168.10.18:4444/?round=tor-t21-r2-c&test&level=6&noclock&again&fresh&stage=-20,30,5&see=0 . Let it stand for **35 seconds**, one tap without sliding after about 20 seconds. No flying. | `done`. Nothing to look at. |
| R4 | https://192.168.10.18:4444/?round=tor-t21-r2-d&test&level=6&noclock&again&fresh&stage=-20,30,5&cast=0 . The same 35 seconds. The shadows are off here on purpose. | `done`. |
| R5 | https://192.168.10.18:4444/?round=tor-t21-r2-e&test&level=6&noclock&again&fresh&stage=-20,30,5&ratio=1.5 . The same 35 seconds. The picture is less sharp here on purpose. | `done`. |
| R6 | https://192.168.10.18:4444/?round=tor-t21-r2-f&test&level=6&noclock&again&fresh&stage=-35,-45,1 . You start as the smallest saucer in the middle of the woods. Fly about among the trees for 20 seconds. A tree in front of your saucer turns partly see-through, so that you can see the saucer and its beam. | `fine` if you always knew where your saucer was and the see-through trees looked right. Otherwise `lost it`, or what bothers. |
| R7 | https://192.168.10.18:4444/?round=tor-t21-r2-g&test&level=6&noclock&again&fresh . You start on the road, as the smallest saucer. Slide right and hold: you follow the road for about 11 seconds, until the saucer stops at the gap in the wall. | The stop itself: `fine` or `annoying`? |
| R8 | Stay on R7's page, at the gap, no new address. If it says `Paused`, tap once. Look at the road and the land past the wall. | Does the dark land tell you that the farm ends here? `yes`, or `looks like a way out`. |
| R9 | https://192.168.10.18:4444/?round=tor-t21-r2-h&level=1&fresh . This one has its real clock, 15 seconds. Win level 1 (5 farmers, the tall figures; if the clock beats you, **Retry**), then tap **Next level** and watch level 2 appear. | The change to level 2: `fine`, or a wait or a jump? |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R10 | Tabs button, the incognito side, **+**. Go to https://192.168.10.18:4444/?round=tor-t21-r2-i&test&bot=mid&level=6&noclock&again&fresh . It plays itself for **2 min 20 s**, as R1: a tap about every 20 seconds, no dragging. | The models in colour, and the white text names Chrome and says `sent`? `yes`, or which part did not. |
| R11 | Anything, any row | Anything odd: a stutter you could point to, a shadow in the wrong place, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 yes · R2 fine · R3 done · R4 done · R5 done · R6 fine · R7 fine · R8 yes · R9 fine · R10 yes · R11 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets it. Tailscale back on after R10.

## Automatic (done)

- Build: `npx vite build` of 5bccc97; `tor-preview` (4180) serves it, and 4444 serves the same folder over https; both answer 200 with
  that build's script, 4444 at the Wi-Fi address 192.168.10.18 (`ipconfig`). `tsc` clean, the view's 87 tests pass.
- `play_check.mjs` with `tools/play_check.json` on 4180, on this build: all 48 passed.
- `ready_check.mjs` on the rows' 9 links (without `round=`, with `&test`): all ready, no script error, console error or failed request;
  on a port with no server it fails.
- The rows walked in headless Chrome with a scripted finger, nothing logged: R7's saucer stops at the gap in the wall after 10.6 s.
- The three link switches of R3 to R5 each draw what they say (shots of R2's start, pixels that differ by more than 24 of 255: the same shot against
  itself 0, the trees whole 2,804, round the saucer only, no shadows 65,727, fewer pixels a canvas of 584 x 1039 in place of 779 x 1386).
- Round check 1 (`round-checker`, on 16699c0's build): 6 found, 6 settled. Fixed in the game (5bccc97): (1) a building's shadow was one slab round the
  house and its yard's things, so it lay on the sunny side too: the yard's things are left out (a test, shown to fail on the old code);
  (2) past the wall the trees' shadows turned into stairs 6 m out, where the small saucer stops: sharp to 18 m now (ten places shot
  before and after). Fixed in this list: (3) the stop at the wall is asked on the road, whose way there takes a known time; (4) R8 asks
  whether the dark land says "the edge"; (5) this part was incomplete. Left as it is and named in R2: (6) the trees past the wall do not thin out under
  the biggest saucer's ring; thinning them costs pixels, which this round measures, and nothing there can be lifted.
- Round check 2 (on the two fixes and the changed rows): 2 found, 1 settled, 1 left open. Settled: R8 has no address of its own, so it says what to do
  with `Paused`. Left open: a thin wedge of shade stays in the corner between a house's two wings (one hull round an L-shaped
  house); tiny at R2's size. Holds: all 119 buildings of levels 4 to 10 shot old and new (40 and 12 of the 79 sheds looked at), one of each
  kind lifted, no seam at 18 m, the coarser picture inside the farm not visible in pairs of shots.
- Cannot tell here: the frame rate (the phone's own, read from R1 to R5 and R10); whether the see-through dots shimmer in motion (R6); a wait at
  the level's change on the phone (R9; 102 ms the longest frame on the PC).
