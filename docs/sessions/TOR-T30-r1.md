# TOR-T30 round 1: the stars on the iPhone 13 (~10 min, Safari)

## Why

Every level now gives stars: 1 for any win, 3 for a quick one, 2 in between. The quick time is set from the test bots: a
practised player gets 3 stars about 9 times in 10, a first try seldom. Three new things show them: a row of three small stars
under the clock that loses one as time passes, three stars filling one by one on the `Order filled!` card, and your total
beside the level's name on home. The star is a stand-in shape; the drawn star comes with the other art later. This round asks
whether 3 stars feel earned, and whether the stars read well on the phone.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). Every address in this round has port 4443.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**,
  switch it off if it shows Connected. Back on after R6.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then **+**: the
  whole round runs in this one private tab.
- Copy the address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat.
- At the bottom left, small white text reads `t30-1a · iOS-Safari-... · ...`, and `sent N` once the PC has the log.
  `NOT SENT`: tell the chat at once.
- Play as you normally would: the PC reads each level's time and stars from the log, so you don't need to note them.
- A level lost: tap **Retry**, not the ad.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t30-1a . Level 1 opens with the game's name. Tap the farm once, quickly, for the sound. Before you slide, look at the clock at the top left: three small gold stars sit along its lower edge. Win the level, with half an eye on the stars: one pops off 7 seconds in, a second at 11 seconds. | The row of stars while you played: `saw them go`, `in the way`, or `did not see them`. |
| R2 | On the `Order filled!` card, three stars under the heading fill one after another, as many as you won, the others stay dark. | The card's stars: `clear`, or what is not (too small, too fast, dull). |
| R3 | Tap **Continue**, then the yellow button on the race's screen (**Next level**, or **Continue** when the **Upgrades** screen comes next), and play levels 2, 3 and 4 as you like (on the **Upgrades** screen, which opens by itself once, buy what you want). Each card shows that level's stars. | Do 3 stars feel earned: `earned`, `too easy` or `too hard`? Say which level, if one felt off. |
| R4 | After level 4's card, tap the small round button with a house at the top left: home opens. Beside the level's name (`Level 5` once level 4 is won) stands a star with your total. | The total: `fine`, or what looks off (hard to read, under Safari's bars). |
| R5 | Paste into the same tab https://192.168.10.18:4443/?round=t30-1b&level=2 and play level 2 again, this time to beat your stars there (if you had 3 already, try level 3 or 4 by changing the `2` in the address). Then tap the house button again. | Did you get more stars, and did the total on home grow by the difference? `yes`, `no more stars`, or what went wrong. |
| R6 | Anything | Anything odd: the stars under the clock against the cat's little window that slides in below it, a button that did not answer, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 saw them go · R2 clear · R3 earned · R4 fine · R5 yes · R6 nothing`.

## Automatic (done)

- `npm test` 385 of 385, `npx tsc --noEmit` clean.
- The headless play check (`tools/play_check.json` on the preview build): its new steps check the row under the clock (3
  stars at the start, 2 past level 2's 12 s, 1 past its 18 s), the win card's stars, the fail card's none, home's total
  after a reload, and the green mark waiting for the first Upgrades screen. Result: 119 of 123 passed: the one run that fails, a race a rival wins on a lost level (4 rows), needs the low bot to lose level 4 with no upgrades, which it now wins about 66% of the time (hand-over item 2). The green-mark steps pass
  on the fix and fail on aa6fd40 ("marked is true"). The star table's test passes, and fails on a copy with level 19's
  2-star time at its clock.
- The round-checker (first run): 4 found, 2 fixed here (R3's button: **Next level** after level 1, not **Continue**; this
  section), 2 for the chat that hands the round over (build from a commit, then `tor-preview-https` and `ready_check.mjs`
  on the https link; send "Where to start" with the rows). Cannot tell: how the 15 px stars read on the phone (R1, R2,
  R4), whether 3 stars feel earned (R3), R5 end to end on iOS. Shots at 390x664 showed the row 2 px clear of the cat's
  window, the stars dropping at 12 and 18 s played, the card at 3 stars and at 1, home at `★ 9` and `★ 57`.
- Chat 3: the play check's race on a lost level moved from level 4 to level 10 with no upgrades (the low bot won 0 of 200
  there in the batch; with no upgrades it wins level 4 about 66%): the full play check, all 121 passed (the run has 4 rows
  where its failing form had 6); the run alone passes 4 of 4, and its old form on level 4 fails 4 of 6 (the bot won).
- Chat 3: `npx vite build` from commit a229f01 (at the build no input had changed since; `src/` last changed in e4d18c8); `tor-preview-https`
  (4443) and `tor-preview` (4180) serve the same `index.html` as `dist` at 192.168.10.18 (one checksum for all three).
  `ready_check.mjs` over `http://192.168.10.18:4180` (headless Chrome does not trust the phone's authority, so 4443
  refuses it there) on levels 1, 2 and 4 with `?round=t30-chk&test`: no script error and no failed request; it fails on
  a page without `?test` and on a closed port.
- The round-checker (second run, on R3, this section and the hand-over message): 3 found, 3 fixed (this bullet's "tree
  clean" where the play check's file had changed, which is no build input; the message lacked the title and Why; a hand-over
  item number in the ticket's run log). It walked R3 headless: after level 1 the race's button reads **Next level**,
  after level 2 **Continue** and the Upgrades screen opens by itself, after level 3 **Next level**; every card showed its
  stars. Same files on 4443, 4180 and `dist`; the certificate covers 192.168.10.18; the receiver on 4443 took a test file.
  Cannot tell: whether the phone trusts the authority (only the phone can say), the stars on the phone and R3's "earned?".

## Results (2026-12-12, the iPhone 13 in Safari 27.2, one private tab)

The user's line: "R1 saw them go, R2 clear, R3 too hard, R4 fine, R5 yes, got more stars after upgrades (but perhaps this
should be explained better to the player? also no level choser in the game, so it's impossible to replay old levels for
more stars. and replaying old levels should only give credits for the difference between new score and old score if the new
score is higher. R6 all good", and before it: "also no restart level option available either at pause menu or after passing
the level". Events files: `docs/sessions/events/2026-12-11T22-44-27_t30-1a_iOS-Safari-27.2.json` and
`2026-12-11T22-46-50_t30-1b_iOS-Safari-27.2.json`; both sent, every row's state reached but R4's level 4 (below).

| Row | Came back | What it settles |
|---|---|---|
| R1 | saw them go | The row under the clock reads on the phone and is not in the way. Level 1 won in 7.03 s, 2 stars: the 3-star time is 7 s. |
| R2 | clear | The card's stars read at 15 px. |
| R3 | too hard | First tries: level 1 7.03 s, 2 stars (3 within 7, the low bot's median 7.4); level 2 18.00 s, 1 star (3 within 12, 2 within 18; the low bot's median 11.8, its 95% 15.4); level 3 15.2 s with speed 1 bought in place of the expected start size 1, 2 stars (3 within 13). Level 4 was not played: home was opened after level 3's card. Q4 meant a first try to get 3 stars seldom; the user finds that too hard. A hypothesis, put to the user with the replay question (run log, chat 3). |
| R4 | fine | Home's total reads, with level 4 next (`home` event, level 4), after levels 1 to 3. |
| R5 | yes | Level 2 again with speed 1: 8.85 s, 3 stars (from 1), and paid 104 in full; the race counted it as a win (player 3). The home tap after it is not in the file (the page was hidden 27 s after the card, its last send): the total's growth rests on the user's word. |
| R6 | all good | Nothing odd; no `NOT SENT`, no warning. |

Found in the files: level 2's `seconds` reads 18.00 and its stars 1, though 18 s is within the 2-star time. The stars count
the bots' way, ticks played (`src/main.ts` 725), which includes the winning tick, where the clock does not tick
(`src/sim/sim.ts` 305 to 310): 1081 ticks, 18.017 s. The stars are as fitted; the logged `seconds` is 1/60 s short of them.

Reported in the round, beside the rows (each offered as a fix now or the backlog, run log chat 3): no restart in the pause
menu or after a win; no level chooser, so old levels cannot be replayed for more stars; a replay should pay only what its
pay beats the best before by; that upgrades bring stars could be explained to the player.
