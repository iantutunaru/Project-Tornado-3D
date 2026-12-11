# TOR-T26 round 2: the new music and the softer sounds in the game, on the iPhone 13 (~9 min, Safari, one row in Chrome)

## Why

The two pieces of music you picked are in the game now, with every sound softer and well under the music. Two small things are new: a
line under the game's name that says a tap brings the sound, and a short tick in your hand on each of the game's buttons. The short
gap where the music starts over should be gone.

## Where to start

- **This build still has the old farm maps.** The new map has its own round (TOR-T21), so here only what you hear and feel counts.
- Every address in this round has port 4443 in it. One with 4444 is the map's round: not this one.
- **The sound on:** the ringer switch on the phone's side to ring (no orange showing), the volume at about half, no headphones.
- Settings, **Sounds & Haptics**, **System Haptics** is on, as in round 1: without it no button can tick.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**, switch
  it off if it shows Connected. Back on after R7.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), so that R1 is a first
  visit. Then **+**: R1 to R6 run in this one private tab.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat which row.
- At the bottom left, small white text reads `t26-2... · iOS-Safari-... · ...`, and `sent N` once the PC has the log. `NOT SENT`:
  tell the chat at once.
- Leaving Safari pauses the game: tap `Paused` quickly to go on.
- Where a row says to tap quickly: a short touch, finger down and up at once. Only such a tap lets the sound in on this phone.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t26-2a . Level 1 opens with the game's name and, under it, a small line: `Tap for sound`. (If it opens on home with a **Play** button instead, this tab has been in the game before: close it, open a new private one and paste again.) Wait 3 seconds, then tap the farm once, quickly. The music should start and the line go away; the name stays until you slide. | `right`, or what is not: the music did not start at the tap, the line did not go, or you want other words or another look for it. |
| R2 | Straight on: fly level 1 and win it (lost: **Retry**). On the `Order filled!` card tap **Next level** with the phone in your hand. Level 2 starts: tap the round pause button at the top right, then tap `Paused` quickly to go on (that one is no button and gives no tick). Then press the pause button once more, and `Paused` again. | Did your finger feel a short tick on **Next level** and on the pause button? `both`, `neither`, or which one. |
| R3 | Go to https://192.168.10.18:4443/?round=t26-2b&fresh&noclock&level=6 . Tap the farm once, quickly: the music starts there. Then play for two and a half minutes without leaving the page; the clock does not run out. If you win, tap **Next level** and play on. The music starts over at about 1:06 and again at about 2:12. | The music over that time: `fine`, or what bothers you. And a gap or a jump where it starts over: `none`, or what you heard. |
| R4 | The same play as R3, no new address. Think of the sounds over the music: things lifted, the farmers, the low horn when something is too big, the bells when the saucer grows, the win. | Against the music: `right`, `still too loud`, `too quiet now`, or which one sound stands out. |
| R5 | Paste R1's address again: now it opens on home, with **Play**. Tap once, quickly, on the farm, away from the buttons: home's music starts. Listen for a minute, with one quick tap on the farm about every 15 seconds, so the phone does not lock. At about 48 seconds it starts over. | Home's music: `fine`, or what bothers you, the place where it starts over included. |
| R6 | Tap **Play** and fly a moment. (1) The pause button; wait 3 seconds; tap `Paused` quickly. (2) Swipe up to the Home Screen; wait 5 seconds; open Safari again; tap `Paused` quickly. If the level ends in between, tap **Retry** or **Next level** and go on. | Both times silent while away and while `Paused` shows, and the sound back at the tap? `yes`, or which one not. And a tick on **Play**: `yes` or `no`. |
| R7 | In **Chrome**, a new Incognito tab, type or paste https://192.168.10.18:4443/?round=t26-2c&level=4 . Tap the farm once, quickly, then press the pause button. | A tick on the pause button in Chrome too? `yes` or `no`. |
| R8 | Anything | Anything odd: a click or a crackle, a button that did not answer or answered twice, a stutter, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 right · R2 both · R3 fine, no gap · R4 right · R5 fine · R6 yes, tick yes · R7 yes · R8 nothing`.

## Results (2026-12-11, 13:32 to 13:36; files `docs/sessions/events/*t26-2*`)

| Row | The user | What the phone's files say |
|---|---|---|
| R1 | "right" | Agrees: the sound ran 0.1 s after the first quick tap. The words `Tap for sound` stand (TOR-T26-Q27). |
| R2 | "yes, felt on both" | Agrees: a `tick` for **Next level**, twice, and for each of three presses of the pause button. Levels 1 and 2 won with the sound on. |
| R3 | "fine" | Level 6 for 84 s, not 150: the music started over once, at about 68 s, not twice. |
| R4 | "right" | 196 lifts, 27 farmers, 12 horns, 4 bumps, 4 size steps and a win on that page. |
| R5 | "fine" | Home's music ran 19 s, so the place where it starts over, at 48 s, was **not heard**. |
| R6 | "yes" | The pause and the Home Screen in one go, not one after the other: the sound suspended at the pause button, running again 0.1 s after the tap on `Paused`. A `tick` for **Play**. |
| R7 | "yes" | **Not backed.** No `tick`, and no finger down on the page in its last 13 s: the game paused since the page was left. |
| R8 | "all good" | No error in any file. The long frame where the sound starts: 49 to 149 ms in five pages (67 to 136 ms in round 1). |

Asked to repeat the two spots (90 s), the user chose to close: "Close as is". So two things are **not tested on the phone**: home's music where it
starts over (on the PC at most 0.06 ms of silence there, with the iPhone's 12 ms added; the play music's same cure was heard and
brought no remark), and the tick in Chrome. Both go into TOR-T25's phone round.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets its progress. Tailscale back on after R7.

## Automatic (done)

- Build: `dist` from commit 3f8af8d's sources (chat 8 builds it again and serves it on 4443, https).
  The Wi-Fi address is still 192.168.10.18 (`ipconfig`).
- `sound_check.mjs`: 15 of 15. Fail case: a copy with the hint, the pause's mute and the volumes broken fails exactly those three rows.
  `play_check.mjs`: 48 of 48. The sound's tests: 10 of 10.
- The seams, rendered with 12 ms of silence added to copy the iPhone: at most 0.06 ms of silence; without the loop's end set, 12 ms (the fail case).
- The shipped files against the second listening page's: 23 effects and both loops the same in length, loudness and start (the
  comparison first passes a sound against itself and fails it late, quieter and cut short).
- The buttons in WebKit on the PC, told that it has a switch and touch, 14 of 14: each button's tap goes through, once; the keyboard
  and a screen reader still see the button. Fail case: a switch laid beside the button eats its tap. The tick itself only the phone can show.
- Size: the game page's files are 12.83 MB uncompressed, 1.59 MB of it sound, against the 15 MB bar.
- **The round check** (`round-checker`, two runs; every row walked in headless Chrome at 390 x 664 with touch): the build holds in all rows; seven
  findings, in the checklist's words, the build served and the message, all fixed; the second run, on the reworded rows, found
  two more small ones, fixed: "quickly" at R2's and "Where to start"'s `Paused`, and this line. Open: none.
- Cannot tell before the phone: the tick, the seam by ear, the mix by ear.
