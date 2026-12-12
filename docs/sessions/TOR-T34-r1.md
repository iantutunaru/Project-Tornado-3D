# TOR-T34 round 1: replays, the level chooser and Restart on the iPhone 13 (~12 min, Safari)

## Why

In the stars round you found no way back to a level: no restart, no level chooser, and a level played again paid its
full credits. Now:

- Home has a fourth tile, **Levels**, with a star. It opens a grid of all 20 levels, 4 across: each open level shows
  its number and its best stars, the newest open one has a gold ring, the locked ones are dimmed with a lock.
- A level you have won before is a **replay**. It pays only what its pay beats your best by. Its card reads
  **This run**, **Best before** and **Pay +N**; the ad doubles only that gain, and with nothing to pay there is no ad.
  A replay does not move the race. After a replay's win the yellow button reads **Levels**, back to the grid.
- Every win card has a quiet **Play again** between the ad and the yellow button.
- A card with fewer than 3 stars says how fast 3 stars are: "3 stars: win within N s. Speed and Start size get you
  there faster."
- The pause has **Restart** beside **Home**. Before you slide it costs nothing. Once the clock runs it is a lost level
  in the race, as Home is, so while a race runs it first warns you, with **Cancel** and a **Don't ask again** tick.

The Restart arrow is a stand-in drawing; the painted icon comes with the other art later.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). Every address in this round has port 4443.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**,
  switch it off if it shows Connected. Back on after R9.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then **+**: the
  whole round runs in this one private tab, a new game from level 1.
- Copy the address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat.
- At the bottom left, small white text reads `t34-1a · iOS-Safari-... · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- The PC reads each level's time, pay and the race from the log, so you don't need to note numbers unless a row asks.
- A level lost: tap **Retry**, not the ad.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t34-1a . Level 1 opens with the game's name. Tap the farm once, quickly, for the sound, then win the level. On the `Order filled!` card: the stars, the pay, then the ad's button **Double your pay (ad)**, a quiet **Play again**, and the yellow **Continue** at the bottom. With fewer than 3 stars, a line under the pay says "3 stars: win within 7 s. ..." | The card: `clear`, or what is not (crowded, a button hard to tell apart, the line hard to read). |
| R2 | Tap **Play again** (not the ad). The race's screen opens first, as after any first win; its yellow button now reads **Play again**. Tap it: level 1 starts again. | `as said`, or what differed (the button's words, where it led). |
| R3 | This is a replay. Try to win faster than your first time. On the card: **This run**, **Best before** and **Pay +N**. If N is above 0, tap **Double your pay (ad)**, wait out the mock ad, and look at the pay again. If you were slower, it reads **Pay +0** and has no ad button. | The card's three numbers, and after the ad the pay, e.g. `72 / 70 / +2, ad +4`, or `+0, no ad`. |
| R4 | Tap **Play again** on this card: level 1 once more, at once (no race screen). This time slide once, let go and wait 4 seconds (the clock runs from your first slide), then win. The card reads **Pay +0**, no ad button, and the yellow button reads **Levels**. | `+0, no ad, Levels`, or what differed. |
| R5 | Tap **Levels**: the grid opens. Level 1 shows its stars, level 2 has a gold ring, 3 to 20 are dimmed with a lock. Tap the **5** tile: nothing happens. Then tap the close button at the top right: home, with four tiles in a row, **Upgrades**, **Shop**, **Album** and **Levels** with a star. | The grid and home's tiles: `clear`, or what is not (too small, under Safari's bars, a tile that answered). |
| R6 | On home tap **Levels**, then the **2** tile: level 2 opens. Before you slide, tap the round pause button at the top right of the screen: the pause shows **Restart** and **Home** side by side. Tap **Restart**: level 2 opens again at once, with no warning. | `no warning`, or what showed. |
| R7 | Now slide, so the clock runs, then tap the pause button and **Restart**. A warning opens: "This counts as a lost level in the race.", with **Restart**, **Cancel** and a **Don't ask again** tick. Tap **Cancel**: the pause again. Tap anywhere to play on. | The warning: `clear`, or what is not; and did **Cancel** keep your level going: `kept` or `lost`. |
| R8 | Pause again, tap **Restart**, tick **Don't ask again**, tap **Restart**: level 2 starts over. Slide, pause, tap **Restart** once more: no warning this time, level 2 starts over at once. Each Restart with the clock running is a lost level, so the race's rivals move ahead: that is its cost. Then win level 2 (on the **Upgrades** screen, if it opens by itself, buy what you like). | `no warning the second time`, or what showed. |
| R9 | Anything | Anything odd: a button that did not answer, the Restart arrow, the card's buttons against the cat's window, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 clear · R2 as said · R3 72 / 70 / +2, ad +4 · R4 +0, no ad, Levels · R5 clear · R6 no warning · R7 clear, kept · R8 no warning the second time · R9 nothing`.

## Automatic (done)

- The ticket's own tests: `node --test src/meta/save.test.ts` 6 of 6 (the replay's pay: a better run pays the gain, a
  slower one 0; shown to fail on the old code in chat 2); `node tools/price_table.ts` PASS. `npx tsc --noEmit` clean.
- The headless play check (`tools/play_check.json` on the preview server, 4180): all 153 passed on 1fbc7b3's build; all 156
  (the 3 rows below added) on 9329560's build, run by the round-checker's second run.
- The read of the diff (`checker`, chat 3) found two gaps in the play check, both added in `7d5f376`: a replay's Home (no
  warning, no turn) and Restart before the clock with the warning still on (the old row ran after the tick, so it could not
  fail). Both fail on a scratch build with those two gates broken (20 of 22 failed) and pass on the real build (11 of 11).
- The round-checker (first run, on 1fbc7b3's build, walking R1 to R8 from a cleared save at 390x664): 4 found, 4 fixed.
  The chooser's tiles showed only the top left of their frame (`.lv`'s `background: none` reset the plate's size): fixed in
  `9329560`, with a play check row that passes on the fix (the chooser run 14 of 14) and fails with the old rule put back
  (`lvFrame` is "auto"); a shot at 390x664 shows every frame whole. R4: the clock starts on the first slide, so waiting
  before it cost nothing: reworded. R8: each Restart moves the rivals: said in the row. R3: the example used level 2's
  numbers: changed. It walked every row as written: the card's main button reads Continue, the race's screen's Play again,
  the replay's +0 card with no ad, Levels after a replay, the chooser (2 ringed, 5 taking no tap), the close at the top
  right, home's four tiles, the pause button at the top right, no warning before the clock, the warning's words, Cancel,
  the tick; the Upgrades screen can first open after level 2's win (R8), not earlier. Cannot tell: Safari on the phone;
  a replay's +N with the ad on level 1 (the bot only matched its best; the play check's run on level 2 covers it).
- The build for the round: `npx vite build` from 9329560 (no build input changed since); `tor-preview` (4180) and
  `tor-preview-https` (4443) serve `dist`.
- The round-checker (second run, on the fixes): 2 found, 2 fixed (this section's play check count; the message's question
  line). It saw all 20 frames whole at 390x664 and every other plate on home, the Upgrades screen, the shop, both cards, the
  pause and the warning still at 100% 100%; R4's 4 s idle after the first slide pays at most 62 on level 1, so the card reads
  +0 unless both earlier runs were slower than about 9.6 s; R8's rivals move on each Restart (chance 1 on levels 1 to 3);
  4443 serves the same files as `dist`. Cannot tell: Safari on the phone.
