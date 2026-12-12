# TOR-T33 round 1: the logo, the icon and the new pictures on the phone (~10 min, Safari)

## Why

The placeholders are gone. The game now has a logo (the words with the cat's saucer landed on them, ears on the C and
a tail behind the t, both moving), an icon (the cat in its saucer with the beam on the phone's home screen, the cat's face in a
browser tab), painted race screens (the crews in their saucers, glowing beam tubes, a finish banner, medals and a
clock), a gold star, a new Restart arrow, a new music note in Settings, painted frames in the album, and every
ad button in purple. This round looks at each of them once on the iPhone, as they ship.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). Every phone address in this round has port 4443.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**,
  switch it off if it shows Connected. Back on after R9.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then **+**: the
  whole round runs in this one private tab, a new game from level 1.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat.
- At the bottom left, small white text reads `t33-1a · iOS-Safari-... · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?ab=B&round=t33-1a . Level 1 opens with the game's logo over it. Before you touch the screen, watch the logo for about 10 seconds: the cat's two ears on top of the C twitch now and then, the tail behind the t sways, and nothing of the cat, the saucer or the letters is cut off. If nothing moves, look whether Settings, **Accessibility**, **Motion**, **Reduce Motion** is on: the logo stands still then, by design. | `moves, whole`, or what is not (still, cut, overlapping). |
| R2 | Tap the farm once, quickly, for the sound, then win the level. On the `Order filled!` card: one to three gold stars pop in one after another, the purple ad button reads **2x credits (ad)**, then a quiet **Play again** and the yellow **Continue**. | The card: `clear`, or what is not (the words, the purple pulling your eye from Continue, the stars). |
| R3 | Tap **Continue**: the race's screen. A finish banner above five glowing tubes, a small saucer with its crew in each, yours cyan and first, medals and a clock. Don't tap **Next level** for a few seconds. | `reads well`, or what is not (cut, stretched, overlapping, hard to tell who is who). |
| R4 | Tap **Next level**: level 2. Slide once, so the clock runs, then tap the round pause button at the top right. Look at **Restart**'s arrow beside **Home**. Don't tap either: tap the panel away from them (it reads **Tap to continue**) to go on. | `arrow fine`, or what is wrong with it. |
| R5 | Let go of the screen and wait: the clock runs out (about 25 s) and the lost level's card opens. Its purple ad button reads **+15 s, keep going (ad)**, above the yellow **Retry**. Its line "All 4 rivals now lead the race. You drop to 5th" is expected: every rival wins level 2. Tap **Retry** (not the ad). Level 2 starts again: before you slide, tap the pause button and **Home**. | The card: `clear`, or what is not. |
| R6 | On home: the logo at the top moves as in R1. Tap the gear at the top: in Settings, the music's note beside its slider; slide the music to 0, the note shows as off; slide it back up. Close Settings. Tap **Album**: the cards' painted frames. | `all fine`, or which of the three is not and how. |
| R7 | Copy and go to https://192.168.10.18:4443/?test&ab=B&raceshift=24&round=t33-1b in the same tab. Home opens on the race's results: **Race over**, you 5th on the big grey medal (the race's steel one past third), no prize line (5th pays nothing), and the order with you last. Tap **Continue**. | `medal fine`, or what is wrong (missing, cut, blurred). |
| R8 | In Safari's share menu (the square with the arrow), **Add to Home Screen**, then **Add**. On the home screen: the cat in its saucer with the beam, under the name. Then remove it: long-press the icon, **Delete Bookmark**, **Delete**. If the share menu has no **Add to Home Screen** in the private tab, open https://192.168.10.18:4443/ in a normal tab for this row. | `icon fine`, or what is wrong (a blank square, a screenshot, cut). |
| R9 | On the PC, open http://localhost:4180/ in Chrome: the tab shows the cat's face as its icon. | `tab fine`, or what shows. |
| R10 | Anything | Anything odd: a picture missing or blurred, a button that did not answer, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 moves, whole · R2 clear · R3 reads well · R4 arrow fine · R5 clear · R6 all fine · R7 medal fine · R8 icon fine · R9 tab fine · R10 nothing`.

## Automatic (done)

- The headless play check (`tools/play_check.json` on the preview server, 4180): all 171 passed on 2ccde6a's build
  (15:48 to 15:57); all 172 with the climb's step and the `gold` row, on the tree before the tail's change (15:58 to
  16:07); **all 172 on a7b803f's build, the round's (16:10 to 16:19)**. The three `art` readings for this
  ticket's pictures were shown to fail on the build before the ticket (chat 4: `art` is "").
