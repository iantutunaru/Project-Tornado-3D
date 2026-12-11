# TOR-T22 round 2: the windmill's smaller wall on the iPhone 13 (~4 min, Safari)

## Why

In round 1 the windmill stopped the saucer too far from its legs, above all at the back. Now only the legs stop it: the ground under the
wheel and the tail is open. The small saucer can so fly under the wheel, which would hide it; there the windmill thins out to fine
dots over it, as the trees do. This round asks whether the stop feels right now and whether you always see your saucer.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). The address is https://192.168.10.18:4444 .
- The phone upright, on the same Wi-Fi as the PC. **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows
  Connected. Back on after R4.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop there and
  tell the chat which row.
- At the bottom left, small white text reads `tor-t22-r2-... · iOS Safari · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- You fly by sliding your finger; the saucer stops when you lift it. The clock reads about 99 minutes and does not run out.
- The windmill turns yellow and shakes while you are too small for it: that is meant.
- `Paused` when you come back from copying an address is the previous row's page: don't tap it, paste the new one. Only R2 goes on
  in R1's page: there, tap it once.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4444/?round=tor-t22-r2-a&test&level=15&noclock&again&fresh . You start small, with the windmill straight up the screen, across the road. Push against it from the front, the left and the right, then fly round it and push down against it from behind. | The stop on all four sides: `fine`, or where it still stops too far off or too close. |
| R2 | Stay on R1's page, no new address. Fly under the wheel behind the legs, to and fro, for about 10 seconds. | Did you see your saucer all the time? `yes`, or where you lost it. |
| R3 | https://192.168.10.18:4444/?round=tor-t22-r2-b&test&level=15&noclock&again&fresh&stage=0,-18,4 . You start as the second biggest saucer, behind the windmill. Slide straight down, and lift your finger as soon as the windmill stops you. The end of its tail then shows as a thin yellow line on your saucer. If you slip past, reload the page. | The thin line: `fine`, or `fix it`? |
| R4 | https://192.168.10.18:4444/?round=tor-t22-r2-c&test&level=15&noclock&again&fresh&stage=12,6,5 . The biggest saucer. Fly over the windmill, up and to the left, and lift it: about half a second, then the win card. | Did the windmill look whole until it was gone? `yes`, or what looked off. |
| R5 | Anything, any row | Anything odd. |

Reply in one line, e.g. `R1 fine · R2 yes · R3 fine · R4 yes · R5 nothing`.

## Undo

Nothing to undo: closing the private tabs forgets the round. Tailscale back on after R4.

## Automatic (done)

- Build: `npx vite build` of the commit "TOR-T22 chat 5: the checks' findings fixed", served on 4180 and, over https, on 4444.
- The new tests fail on the old code and pass now: the stop at the legs from four sides, the windmill also turned a quarter; the bot's way
  round the legs; the windmill seen through only under a saucer lower than 5.5 m. The sim's, the bot's, the view's and the bundle check's 215
  tests pass, `tsc` is clean.
- The real level 15, flown at sizes 1 to 4 from four sides: the saucer's edge rests on the legs' box each time. The model's legs, measured in
  the bundle, lie within 4 cm of that box; a made-up model with a low wheel fails the check.
- Looked at at every size at the new stops: the small sizes stay in sight under the wheel, size 5 sees the windmill whole.
- The test bots win every level from 1 to 20 with no clock, 20 runs a skill, 20 of 20 each (not shown to fail).
- The read of the diff and round check 1 both found the windmill's legs cut out of its picture in the goal bar; fixed, the picture seen
  cut before the fix and whole after it. The play check: all 48 passed, on the fixed build too.
- Round check 1 (`round-checker`, on d6c7675): 5 found, 5 settled: that picture, R3's colour and slide, the yellow windmill, a line of the ticket. Holds: every row walked
  with a scripted finger; 384 flights at each of the five other buildings end as before.
- Cannot tell here: the feel of the stop, whether the thin line bothers, how Safari draws the fine dots.

## Results (2026-12-11, the iPhone 13, Safari)

Build 353f5a2 (the game of 15a75fd); the play check 48 of 48 on it before the round. All five rows pass by the user's word.

| Row | The user's words | What the phone's files say | Status |
|---|---|---|---|
| R1 | "fine" | 6.9 s of play, the finger down for 4.5 s of it, 3 bumps; the shortest flight that pushes all four sides takes 2.7 s (the level's own sim), so it fits | passed |
| R2 | "yes" | the same page: about 2 s were left for it, not the 10 s asked | passed on a short look |
| R3 | "fine" | 7.3 s of play as the second biggest saucer, 4 bumps | passed: the thin line stays |
| R4 | "yes" | level 15 won 0.8 s after its start, as the biggest saucer | passed |
| R5 | "all good" | | passed |

- **What the files cannot show:** where the saucer was, since they hold the touches and the bumps, no places. That R1 reached all four sides and R2 went under
  the wheel rests on the user's word.
- **The windmill's picture** for the goal bar took 245 ms on the round's first page and 20 and 22 ms on the next two, all before the game could be played.
- The events and frames files of 14:14:54 (`tor-t22-r1-e`) are an old tab of round 1 that loaded again before the round: no touch in it, in no result.
