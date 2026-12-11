# TOR-T23 round 2: growing, things that react, and bumps, on the iPhone 13 (~8 min, Safari)

## Why

Round 1's picks are in the game. This round puts three more parts beside the game as it was: the moment the saucer grows a size, what the
things near the beam do, and what happens when you fly into a building. You switch them while you fly, and pick.

## Where to start

- This round comes **after TOR-T25's phone round**. Its server must be running (the chat says so when it hands you this list). The address is
  https://192.168.10.18:4444 .
- The phone upright, on the same Wi-Fi as the PC. **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows
  Connected. Back on after R6.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop there and
  tell the chat which row.
- At the bottom left, small white text reads `tor-t23-r2-... · iOS Safari · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- **The three buttons at the bottom:** Size, Things, Bump. Each tap shows that part's next version, and after the last comes the first
  again. `today` (grey) is the game as it was. They start on `new`, `soft` and `thud`. Switch as often as you like.
  **A reload puts them back** to `new`, `soft` and `thud`.
- You fly by sliding your finger anywhere above the buttons; the saucer stops when you lift it. The clock reads about 99 minutes and does
  not run out. Lifting the big red barn ends the level: tap **Continue**, then **Next level**, and the same level starts again.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4444/?round=tor-t23-r2-a&level=6&feel&noclock&again&fresh&sound=0&music=0 . This link has no sound, on purpose. Lift the orange pumpkins just below the start until the saucer grows (about 8 of them): with **Size** on `new` it swells and a ring of light runs out. Then tap **Size** to `today` and lift crates, fences and pumpkins until it grows again (about a minute). To see the first growth again, reload the page (Size is then on `new`). | Which one: `today` or `new`. And with `new`: without sound, can you tell a growth from an ordinary lift? `yes` or `no`. |
| R2 | https://192.168.10.18:4444/?round=tor-t23-r2-b&level=6&feel&noclock&again&fresh . Fly in short slides past the pumpkins and people in the field below the start, and stop beside them; then fly up to the white house, up and to the right of the start, and stop with the beam on its edge. Tap **Things** through `today`, `soft` and `strong`. Small things tremble and tip toward the beam, people turn to you and hop, and what is too big turns yellow and leans toward you and falls back. | Which one: `today`, `soft` or `strong`. |
| R3 | The same page, the saucer still small (if the house is lifted, reload the page and set **Things** to your pick again). Fly straight into the white house a few times, then along its wall. Tap **Bump** through `today`, `nudge` and `thud`. In `nudge` the saucer tips and springs back and the house shakes; `thud` is stronger, with dust and a small shake of the whole picture. | Which one: `today`, `nudge` or `thud`. |
| R4 | The same page, **Bump** on `thud`, straight into the house again. | The shake of the whole picture: `right`, `too much` or `too little`. |
| R5 | https://192.168.10.18:4444/?round=tor-t23-r2-c&level=6&feel&noclock&again&fresh&test&stage=0,0,4 . You start as the second biggest saucer. Set the three buttons to your picks. Fly into the red barn straight ahead (it is still too big for you), then over the houses and the fields for a minute. If you lift the barn later, reload the page: that brings this saucer back; then set the buttons to your picks again. | Is it too much anywhere, or does something hide what you want to see? `no`, or what. |
| R6 | Anything, any row | Anything odd. |

Reply in one line, e.g. `R1 new, yes · R2 soft · R3 thud · R4 right · R5 no · R6 nothing`. A pick can come with a wish, such as "strong, but less hopping".

Not in this round: the second before the win card. It needs a line of TOR-T25's and comes after that ticket; what the win and the fail do
behind the card is built and waits for it.

## Results (2026-12-11, 20:57 to 21:00, the user on the iPhone 13 in Safari)

Two pages reached the PC: R1's link (`tor-t23-r2-a`, 72 s in play) and R5's (`tor-t23-r2-c`, 27 s). R2's link never did: the Things and Bump switches of
R2 to R4 are in R1's page, the one without sound.

| Row | What came back | What it settles, and what the phone's files say |
|---|---|---|
| R1 | "new" | The pop and the ring of light (TOR-T23-Q15). **Size stayed on `new` all through** (4 growths); `today` was not shown in this round, though it is the game every earlier round flew. The second question, whether a growth can be told from a lift without sound, was not answered: asked again. |
| R2 | "soft" | The soft reactions. `soft` 129 s, `strong` 4, `today` 1. |
| R3 | "thud" | The thud, with its dust and the camera's shake (Q13 stands). `thud` 130 s, `nudge` 4, `today` 1. |
| R4 | "right" | The shake's strength stays. |
| R5 | "no, all good" | Nothing too much or in the way. The barn was lifted after 21 s and the page left 5 s later, so the minute over the houses was about 20 s. |
| R6 | "nothing" | Nothing odd. |

The frames, from the events files in `docs/sessions/events/` (`fps_read.py`; the bar is judged in the phone's frame round, Done when 2): in R1's page, from 26 s on,
50 s at 59.3 to 59.7 fps with the worst second 57, and 55 at the level's end; before that the page's first seconds (29, 20) and one second of 48 at about 22 s,
a second before Things was first switched (the cause is not shown). In R5's page, at the second biggest saucer, 10 s at 58.2 with the worst second 56 after a first second of 17 at the load,
and 49 at the level's end.

## Undo

Nothing to undo: closing the private tabs forgets the round. Tailscale back on after R6.

## Automatic (done)

- Build: `npx vite build` of the commit "TOR-T23 chat 4: round 2's check", served over http on 4181 for the checks.
- The view's, the input's, the walls' and the cat's 143 tests pass and `tsc` is clean. The new tests fail on broken copies: things tipping away
  from the beam, people who do not turn, a reaction that never ends, a house shaking into the hit, a shake on a hit at a slant or on a nudge, a saucer
  that does not swell, a pop that goes on into the next level, a bump that gives the wall's other side.
- Looked at in headless Chrome at phone size: a growth from size 1 to 2 beside today's; pumpkins, people, a fence and the house near the beam; the bump
  into the house at size 1 and the barn at size 4; the barn's win at size 5; a house in the air as the clock runs out, which falls to the ground. Found and fixed: the
  saucer's own answer to a bump could not be seen at size 1 (it is now thrown back a little), no dust showed on the wall, pumpkins showed no tip.
- The reactions move at most 58 things at once (level 6, the biggest saucer, `strong`) and take 0.015 ms a frame on the PC to work out.
- The test bot wins level 6 with today's versions, the new ones and `strong`, nothing logged; 164 draw calls at the end in each. The three buttons go through their
  versions and round again.
- The play check (`play_check.mjs`, `tools/play_check.json`) on that build: 59 of 59, on links without the buttons. It ran before the round check's two small fixes.
- Round check 1 (`round-checker`, on 9be43cf): 6 found, 6 fixed, then check 2: 1 found, fixed (when to reload in R3): about 8 lifts to the first growth, not 15; the fence, which the grown saucer lifts; "slowly", which the
  saucer cannot; the reload that resets the buttons; the hull's jump when a second wall is met at once; a person 8 degrees off after a lift that failed. Holds: a plain link
  draws as the build before (8 pixels apart at the house, two runs of one build 119), nothing stays tilted or floating among about 400 things, the saucer tips 39 degrees at
  most in the to and fro runs tried along walls, what is in the air at the end falls and lands.
- Chat 5: `npx vite build` of 5c515d7 (no code changed since the round's check), served by `vite preview --mode https` on 4444. Over the Wi-Fi address
  with the local authority's certificate: 200 and the certificate accepted; the page's game file holds the `thud` version, which TOR-T25's server on 4443
  (the fail case, same check) does not.
- Cannot tell here: the feel, the frame rate on the phone, whether a growth reads without sound.
