# TOR-T23 round 1: how the saucer flies and lifts, on the iPhone 13 (~8 min, Safari)

## Why

Until now the saucer slid over the farm without moving itself, its beam was a still cone, and things rose through it. This round puts new
versions beside today's: the saucer tips and bobs, light runs up the beam, a lift throws dust, things are sucked in under the saucer, and a
turn takes a shorter slide. You switch them while you fly, and pick.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). The address is https://192.168.10.18:4444 .
- The phone upright, on the same Wi-Fi as the PC. **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows
  Connected. Back on after R6.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop there and
  tell the chat which row.
- At the bottom left, small white text reads `tor-t23-r1-... · iOS Safari · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- **The five buttons at the bottom:** Motion, Turn, Beam, Lift, Rise. Each tap shows that part's next version, and after the last comes the
  first again. `today` (grey) is the game as it was. They start on the new versions. Switch as often as you like, also while a thing is in the air.
- You fly by sliding your finger anywhere above the buttons; the saucer stops when you lift it. The clock reads about 99 minutes and does
  not run out. Lifting the big red barn ends the level: tap
  **Continue**, then **Next level**, and the same level starts again.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4444/?round=tor-t23-r1-a&level=6&feel&noclock&again&fresh . Fly, stop and turn, and tap **Motion** through `today`, `A` (calm), `B` (springy) and `C` (loose). | Which one: `today`, `A`, `B` or `C`. |
| R2 | The same page. Slide far to one side, then back the other way, a few times; then tap **Turn** and do the same. `new` turns back after a short slide. | Which one: `today` or `new`. With `new`: does the saucer ever turn when you did not mean it? |
| R3 | The same page. Tap **Beam** through `today`, `soft` and `strong`, over the orange pumpkins, the grass and the pale road. | Which one: `today`, `soft` or `strong`. |
| R4 | The same page. Lift orange pumpkins (a field of them lies just below the start, others all over the farm; the green plants stay), with **Lift** on `new` (bits of dust and grass where a thing leaves the ground, a flash under the saucer, the white ring blinks), then on `today`. | Which one: `today` or `new`. |
| R5 | https://192.168.10.18:4444/?round=tor-t23-r1-b&level=6&feel&noclock&again&fresh&test&stage=0,0,4 . You start as the second biggest saucer. Lift the white house up and to the right of you with **Rise** on `new`, then other houses with **Rise** on `today` and on `new` again. In `new` a thing is pulled thin and goes in under the saucer. If you lift the red barn, reload the page: that brings the big saucer back. | Which one: `today` or `new`. |
| R6 | The same page. Set all five buttons to your picks and fly for a minute, lifting whatever comes. | Is it too much anywhere, or does something hide what you want to see? `no`, or what. |
| R7 | Anything, any row | Anything odd. |

Reply in one line, e.g. `R1 B · R2 new, no · R3 soft · R4 new · R5 new · R6 no · R7 nothing`. A pick can come with a wish, such as "B, but less".

## Results (2026-12-11, 20:01 to 20:04, the user on the iPhone 13 in Safari)

| Row | What came back | What it settles, and what the phone's files say |
|---|---|---|
| R1 | "A" | The calm motion (TOR-T23-Q12). `A` stood 83 s, `B` 12, `C` 3, `today` 3. |
| R2 | "new" | The short slide. `new` 99 s, `today` 2 s. Whether it ever turned unmeant was not answered by itself; R6 and R7 are "all good". |
| R3 | "soft" | The soft beam. `soft` 98 s, `strong` 2, `today` 1. |
| R4 | "new" | The dust, the flash and the blink. `today` 2 s. |
| R5 | "new" | The sucked-in rise. **Not compared where the row asked:** in the second link Rise stayed on `new`, so no house was lifted with `today`; `today` was tried about 4 s in the first link, with the small saucer. The barn was lifted after 23 s and the rest flown small. Put to the user with the next question: "yes, it stands" (TOR-T23-Q14). |
| R6 | "no, all good" | Nothing is too much. |
| R7 | "all good" | Nothing odd. |

The frame bar (TOR-Q06), from the events files in `docs/sessions/events/`, level 6: after the first 10 s of each page it holds, 90 s at 59.5 fps with
the worst second 56, and 54 s at 59.3 with the worst 55 (a level's end and restart in it). The page's first 10 s miss it: 13 and 54, 13 and 25 in the first two seconds, as in
TOR-T03's rounds before this ticket (worst seconds 3, 19 and 23), and one second of 49 about 6 s in, with a gap of 199 ms beside the first button's tap and the
sound's start (the cause is not shown). A long frame (over 25 ms) follows 33 of 36 touches; in TOR-T03's round 2 it was 13 of 16, so it is older than this ticket.

## Undo

Nothing to undo: closing the private tabs forgets the round. Tailscale back on after R6.

## Automatic (done)

- Build: `npx vite build` of the commit "TOR-T23 chat 2: round 1's check", served on 4181 and, over https, on 4444.
- The view's and the input's 117 tests pass and `tsc` is clean. The new tests fail on broken copies: the dust always grass green, bits that stay
  in the air, a flash that never goes out, a thing's foot hidden behind the hull, a saucer that
  tips 60 degrees and more when flown to and fro. The old rise fails the new rise's check by 5 m on the barn.
- With scripted touches: turning back takes 72 px of slide on `new` and 162 px on `today`; a press on a button that slides off it never steers;
  each tap shows the next version.
- Looked at in headless Chrome at phone size: the beam on grass, sand and soil at sizes 1, 3 and 5; each motion in four directions, at a stop and
  hovering; a pumpkin, a crate, a tractor, a house and the barn rising, old beside new. Found and fixed: big things went behind the hull at 40% of
  the new rise, the flash covered the whole saucer, the dust looked like stones, the strong beam hid the crates.
- The test bot wins level 6 with every new version on (`C` and `strong` too), nothing logged as a warning or an error; 148 draw calls with the new versions and with today's
  (on 709dcc7, before the round check's fixes).
- The play check (`play_check.mjs`, `tools/play_check.json`) on that build: 59 of 59, on links without the buttons. That run was on
  the build before the round check's fixes, which change only the versions behind the buttons.
- Round check 1 (`round-checker`, on 709dcc7): 6 found, 6 fixed: the loose motion stood the saucer on its edge when flown to and fro (now 38 degrees at
  most, with its rocking a little more), the way back after a win, the green plants that cannot be lifted, the reload in R5, what the message left out, the
  dust without grass. Holds: a link without the buttons draws the same picture as the build before this ticket (16 shots, 0 pixels apart; with the buttons
  thousands are), a thing that sinks back lands as before.
- Round check 2, on 3c831b1: nothing found; the lean peaks at 12, 27 and 39 degrees in any to and fro, the cap adds no jump, grass and clods show in the
  dust (faint on sand). `C` still whips from side to side when the thumb goes to and fro about every 0.3 s: the user judges that.
- Cannot tell here: the feel, the frame rate and how Safari draws the new beam, the certificate on the phone.
