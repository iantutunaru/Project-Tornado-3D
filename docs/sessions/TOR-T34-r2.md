# TOR-T34 round 2: the win card without the cat, a replay's +0, Next level and the warning's tick (~8 min, Safari)

## Why

Round 1 passed, and your notes changed four things:

- The win card no longer shows the cat's portrait (it was crowded). The cat stays in the dome, on the lost level's card
  and big on home.
- A replay that pays nothing (**Pay +0**) no longer sends coins flying to the counter.
- After a replay, when the level after it is not won yet, the yellow button reads **Next level** and plays it, as after a
  first win. When the next level is already won, it still reads **Levels**.
- The warning's **Don't ask again** tick is kept only when you go ahead with **Restart** or **Home**; with **Cancel** it
  is dropped.

Without the cat the card is shorter, so the race's screen after a win was laid out again: its yellow button stays where
the card's was, so two quick taps go through both. Round 1 also never showed a Restart with the tick set on a level that
counts; R6 does.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). Every address in this round has port 4443.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**,
  switch it off if it shows Connected. Back on after R7.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then **+**: the
  whole round runs in this one private tab, a new game from level 1.
- Copy the address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat.
- At the bottom left, small white text reads `t34-2a · iOS-Safari-... · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- The PC reads each level's time, pay and the race from the log, so you don't need to note numbers unless a row asks.
- A level lost: tap **Retry**, not the ad.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t34-2a . Level 1 opens with the game's name. Tap the farm once, quickly, for the sound, then win the level. On the `Order filled!` card: the stars, the pay, the ad's button **Double your pay (ad)**, a quiet **Play again** and the yellow **Continue**, and no cat's portrait. | The card: `clear`, or what is not (crowded, empty, a button hard to tell apart). |
| R2 | Rest a finger on the yellow **Continue**, tap it and keep the finger there: the race's screen opens. Its yellow **Next level** should be under the same finger. Don't tap it yet. | `same spot`, or where it moved (higher, lower, how far). |
| R3 | Tap **Next level**: level 2 opens. Before you slide, tap the round pause button at the top right and tap **Home** (no warning before the clock). On home tap **Levels**, then the **1** tile: level 1 again, a replay. Slide once, let go and wait 6 seconds (the clock runs from your first slide), then win. The card reads **This run**, **Best before** and **Pay +0**, with no ad button. Watch the coin counter at the top: no coins fly to it. | `+0, no coins`, or what differed. If it reads above +0, say so: then coins should fly. |
| R4 | On that card the yellow button reads **Next level** (level 2 is not won yet), not **Levels**. Tap it: level 2 opens. | `Next level, level 2`, or what differed. |
| R5 | On level 2 slide, so the clock runs, then tap the pause button and **Restart**. The warning opens. Tap the **Don't ask again** tick so it shows ticked, then tap **Cancel**: the pause again. Tap **Restart** once more: the warning opens again, its tick empty. Tap **Cancel**: the pause again. Stay there: don't tap to play on, as R6 starts from the pause. | `warning again, tick empty`, or what showed. |
| R6 | From the pause, tap **Restart**, tick **Don't ask again**, tap **Restart**: level 2 starts over. Slide, pause, tap **Restart** once more: no warning, level 2 starts over at once. Each Restart with the clock running is a lost level, so the race's rivals move ahead: that is its cost. Then win level 2 (on the **Upgrades** screen, if it opens by itself, buy what you like). | `no warning`, or what showed. |
| R7 | Anything | Anything odd: a button that did not answer, the card's look, the race's screen, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 clear · R2 same spot · R3 +0, no coins · R4 Next level, level 2 · R5 warning again, tick empty · R6 no warning · R7 nothing`.

## Automatic (done)

- The headless play check (`tools/play_check.json` on the preview server, 4180): all 163 passed on c13f11d's build, all 168
  (the two rows below added) on the round's build. Its
  rows for this round's changes were each shown to fail first (chat 3): no cat on the win card (`cardCat` true with the
  fix taken out), no coin flight at +0 (`flights` 1), Next level after a replay (`mainWords` Levels on the build before),
  the tick dropped with Cancel (`warnRace` false on the build before).
- The race's screen after a win: its button on the card's spot and the box in the middle (195,577 and 0,0 at 390x844).
  The row failed on 816b8ad's build (the button at 580, chat 3) and on a first fix here (the box 2 px above the middle);
  it passes on c13f11d's (the race run 13 of 13, including the 380 px tall page's row). Shots at 390x844 show both
  buttons on one line.
- Two rows added here after the read of the diff and the round-checker: R6's own case (ticked, the clock running: Restart
  goes straight on, a lost level) and level 20's first win keeping Levels (TOR-T34-Q9). Both fail on a scratch build with
  the tick ignored and level 20's Levels taken out (9 of 22 rows failed, the new ones among them: `warn` true, `mainWords`
  Next level) and pass on the real build (17 of 17).
- The round-checker (first run, walking R1 to R6 from a fresh save at 390x844 and 390x664): 3 found, 3 fixed (the row for
  R6's case above; R5 now ends on the pause, since a clock left running could lose the level before R6;
  the message gained the start's lines it had dropped). Every row held as written: the card with no cat, both buttons on
  one spot (195,577 at 844, 195,487 at 664, the box in the middle), as for a card with the 3-star line (195,602 and 195,512)
  and one after the ad (195,577 and 195,487); Home before the clock free; the replay at +0 with no ad and no coin flight; Next level into level 2, which counts;
  the warning, its tick empty after Cancel; no warning the second time; the rivals at 3 of 5 after the round, so the race
  does not end in it. Cannot tell: Safari on the phone; R3's +0 rests on R1 being no more than about 6 s slower than the
  replay (round 1: 6.1 s and 4.3 s).
- The round-checker (second run, on the fixes): 4 found, 4 fixed (this section's play check count, the build's line, the
  3-star card's numbers, the message's dropped lines and hints). It walked R5's end and R6's start on level 2 with the race
  running: 10 of 10 as written, 6 s on the pause keeps the level; the same walk without R6's tick fails 3 of 11. Cannot
  tell: Safari on the phone.
- The build for the round: `npm run build` at 12:17 from 9fb1383 (c13f11d's code with one comment changed); `tor-preview` (4180) and `tor-preview-https` (4443) serve `dist`.
