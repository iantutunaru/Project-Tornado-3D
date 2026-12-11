# TOR-T03 round 2: the race on its own screen, the fail card's line, the blink (~4 min, iPhone 13, Safari, then Chrome)

## Why

After round 1 you asked for the win and the race on separate screens, the race's leader named on the `Time's up` card, and a cat that
blinks. All three are built. You have seen the two screens as mock-ups, never on the phone. This round asks whether they feel right in the
hand, and measures whether a hitch of round 1 (0.2 seconds, when the first win card opened together with the race) is gone.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). The address is https://192.168.10.18:4443 .
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off.
- **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows Connected. Back on after R6.
- Close every private tab in Safari and every incognito tab in Chrome first.
- Copy each address from its own box in the chat's message (its copy button, or select and copy) and paste it into the address bar.
- A warning ("This Connection Is Not Private"): stop and tell the chat.
- At the bottom left, small white text reads `tor-t03-r2-... · <your browser> · ...`, and `sent N` once the PC has the log. `NOT SENT`:
  tell the chat at once.

## Rows

R1 to R5 are one run in one tab, about 2 minutes: don't reload between them. Read all five before you start.

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=tor-t03-r2-a&level=1&fresh . Win level 1 (15 seconds; lost: **Retry**). The `Order filled!` card now stands alone, with the cat and one button, **Continue**. | The card: `fine`, or what bothers you? |
| R2 | Tap **Continue** once. The race has its own screen, `The Saucer Race starts now`, with all five saucers at 0. Its button, **Next level**, lies where **Continue** was. Tap it: level 2 starts. | The race's screen: `fine`, or what bothers you? |
| R3 | Level 2: slide once, then take your finger off and let the clock run out, 30 seconds. Under the bar on the `Time's up` card stand two lines: `All 4 rivals now lead the race` and `You drop to 5th`. Look at the cat for R5, then tap **Retry** once: the level starts again at once. | The two lines: `clear`, or what is not? Did one tap start the level? |
| R4 | Win level 2 now (30 seconds; lost: **Retry**). On the card tap **Continue** twice quickly on the same spot, without moving your thumb: the second tap lands on **Next level**. The race's screen flashes by and level 3 starts. | `yes`, or what happened instead? |
| R5 | The blink, seen during R1 to R4: in the small window about 1 second after each level starts, on the `Time's up` card about 1 second after it opens and then every 3 seconds, and under the saucer's glass about every 3 seconds while the cat is calm. It does not blink while it cheers or in the last 5 seconds. Under the glass it is tiny: not seeing it there is an answer too. | Window, card, glass: `yes` or `no` for each, and `fine` or `too much`? |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R6 | Tabs button, the incognito side, **+**. Go to https://192.168.10.18:4443/?round=tor-t03-r2-b&test&bot=mid&level=10&again&fresh . It plays itself for **1 min 30 s**: don't drag, and tap the game about every 20 seconds just above the white text, lifting straight off, so the phone does not lock. It taps the cards by itself: the win card, the race's screen, the level again. | Any stutter you could see as a card opened? And the white text names Chrome and says `sent`? |
| R7 | Anything, any row | Anything odd. |

Reply in one line, e.g. `R1 fine · R2 fine · R3 clear, yes · R4 yes · R5 yes yes no, fine · R6 no stutter, sent · R7 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets it. Tailscale back on after R6.

## Automatic (done)

- Build: `npx vite build` of 1f07fdf. `npm test` 326 of 326, `tsc` clean.
- The read of the diff (`checker`): 10 found, 10 true; 8 fixed in 1f07fdf, 2 passed on (the line while you lead: the backlog; the cat on home: TOR-T25).
- `play_check.mjs` with `tools/play_check.json` on 4181: 57 of 57; `sound_check.mjs` with `tools/sound_check.json`: 15 of 15 (before its fix 1 of 16 failed).
- The new scenarios fail on two builds with four lines broken; the new tests fail on 25 broken copies.
- Looked at in headless Chrome: the fail card at 390 x 699, 664, 616 and 560; a race that ends on a fail and on a win, by the player and by a rival; the
  blink under the glass at sizes 1, 3 and 5.
- The round check (`round-checker`, on 1f07fdf): 4 found, 4 settled, all in this list's wording (R2's and R4's button, the copying, this part's results). Holds: R1 to R5
  as one run with real touches at 390 x 664 and 699; R3's lines are certain (the rivals' chance on level 2 is 1) and one slide loses for sure; the double tap at gaps of
  80 to 300 ms; the blink at 0.8 to 1.2 s in the window, every 3.1 s on the card, none in the cheer or the last 5 s; three wins and three race screens inside R6's time,
  the race ending only at 151 s.
- Cannot tell here: the hitch on the phone (R6's file), the thumb's double tap (R4), whether the blink is seen in the hand (R5).

## Results (2026-12-11, the user on the iPhone 13; files `*tor-t03-r2-[ab]*` in `events/` and `frames/`)

The user's words: "yellow color of the buttons should be the same as text"; "R1 - good (but should be centered horizontally and vertically)"; "R2 - good (should be
centered horizontally and vertically on the screen)"; "R3 - all good, but would be better that for events the race text would replace the text under the title, as
otherwise it's too much text. (also the panel and button should be centered like others)"; "R4 - yes, fine"; "R5 - perfect"; "R6 - done"; "R7 - all good".

| Row | What the files add | Verdict |
|---|---|---|
| R1 | Safari, level 1 won | passed, with a change asked: the card centred on the screen |
| R2 | the race opened | passed, with a change asked: its panel centred |
| R3 | level 2 was won, not lost; the lost level was 3, so the card said "All 4 rivals now lead the race", "You drop to 5th" (corrected in chat 8 from this file's wins, 1 to 1,1,1,1 then 1 to 2,2,2,2; first written as "still lead", "You are 5th") | passed on that line, with two changes asked: the race's line in place of the text under the title, and the card centred |
| R4 | after the win of level 3 the next level started 1.7 s after it | passed |
| R5 | | passed: the blink in all three places |
| R6 | Chrome, 5 wins, 4 turns of the race. After the load's first second 57 to 60 fps every second. The first win card opened with a frame of 62 ms (199 in round 1); no race screen with one over 60 ms | passed: **round 1's hitch is gone**; the frame bar is met in play |
| R7 | Safari holds frames of 153 and 192 ms, of which the game's own work took 1 and 15 ms. The first lies 3.1 s after level 1's win, 2.2 s before level 2: about where the race's screen opened [I]. The page slept from 67 to 213 s, so the second cannot be placed. The user saw no stutter | nothing odd |

`events/2026-12-11T15-32-29_tor-t03-r1-d...` is an old page of round 1 that Safari opened again; it belongs to no row.
