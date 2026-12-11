# TOR-T03 round 3: the cards in the middle, the buttons' yellow (~2 min, iPhone 13, Safari)

## Why

After round 2 you asked for four changes: the buttons in the same yellow as the headings, the cards and the race's panel in the middle of the
screen, and the race's news in place of the text under `Time's up`. All are built. Home's race panel and the `Race over` screen
were moved to the middle too, so no race screen stands apart. This round is a look at them in the hand.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). The address is https://192.168.10.18:4443 .
- The phone upright, on the same Wi-Fi as the PC. Low Power Mode off.
- **Tailscale off for the round:** Settings, **VPN**, switch it off if it shows Connected. Back on after the last row.
- Close every private tab in Safari first.
- Copy the address from its own box in the chat's message (its copy button, or select and copy) and paste it into the address bar.
- A warning ("This Connection Is Not Private"): stop and tell the chat.
- At the bottom left, small white text reads `tor-t03-r3-... · Safari · ...`, and `sent N` once the PC has the log. `NOT SENT`: tell the chat at once.

## Rows

One run in one tab, about 2 minutes: don't reload between the rows. Read all five before you start.

| Row | Where | What to bring back |
|---|---|---|
| R1 | Tabs button, **Private**, **+**. Go to https://192.168.10.18:4443/?round=tor-t03-r3-a&level=1&fresh . Win level 1 (15 seconds; lost: **Retry**). The `Order filled!` card: its heading, the cat and **Continue** stand as one block in the middle of the screen. | `fine`, or what bothers you? |
| R2 | The same card: the button's yellow beside the heading's yellow. | `same`, or which way is it off? |
| R3 | Tap **Continue** once. The race's panel, `The Saucer Race starts now`, stands in the middle, its button **Next level** where **Continue** was. Tap it: level 2 starts. | `fine`, or what bothers you? |
| R4 | Level 2: slide once, then take your finger off and let the clock run out, 30 seconds. Under `Time's up` stands the race's news, `All 4 rivals now lead the race` and `You drop to 5th`, with no other sentence; under it the bar, the cat and **Retry**, as one block in the middle. Won it by accident? Tap **Continue**, then **Next level**, and lose level 3 the same way (20 seconds): the same two lines. | `fine`, or what bothers you? |
| R5 | Anything, any row | Anything odd. |

Reply in one line, e.g. `R1 fine · R2 same · R3 fine · R4 fine · R5 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tab forgets it. Tailscale back on after the last row.

## Automatic (done)

- `npm test` 326 of 326, `tsc` clean.
- On the final build: `play_check.mjs` with `tools/play_check.json`: 59 of 59; `sound_check.mjs` with `tools/sound_check.json`: 15 of 15.
- The readings of round 3 (a block's distance from the middle, the main button's spot, the order's line) fail on two builds with five lines broken: 6 and 3 of 13
  (chat 7). Two more from chat 8: the button's spot on the fail cards fails on a build whose card is stretched from edge to edge, which the distance alone lets
  through; the button in reach on a screen lower than the race's box fails on the build before its fix (360 px down, 321 wanted).
- Looked at in headless Chrome: the win card, the race's screen, the results and the fail card at 390 x 699, 664, 616 and 560: each within half a
  pixel of the middle, the cat 233 to 236 px tall; the race's button on the card's spot at each; a quick double tap goes through both. Home, home's race panel, the
  pause and the race's opening at 390 x 664. The opening also at 390 x 560 and 375 x 548: on the card's spot.
- **The read of the diff** (`checker`): 4 found, 4 true, 4 fixed. The one that counted: on a screen lower than about 480 px (a phone turned on its side) the race's
  button left the screen; it stays in view now, measured at 390 x 490 to 460, 664 x 340 and 700 x 300. Nothing changes upright on the phone.
- The round check (`round-checker`, on f684c67): 3 found, 3 settled, all in the wording (R4's way on after a level won by accident, the server's line in the message, this
  part's result). Holds: R1 to R4 as one run with touches at 390 x 664 and 699, each block 0,0 px off the middle; the button's face (254,217,67) beside the heading's
  (255,210,58); R4's lines; home's panel and both `Race over` screens; the checks' fail cases run again.
  Its second run, on the reworded R4: 1 found, settled (the way on names level 3 and its lines; round 2's row R3 corrected).
- Cannot tell here: the yellow on the phone's own screen and the middle as Safari's bars leave it (R1 to R4); round 2's possible hitch as the race's screen opens (this
  round's file).

## Results (2026-12-11, the user on the iPhone 13; files `*tor-t03-r3-a*` in `events/` and `frames/`)

The user's words: "R1 - fine"; "R2 - same"; "R3 - fine"; "R4 - fine"; "R5 - all good".

| Row | What the files add | Verdict |
|---|---|---|
| R1 | Safari, page 390 x 699, level 1 won | passed |
| R2 | | passed |
| R3 | the race opened with one frame of 43 ms: **round 2's possible hitch of about 150 ms did not come back** | passed |
| R4 | level 2 was won, level 3 lost (wins 1 to 1,1,1,1, then 1 to 2,2,2,2): the same two lines as the row's | passed |
| R5 | In play 57 to 61 fps in most seconds, the lowest 50 and 54 where a level is built at the tap on **Next level** (one frame of 146 and one of 111 ms, on a still screen); the 32 fps and the 223 ms frame are the page's load | nothing odd |

`events/2026-12-11T16-33-27_tor-t03-r2-a...` is round 2's page that Safari opened again; it belongs to no row.
