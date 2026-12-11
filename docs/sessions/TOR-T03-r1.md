# TOR-T03 round 1: the cat and its saucer on the iPhone 13 (~12 min, Safari, the last run in Chrome)

**This round comes after TOR-T22's phone round** (levels 11 to 20, the addresses with port 4444). Finish that one first: there is one
phone, and a page left open from it slows this one.

## Why

The plain grey disc is gone. The game now has the teal saucer you picked, with your cat under its glass, a small window in which the cat
calls you, and the cat big on the cards. You have seen the cat move on a page on the PC, never in the game. This round asks whether it
reads at phone size, shows you three small choices made while building, and measures that the phone keeps its frame rate.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). The address is https://192.168.10.18:4443 .
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings, Battery).
- **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows Connected. Back on after R8.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**) and every incognito tab in
  Chrome.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop there and tell the
  chat which row.
- At the bottom left, small white text reads `tor-t03-r1-... · <your browser> · ...`, and `sent N` once the PC has the log. `NOT SENT`:
  tell the chat at once.
- `Paused` when you come back from copying an address is the previous row's page: don't tap it, paste the new one.
- The "window" below is the small picture of the cat under the clock, top left.

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=tor-t03-r1-a&test&bot=mid&level=10&again&fresh . It plays itself for **2 min 20 s** (time it on a watch or another device): don't drag. So the phone does not lock, tap the game about every 20 seconds just above the white text, lifting straight off without sliding. After each win the level starts again by itself. If a `Race over` card shows, the run is long enough: stop there. While it flies, do R2. | The models in colour, and the white text says `sent`? `yes`, or which part did not. |
| R2 | During R1, look only at the saucer. It grows four times in each run; at each growth the cat under the glass throws its arms up for about 2 seconds. The smallest saucer is gone within a second here; R5 shows it for longer. | Can you tell there is a cat in it, and that it cheers? `yes`, `only when big`, or `no`. |
| R3 | In the same tab, https://192.168.10.18:4443/?round=tor-t03-r1-b&test&bot=low&level=5&fresh . It plays itself once, 35 seconds, and loses: don't touch it. Watch the window: it opens at the start, at each growth (about 6 and 22 seconds in), and for the last 5 seconds with a red glow. Known: when the cat cheers in it, the window's sides cut its arms, and the paws show only at moments. | The window, its place and its 2 seconds: `fine`, or what bothers you (the cut arms too, if they do). |
| R4 | Reload R3's page and watch its last 5 seconds only. About 1 second before the end the saucer grows once more. The cat keeps its alarm there and does not cheer, because the clock matters more at that moment. Let the `Time's up` card come. | `keep` the alarm (recommended), or `cheer` at that growth too? |
| R5 | https://192.168.10.18:4443/?round=tor-t03-r1-c&test&level=5&noclock&fresh . Now you fly; the clock does not run out. Slide up and to the right, into the white house: the saucer bumps it, then slides along its wall. Back off to the lower left of the house and slide into it again, a few times, with your eyes on the saucer. At each bump the cat under the glass tilts for a blink, about 0.2 seconds. (The house flashing yellow is not new.) | The cat's tilt: `fine`, `too much`, or `did not see it`? |
| R6 | https://192.168.10.18:4443/?round=tor-t03-r1-d&level=2&fresh . The real clock, 30 seconds. Win it (the order at the top says what to take; lost: **Retry**). On the `Order filled!` card look at the cat's raised arms, which you asked to be thinner and each on its own side. | The arms: `right`, or what is wrong? |
| R7 | On that card tap **Next level**. Level 3 starts: slide once, then take your finger off and let the clock run out, about 20 seconds. The `Time's up` card now has the race on it, and the cat sits small above **Retry**. On a phone with a shorter screen it gets smaller still, and on the shortest it is left out. | `fine`, or `leave it out` of every card that shows the race? |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R8 | Tabs button, the incognito side, **+**. Go to https://192.168.10.18:4443/?round=tor-t03-r1-e&test&bot=mid&level=10&again&fresh . It plays itself for **2 min 20 s**, as R1: a tap about every 20 seconds, no dragging. | The models in colour, and the white text names Chrome and says `sent`? `yes`, or which part did not. |

### The picture, and anything else

| Row | Where | What to bring back |
|---|---|---|
| R9 | The picture the chat sends with this list (`art/sheets/TOR-T03-arrow.jpg`). When the thing you need lies up and to the left while the window is open, the arrow's bubble and the window want the same corner. A: the bubble stops beside the window, as built. B: it lies over the cat. It happens rarely: in 60 runs of the test bots, for a fraction of a second in two. | `A` (recommended) or `B`? |
| R10 | Anything, any row | Anything odd: a stutter you could point to, the cat missing or flickering, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 yes · R2 yes · R3 fine · R4 keep · R5 fine · R6 right · R7 fine · R8 yes · R9 A · R10 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets it. Tailscale back on after R8.