- The read of the diff found the climb's saucer over its column's count at five wins (saucer 326 to 360 px, the count
  340 to 355, at 390x844 on the race panel with a racer at 5 and two at 4): a win's step is now 20 px, not 27, and the
  saucer stops 6 px under the count (361 px). Failed case: the same shot on 2ccde6a's build, "5/5" hidden.
- The `art` reading checked the star's socket only and the logo's saucer only: it now reads the logo's plate and saucer
  both, and a won star's gold (`gold`, a new play check row on the win card). Passed: `logo star gold` on home with two
  levels starred; failed: `star` alone with the gold and the plate taken out by a style on the same page.
- The logo's tail: at the right end of its sway (9 degrees) its curled tip lay on the v's outline (the round-checker's
  shot; held angles at 3x: over the v from 0 degrees up, clear from -9 down). It now sways from -21 to -9 degrees, 12 in
  place of 16. Passed: the build's own frames at both ends (0 s and 2.59 s of the sway), the tip off the v; failed: the
  same crop at 9 degrees.
- `npm test` 399 of 399, `npx tsc --noEmit` exit 0.
- The round-checker (first run, walking R1 to R7 from cleared storage at 390x844@3): 9 found, 9 fixed: the build was not
  yet committed (now a7b803f); this section's play check line covered an older build; the tail's tip on the v (above);
  R1 names Reduce Motion; R4's pause has no play button (it reads Tap to continue); R5's ad button stands above Retry and
  its race line is expected; R7's results are fixed by the round's play (5th, the grey medal, no prize); R8's fallback
  address; R2's one to three stars. Every row else held as written (the climb, the arrow, the note and its off state, the
  album's frames, the icons answering on both servers).
- The round-checker (second run, on the fixes): 1 found, 1 fixed (this section's play check line did not name its
  build). It stepped the real sway on the title and home to 0, 650, 1300, 1950 and 2599 ms: -21 to -9 degrees, the tip
  off the v at both ends, not cut by the plate, above the letters for the whole swing; at both ends the stem's outline
  meets the v's outline without lying on it. R2, R4, R5, R7 held as now written.
- Cannot tell: Safari on the iPhone 13 (the logo's motion and stroke, the icon on the home screen), whether a private
  tab's share menu offers Add to Home Screen, how the home screen shortens the name "Catvaders from Mars!"; the ears'
  twitch was read in the CSS and the paused animation, not caught in a shot.
- The icons: `dist/` holds `apple-touch-icon.png` (180 px, the cat in its saucer with the beam), `favicon-32.png` and
  `favicon-16.png` (the cat's face), and `index.html` links all three; each answers 200 on 192.168.10.18:4443.

## Results (2026-12-12, the iPhone 13 in Safari 27.2, one private tab)

The user's line: "R1 - moves, whole · R2 - clear · R3 - reads well · R4 - arrow fine · R5 - clear · R6 - the music and
sound logo could be scaled better to read at the same size with some clearance to the frame · R7 - medal fine · R8 -
icon fine · R9 - tab fine · R10 - all good". Events files: `docs/sessions/events/2026-12-12T14-30-48_t33-1a_iOS-Safari-27.2.json`
(152 events) and `docs/sessions/events/2026-12-12T14-34-18_t33-1b_iOS-Safari-27.2.json` (28 events), read for the states
the rows needed.

- R1 pass: the logo moves and is whole on the title (first visit: `first_tap`, level 1).
- R2 pass: level 1 won with 2 stars, pay 62; the race opened (`race_start`, arm B).
- R3 pass: the race's screen after level 1's win.
- R4, R5 pass, on other levels than written: the user won level 2 (3 stars, the race's first turn, 1st), then lost
  level 3 on the clock (`level_fail`, every rival stepped, 5th); the pause and the fail card were seen there.
- R6: the logo and the album's frames pass; **the Settings icons fail**: the music's note fills its round button to the
  rim while the speaker beside it sits smaller with room around it (the round-checker's 3x crop of Settings shows it:
  the note at 34 px, `.round .ic-note` in `src/ui/meta.css`, against the speaker's own size).
- R7 pass: `race_end`, 5th, prize 0, by time; the grey medal.
- R8, R9 pass: the icon on the home screen and in the PC's tab. A third load at 14:35 named `t33-1a` (20 events, home, no
  error, `docs/sessions/events/2026-12-12T14-35-27_t33-1a_iOS-Safari-27.2.json`), likely R8's added icon opened once [I].
- R10: none from the user. The second file holds one `error`, "Script error." at `:0:0` with no stack, on home about 20 s
  after R7's load, when R8's share menu was open by the rows' order [I]; a script of the game's own origin reports its
  message and stack, so it came from outside the game's files [I]; the first such line in any events file here.
