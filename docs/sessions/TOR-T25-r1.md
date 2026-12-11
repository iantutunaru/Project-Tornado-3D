# TOR-T25 round 1: home, credits, upgrades, the ad, the shop, settings and the album on the iPhone 13 (~15 min, Safari, one row in Chrome)

## Why

Everything you picked on the two sheets is now in the game: the cat's den as home, pay that flies into your credits, upgrades, the
demo ad with its two rewards, the demo shop, the two volume sliders and the album of cards. You have seen it on the PC only. This
round is your look at all of it on the phone. Three rows carry things earlier rounds left open: home's music where it starts over,
the race's results, and the tick in Chrome.

## Where to start

- Every address in this round has port 4443 in it.
- **The sound on:** the ringer switch on the phone's side to ring (no orange showing), the volume at about half, no headphones.
  Settings, **Sounds & Haptics**, **System Haptics** on.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**, switch
  it off if it shows Connected. Back on after R11.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), so that R1 is a
  first visit. Then **+**: R1 to R10 run in this one private tab, one after the other.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat which row.
- At the bottom left, small white text reads `t25-1... · iOS-Safari-... · ...`, and `sent N` once the PC has the log. `NOT SENT`:
  tell the chat at once.
- Leaving Safari pauses the game: tap `Paused` quickly (a short touch, finger down and up at once) to go on.
- A level lost in R1 or R2: tap **Retry**, not the ad. The ad on a lost level is R4.
- If `Race over` shows before R10 (it can once levels were lost three times or more): look at it, tap its yellow button and go on.
  That is R10's answer. If R10's link then shows plain home, that is right, not a `no`.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t25-1a . Level 1 opens with the game's name. Tap the farm once, quickly, for the sound. Win the level: beam up the 5 farmers. On the way a small card pops up over the saucer the first time you take each kind of thing. On the `Order filled!` card coins fly from the pay up into the credits at the top. | The cards in play: `fine`, `in the way`, or `did not see them`. The pay and its coins: `right`, `too fast`, `too slow`. |