## Automatic (done)

- Build: `npx vite build` of 51d843f. `tsc` clean; the 20 tests of `src/ui` and `saucer.test.ts` pass, 12 of them this ticket's.
- The read of the diff (`checker`): 10 found, 10 true, 10 fixed in 4d2f19a. The one you could have seen: on a short screen the fail card with the race
  showed the cat's window as a 15 px square. Now no window under 60 px of room: at 390 x 616, 590 and 553 none; before the fix 15 px at all three.
- `play_check.mjs` with `tools/play_check.json` on 4181, on 4d2f19a and again on 3e5f293: all 48 passed. `ready_check.mjs` on the four kinds of link (without `round=`): all ready;
  on a port with no server it fails.
- R7's card on your phone's two screens: the window is 98 px tall at 390 x 699 (Safari) and 74 at 390 x 675 (Chrome).
- R3 and R4 walked in headless Chrome at 390 x 664, nothing logged: growths at 28.4, 12.6 and 1.0 s left, the alarm held through the last one, the sulk on
  the card. The bot is seeded by the level, so it plays the same run each time.
- The frames of a bump with the window open (3 times the phone's pixels): the cat leans away with its face kept.
- In R1 and R8 the window is open 9.3 s of each 24 s run (`runs.ts`, the sim run without a page), so the frame rate is measured with it open and shut.
- R9's numbers: `runs.ts`, levels 1 to 20 by three skills, the bubble kept off the window for 0.13 s and 0.18 s in two runs.
- Round check 1 (`round-checker`, on 4d2f19a): 7 found, 7 settled. Fixed in the game (3e5f293): the window on a card with the race wore a frame too coarse for its
  size; the cheering cat's body ended in a hem hanging in the air. Fixed in this list: R1's `Race over`, R2's smallest size, R3's paws, R5's house that does
  not stop the saucer, and how short the tilt is. Holds: five wins in R1's time, no clipping in the dome in 19 pairs of pose and size, level 2 won by a
  scripted finger with 17 s left, the last growth at 1.0 s.
- Round check 2 (on 3e5f293, the fixes only): 4 found, 4 settled. Fixed in the game (51d843f): at each hop two corners of the cheering cat's body rose 1.4 px
  over the window's edge; its probe finds them in 43% of the frames before, in none with this number, in all with the first one. Fixed here: R5's way back
  to the house, the growths' times, the play-through's build. Holds: one clean frame on the window at every size, five wins in R1's time.
- Cannot tell here: the frame rate (the phone's own, from R1 and R8), whether the cat reads at 8 to 16 px in the hand (R2), the feel of R5.

## Results (2026-12-11, the user on the iPhone 13; files `*tor-t03-r1-[a-e]*` in `events/` and `frames/`)

The user's line: "R1 - yes, sent; R2 - yes; R3 - fine; R4 - keep; R5 - fine; R6 - right; R7 - fine, but would be better with my suggestion above;
R8 - yes, sent; R9 - A; R10 - all good". Above it: "I would split the winning screen and race screen to show the separately as it looks too
crowded together. Also we should add blinking animation to the hero".

| Row | What the files add | Verdict |
|---|---|---|
| R1 | Safari, level 10, 7 wins. From the second try on: 59.5 to 60.0 fps on average, the worst second 53. The first try holds the load's second (3). | passed, **meets the bar** (58, no second under 50; the load's second is read as load, as in TOR-T04-r2) |
| R2 | | passed: the cat reads in the dome and its cheer too |
| R3 | one run, level 5, lost at size step 4; 59 to 60 fps after the load's second | passed |
| R4 | the same run: the file holds one page load, so the row was answered without the reload it asks for | settled: the alarm is kept (TOR-T03-Q10) |
| R5 | 5 bumps sounded | passed |
| R6 | level 2 won with 20 s left | passed: the arms are right |
| R7 | level 3 lost with the race's turn on the card | passed as built, but the user wants the race on a screen of its own |
| R8 | Chrome, level 10, 6 wins. In play after the load's second (44): 59.5 to 60.0 on average, the worst second 57. | passed, **meets the bar in play**. Two seconds of 49 outside play: one frame of 199 ms as the first win card opened with the race, and one of 180 ms on the `Race over` card just before the page was left |
| R9 | | settled: A, the bubble beside the window (TOR-T03-Q10) |
| R10 | no page load failed to send its file | nothing odd |

New from the user, put to them as fix now or backlog: the win and the race on separate screens; the cat's blink. The blink was built for the calm
face only (0.13 s every 3.1 s), and the calm face shows for 2 s in the window, so at most one blink a level could be seen; the dome's pictures never blink.
