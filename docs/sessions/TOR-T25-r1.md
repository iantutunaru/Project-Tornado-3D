# TOR-T25 round 1: home, credits and upgrades on the iPhone 13 (~9 min, Safari, one row in Chrome)

## Why

A win now pays credits, the credits buy upgrades, and the game has its home in the cat's den (the layout C you picked). You have
seen these screens on a sheet on the PC only. This round is your look at them on the phone. Three rows at the end carry things
earlier rounds left open: home's music where it starts over, the race's results, and the tick in Chrome.

## Where to start

- Every address in this round has port 4443 in it. This is TOR-T25's round; one with 4444 belongs to the saucer's (TOR-T23).
- **The sound on:** the ringer switch on the phone's side to ring (no orange showing), the volume at about half, no headphones.
  Settings, **Sounds & Haptics**, **System Haptics** on.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**, switch
  it off if it shows Connected. Back on after R8.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), so that R1 is a
  first visit. Then **+**: R1 to R7 run in this one private tab, one after the other.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat which row.
- At the bottom left, small white text reads `t25-1... · iOS-Safari-... · ...`, and `sent N` once the PC has the log. `NOT SENT`:
  tell the chat at once.
- Leaving Safari pauses the game: tap `Paused` quickly (a short touch, finger down and up at once) to go on.
- Not built yet, so dim on purpose: **Shop**, **Album** and the gear on home. The `+` by the credits and a dimmed
  price on the Upgrades screen do nothing yet.
- If `Race over` shows before R6 (it can once level 2 was lost three times or more): look at it, tap its yellow button and go on. That is
  R6's answer. If R6's link then shows plain home, that is right, not a `no`. The line in R3 and the race's card in R4 may then be missing: say
  `no line`, `no card`.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t25-1a . Level 1 opens with the game's name. Tap the farm once, quickly, for the sound. Win the level: beam up the 5 farmers (lost: **Retry**). On the `Order filled!` card watch the two lines of pay: coins fly from them up into the credits at the top right. | The pay and the coins: `right`, `too fast`, `too slow`, or what is unclear. |
| R2 | Tap **Continue**: the race's screen. Tap **Next level** and win level 2 (lost: **Retry**, until it is won). Tap **Continue** on the card, then **Continue** on the race's screen: the **Upgrades** screen opens by itself. It does so once only. Buy one upgrade with a tap on its yellow price. | Was it clear what to do there, and did the purchase feel like one (the sound, the bar that lights up)? `yes`, or what not. |
| R3 | Tap **Next level**. Level 3 starts: slide once, so the clock runs, then tap the round pause button at the top right. The box shows **Home** and, under it, `Leaving counts as a lost level.` Tap **Home**. | The cat's den opens and its music plays: `yes`, or what not. And is the line under the button clear? |
| R4 | You are on home. Look at it without touching: the credits and the gear on top, the name, the cat, **Play**, the race's card, and the three buttons in a row at the bottom. Then tap **Upgrades**, look, and close it with the X at the top right. | Is everything whole and easy to read, nothing under Safari's bars or the notch, on both screens? `fine`, or what looks off. |
| R5 | Stay on home for a full minute, with one quick tap on the cat about every 15 seconds so the phone does not lock. The music starts over at about 48 seconds. | The place where it starts over: `not heard`, or what you heard. |
| R6 | Paste into the same tab https://192.168.10.18:4443/?round=t25-1b&test&raceshift=50 , which moves the race's clock two days on. `Race over` shows over home, with your place and one yellow button, `Continue`. A low place is right: level 3, left in R3, counts as lost. Look, then tap the button: it leads to home. | `Race over` and its button: `fine`, or what looks off (cut off, under Safari's bars)? If it shows neither here nor earlier: `no`. |
| R7 | Straight on, in the same tab: tap **Play** and play level 3 to its end, won or lost. On its card tap the small round button with a house at the top left. A green arrow on it means an upgrade is in reach. | Easy to see and to tap, and home at the first tap? `yes`, or what not. |
| R8 | In **Chrome**, a new Incognito tab, paste https://192.168.10.18:4443/?round=t25-1c&level=4 . Tap the farm once, quickly (if `Paused` shows already, tap that quickly first). Then press the round pause button with the phone in your hand, and count to 5 before you leave the page. | Did your finger feel a short tick on the pause button? `yes` or `no`. |
| R9 | Anything | Anything odd: a button that did not answer or answered twice, a stutter, a word you would change, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 right · R2 yes · R3 yes, clear · R4 fine · R5 not heard · R6 fine · R7 yes · R8 yes · R9 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets its progress. Tailscale back on after R8.

## Automatic (done)

- Build: `dist` from 2a846e5's sources (the code is 8b5be40's), built again for this round; served on 4180 (http, the checks) and
  4443 (https, the phone). The Wi-Fi address is still 192.168.10.18 (`ipconfig`). The first address answers with the certificate
  checked against the project's authority and gives `dist`'s own page; without the authority it is refused (the fail case).
- `play_check.mjs` with `tools/play_check.json` at its own size (390 x 844) on 4180: all 78 passed. At 390 x 664 four failed, all the place of a card's
  button, 90 px higher as the screen is 180 px lower: the file's numbers are for 844.
- The tests of `src/meta` and `src/ui`: 31 of 31.
- **Round check** (`round-checker`): R1 to R8 walked in order in one saved game, by touch, at 390 x 664, once with every level won and once with levels lost on the
  way, and the new screens at 390 x 699. 9 found, 9 fixed in this list: the race could end before its row (rows 6 and 7 changed places; it still can after three losses on level 2), the button's name in R2,
  Upgrades opened from home (added to R4), the dimmed prices, the green arrow, the low place, R8's `Paused` and its `sent`, this part. Held: the words on every button,
  Upgrades opening by itself after level 2 only, two wins always paying for one upgrade, the line under Home, the music's 48 s.
- **Second check**, the touched rows walked in five saved games (level 2 won at once; lost 3, 4 and 5 times): 1 found, fixed in "Where to start" and R6 (the early `Race over`);
  the fix's words were not walked again. Open: none.
- Two small things the first check saw in the game, not in this round: three quick taps can pass the Upgrades screen unseen; the cut lower edge of home's cat shows a little above the level's line.
- Cannot tell before the phone: the tick in Chrome, the music's seam, the coins' pace, Safari's bars, the sound back at the pause's Home.