| R2 | Leave the ad button alone here: tap **Continue**, then **Next level**, and win level 2. On its card tap **Double your pay (ad)** and close the ad with its X after about 2 seconds: it pays nothing. Tap the button again and let the ad run to its end: it closes by itself and the pay doubles. | The ad, both ways: `clear`, or what is not (the ring that counts down, the X, the doubled pay). |
| R3 | Tap **Continue** on the card, then **Continue** on the race's screen: the **Upgrades** screen opens by itself. It does so once only. Buy one upgrade with a tap on its yellow price. | Was it clear what to do there, and did it feel like a purchase (the sound, the bar that lights up)? `yes`, or what not. |
| R4 | Tap **Next level**. Level 3 starts: slide once, so the clock runs, then let the clock run out. On the `Time's up` card tap **+15 s, keep going (ad)** and watch the ad to its end. The level stands still with 15 seconds until you slide. Play on until it is won or lost again. | Was it clear that you go on where you stopped, and when the clock starts again? `yes`, or what not. |
| R5 | On that card tap the small round button with a house at the top left: the cat's den opens, with its music. A green arrow on the button means an upgrade is in reach. Look at home without touching: the credits and the gear on top, the name, the cat, **Play**, the race's card, the three buttons at the bottom. | Is everything whole and easy to read, nothing under Safari's bars or the notch? `fine`, or what looks off. |
| R6 | On home tap the credits with the `+` at the top: the **Shop** opens. Tap `$1.99`, read the box, tap **Collect 600**. Then close the shop with the X at the top right. | Is it clear that nothing was paid, and did the 600 arrive? `yes`, or what not. |
| R7 | On home tap **Album**; the number on it counts your new cards. Read the names under the cards you hold. Then close it with the X. | The names: `read well` or `too small`. Anything else that looks off there? |
| R8 | Stay on home for a full minute, with one quick tap on the cat about every 15 seconds so the phone does not lock. The music starts over after about 48 seconds. | The place where it starts over: `not heard`, or what you heard. |
| R9 | On home tap the gear. Drag **Music** slowly to the left end, then tap the note beside it: the music is back. Drag **Sound** to about the middle and let go: one click, softer than before. Drag **Music** to about a quarter, tap **Close**, reload the page with Safari's own reload button, tap the cat once, quickly, and open the gear again. | Did you hear each slider while or after dragging it, was the left end silent, and do both stand where you left them after the reload? `yes`, or what not. |
| R10 | Paste into the same tab https://192.168.10.18:4443/?round=t25-1b&test&raceshift=50 , which moves the race's clock two days on. `Race over` shows over home, with your place and one yellow button, `Collect` with a number or `Continue`. Look, then tap it: it leads to home. | `Race over` and its button: `fine`, or what looks off (cut off, under Safari's bars)? If it shows neither here nor earlier: `no`. |
| R11 | In **Chrome**, a new Incognito tab, paste https://192.168.10.18:4443/?round=t25-1c&level=4 . Tap the farm once, quickly (if `Paused` shows already, tap that quickly first). Press the round pause button with the phone in your hand. Then tap **Home** in the box and count to 5 before you leave the page. | Did your finger feel a short tick on the pause button, and does the den open with its music? `yes yes`, or which not. |
| R12 | Anything | Anything odd: a button that did not answer or answered twice, a stutter (above all at a level's start), a word you would change, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 fine, right · R2 clear · R3 yes · R4 yes · R5 fine · R6 yes · R7 read well · R8 not heard · R9 yes · R10 fine · R11 yes yes · R12 nothing`.


## Results (2026-12-11, iPhone 13, Safari 27.2 and Chrome 159)

The user's reply, row by row, then what the round's files (`docs/sessions/events/2026-12-11T19-2*_t25-1*.json`) show.

| Row | The user | The files |
|---|---|---|
| R1 | fine | Level 1 won in 7.3 s, pay 66 (`level_complete`); 5 cards' pictures drawn before the first tap, 16 to 22 ms each. "fine" answers both questions, read as: the cards fine, the pay right. |
| R2 | clear | Level 2 won, the ad watched to its end, credits 172 to 278 (`ad_finished`, `double`). No `ad_closed`: the early close was not done in this round, so "clear" rests on the watched ad. |
| R3 | yes | Upgrades opened by itself (`upgrades_open`, `offer`); two bought, start size and speed. |
| R4 | yes | Level 3 lost, the ad's 15 s watched, then won (`level_complete` with `wentOn`, pay 90, no seconds); the race stepped the player alone. |
| R5 | fine | Home at 19:24:05. |
| R6 | yes | `shop_pack`, `medium`, 600 paid in. |
| R7 | read well | The album's 8 new pictures drawn on opening, 17 to 48 ms each, one a frame (the album logs no event of its own). |
| R8 | all fine | Home for 47 s, then 52 s after a return to Safari, then 12 s; the music's 48 s seam fell inside the listening. |
| R9 | yes | Settings log nothing; no second load of `t25-1a`, so the reload was not done in this round: the volumes after a reload rest on the play check. |
| R10 | fine | `race_end`, 1st, prize 120, by time: `Race over` showed with `Collect 120`. |
| R11 | yes yes | Chrome: `tick` on the pause button and on Home, `level_quit`, home. |
| R12 | all good | |

Frame rate (`fps_read.py`): every second 50 fps or more but each page's first second while it loads (22, 19 and 18 fps); a level's
own windows meet the bar. Album pictures in play: each before the level's first drag, at most 35 ms (Chrome).

**Verdict:** passed. Two parts were not done, so they rest on the headless checks alone: the ad closed early (the play check's
"closed early: nothing given, the button stays") and the volumes after a reload (its "after a reload ... both volumes").

## Undo

Nothing to undo: the round only plays, no payment exists in it, and closing the private tabs forgets its progress. Tailscale back on after R11.

## Automatic (done)

- Build: `dist` built for this round from ed511c6's code (5bea902's with the round check's fixes below); served on 4180 (http, the checks) and 4443 (https, the phone). The Wi-Fi
  address is still 192.168.10.18 (`ipconfig`). The phone's address answers with the certificate checked against the project's
  authority and gives `dist`'s own page; without the authority it is refused (the fail case).
- `ready_check.mjs` on the Wi-Fi address: the page comes up clean (its fail case not run).
- `play_check.mjs` with `tools/play_check.json` at its own size (390 x 844) on 4180, the whole file in one go: all 108 passed
  before the fixes, and all 108 again after them in one go (the second check's run), the file now waiting 0.6 s before
  `Collect` and before the gear after a close, as a person does: its taps come within milliseconds and met the new guard. Its rows for the new screens hold their fail case in themselves (the ad closed early pays
  nothing, the box open pays nothing yet, a second ad does not open).
- This ticket's tests (`src/meta`, `src/ui`, `src/race`, `src/sim/sim.test.ts`): 74 of 74; `tsc` clean.
- **Round check** (`round-checker`): R1 to R10 walked in order in one saved game, by touch, at 390 x 664, four times (level 2
  lost 0, 1, 3 and 4 times; R4 won twice and lost twice after the ad), the new screens also at 390 x 699, and their edges.
  Words, places and the order of screens held. 5 found, 4 fixed, 1 partly:
  - a quick double tap on the X of the shop, the album or Upgrades opened Settings (the gear lies under the X); fixed: after a
    close the gear and the next close take no tap for half a second, as Upgrades' button does (Q20);
  - a quick double tap on `$3.99` paid its 1,500 with the "No payment taken" box gone unread; fixed: `Collect` takes no tap
    for its first half second;
  - the sliders' knob lay over the icon at 0 and on the frame at full; fixed: the knob stays inside the bar's ends;
  - this list named no play check, tests or check; fixed above;
  - the ad's cat showed the red ground through a gap between its arm and its chest (about 6 x 12 px); fixed with a grey patch
    under the head, shown in pink for a run to prove it shows only in that gap. Open: a notch of a few pixels by the left ear
    still opens in some frames of the cat's dance (the largest frame 32 px at a 400 px cat).
  - Found by the chat while fixing: a quick double tap on `Race over`'s button over home started a level; fixed: home's
    buttons take no tap for half a second after it.
  - Each fix's check (`fix.mjs` in the chat's scratch folder), 13 checks: on the build before the fixes 8 failed, 4 passed
    (what was already right: Close on Settings, one slow tap on Collect, the knob in the middle, no page errors) and 1 could
    not run (the box was gone); after the fixes 12 pass, and the one on the cat fails on its notch above (82 px before).
- **Second check** (`round-checker`, on ed511c6), the fixes and their siblings: 0 found in the game, 1 in this list (the play
  check's line, fixed above). A tap 0.6 s and 1 s after each guarded button's screen opens works, every tap at 0.3 s is turned
  away (on the build before the fixes all five 0.3 s cases went through); no button stays deaf; the sliders by touch, keys and
  reload hold (on the old build the knob passed both ends by 16 px); the grey patch, painted magenta, shows only in its gap, on
  the ad, the win card and the call, and not in the other moods. Open: none new.
- Cannot tell before the phone: whether Safari counts a touch that starts in the guarded half second and ends after it; the music's seam, Chrome's tick, Safari's bars and reload button, the sound after the pause's
  Home, whether the cards in play are in the way (each covers the saucer about half a second, up to 5 times in level 1).
