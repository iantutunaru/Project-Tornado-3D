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
- Chat 3: `npx vite build` from commit a229f01 (no build input changed since; `src/` last changed in e4d18c8); `tor-preview-https`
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
