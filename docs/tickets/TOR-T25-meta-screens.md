# TOR-T25 Home, shop, upgrades, the mock ad, settings and the album

**Model:** Opus, high effort. **Size:** 4 chats (chat 1, the facts and the round's questions; the
round, its sheet, home, credits and upgrades with their phone round; the shop, the ad, settings and the album with their
round; the read of the diff and the close), raised from 3 by chat 1.
**Depends on:** TOR-T24 (the kit). **Settles:** the meta: every screen of `docs/design/rules.md` sections 6 and 8
built in the kit, credits paid and spent, the rewarded ad's two moments.
**Touches:** `src/ui/` (while TOR-T23 runs beside it, not `pilot.ts`, nor the lines of `src/main.ts` that make the 3D
view and pass it events: TOR-Q54), `src/meta/` (not the clocks' plan in `economy.ts` without a decision), `src/main.ts`,
`src/analytics/`, `tools/play_check.json`, `tools/price_table.ts`, `tools/race_prizes.ts`, `art/sheets/`,
`docs/design/rules.md`, `docs/sessions/`, `src/platform/pause.ts` (its Home button, Q3), `docs/research/name-and-sources.md` (the words, Q4), `art/hero/pack.py`
(home's den, Q1), `src/audio/audio.test.ts` and `tools/noclock_probe.ts` (a renamed call), `src/sim/sim.ts` and `src/race/race.ts` ("+15 s", Q8, chat 3), this file, its row in `docs/tickets/README.md`. It shares `src/main.ts`
with TOR-T26 and `src/meta/` with TOR-T30, so it never runs beside one of them.
**Skills:** `design-lenses`, `web-text`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

The user's "finish home screen + shop" (the planning chat, 2026-12-10), and what criteria 4 and 10 still need:

- **Home:** level start, the race's card, upgrades, shop, album, settings, the credits' balance. The cat shows on
  home too, big (TOR-T03-Q1, Q9): its pictures are in the game, and the facts below say how to draw it.
- **Credits:** a level win pays them (`winCredits` is paid nowhere today); the win card shows the pay.
- **Upgrades:** start size, speed, extra time, five levels each, bought with credits. From here on a build plays
  with the upgrades the player owns, not the expected ones (TOR-T10-Q1's stand-in ends).
- **The mock shop:** credit packs at made-up prices, with a "no payment taken" screen. No real payment.
- **The mock rewarded ad:** double credits on the win card; "+15 s, keep going" once a try on the fail card; a
  mock ad screen; logged as an event.
- **Settings:** two volume sliders, Sound and Music, saved: all the way down is off, a tap on the icon mutes and brings
  back (TOR-T26-Q12). The volumes are built (`Volumes` in `src/audio/volumes.ts`: `set` while dragging, `keep` on release,
  `toggle` for the icon); a purchase sounds with `sound.play('buy')`.
- **The album:** one screen; a card flies in the first time the beam takes a kind of person.

Offered to the round from the backlog: the delivery beat at a level's end (the cargo handed to the client and
counted into credits, with the "double it" offer there), and the race's prizes against the price plan.

## Facts checked when this ticket was written (2026-12-10)

- `src/meta/save.ts` saves `unlocked` and `credits`; only the race's prize goes into credits (`src/main.ts`,
  `collect()`); no screen shows a balance.
- `buildUpgrades(level, upsNone)` in `src/meta/economy.ts` gives every build the expected upgrades; `?ups=none`
  plays with none.
- The backlog: a racer who takes 1st in every race owns all 15 upgrade levels after level 17, not 18
  (`node tools/race_prizes.ts`).
- The play check is `tools/play_check.json` on the preview server (44 of 44 at TOR-T12's close; 48 of 48 at TOR-T24's).
- The kit's `Race over` has been judged on the PC only (TOR-T24-Q30): this ticket's phone round carries a row for it under Safari's bars, with
  a level finished in the race first (`docs/sessions/TOR-T24-r3.md`, R4b).
- TOR-T26 left two spots unheard and unfelt on the phone, so this ticket's round carries them: home's music for a full minute (it
  starts over at 48 s), and the tick on a button in Chrome (`docs/sessions/TOR-T26-r2.md`, Results).

**From TOR-T03's close (2026-12-11), what the cards and the race do now:**

- **After a level** (TOR-T03-Q11; `src/main.ts`): `raceAfterLevel` sets `cardOpens` ('race', 'results' or null); every button goes through `goOn`. A win: the
  card alone, `Continue` opens the race's screen (`showRace`, `RaceScreens.showTurn`), its `Next level` plays; with no race news the card's button is
  `Next level` itself. A fail: the card with one line (`showNews`, words in `src/race/news.ts`), `Retry` in one tap, or the results first when the race ended.
- **The cards stand in the middle of the screen** (TOR-T03-Q12): the heading, the line, the cat and the button are one block, 406 px tall on a win, so what this
  ticket adds to a card makes the block taller, and the button moves down by half of it. The race's line on a fail card stands in place of the order's line.
- **A double tap goes through both** because the race's button lies on the card's: `showRace` reads the card's height (`Hud.cardTall`, heading to the main button's
  lower edge) into `--race-tall`, and the race's box, also in the middle, is made that tall plus its own padding (`src/race/race.css`). The main button must stay the
  card's last thing: one under it moves the middle away from what `cardTall` measures. A race box taller than the screen (a phone on its side) stands on its lower edge,
  its button in reach; the play check reads that and each card's button spot (`mainAt`), so a card that grows changes those numbers in `tools/play_check.json`.
- **The cat on a card** (`src/ui/hud.ts`, `cardRoom` and `cardWindow`) is 236 px tall, gives way on a screen too short for the card
  and is left out under 60 px. For home: `CatView` (`src/ui/catView.ts`) draws the cat with its den at any size; `REACTIONS` in `src/ui/pilot.ts` holds its moods.
- **On home the cat stands still:** `pilot.frame` runs in a level only, and today's title covers the saucer. A cat that shows on home needs that call each frame
  there, or it never blinks.
- The fail line while the player leads is a candidate in `docs/design/backlog.md` (its last line).

**Checked by chat 1 (2026-12-11), where the text above was short or wrong:**

- **No way home from a level.** `goHome()` (`src/main.ts`) runs once, when a later visit opens. Cards and the pause lead only on, so a first
  visit never sees home, and would never see an upgrade, until the page is reloaded.
- **The levels need the upgrades.** `npm run bite -- --seeds 40 --levels 1-10` (clocks stale until TOR-T30), wins with none bought / with the
  plan's: the middle bot 65 / 95% on level 6, 20 / 100% on 8, 25 / 100% on 10; the low bot 20 / 55% on 5, 0 / 30% on 8. The batch exits 1:
  5 of its 27 targets miss, which is TOR-T30's work.
- **The first upgrade is in reach after level 2** (172 credits at the plan's pace, price 120; `node tools/price_table.ts`).
- **The album as worded holds one card.** `farmer` is the only kind marked `person` in `src/sim/kinds.ts` since the town went (TOR-Q49). It is
  drawn from three models (an old man, a woman, a boy; `tools/synty_models.json`), by the thing's number in `src/view/scene.ts` (`variant`). There are 14
  kinds in all; `kindPicture` (`src/view/kindPictures.ts`) already draws each one's picture.
- **"12 s to spare" and the pay disagree by a second:** the card rounds up (`showWon`), `winCredits` rounds down.
- **"+15 s" needs files outside Touches:** a method in `src/sim/sim.ts` (a failed level goes on), and in `src/race/race.ts`, since a fail gives every rival its
  turn at once. TOR-T23 touches neither.
- **A quit is never counted as a fail:** `rules.md` section 7 says it is, but only a level's own end calls `race.levelEnded`.
- The kit has one button picture (yellow) and no pill or slider; the icons for home, shop, album, ad, gear, plus, coin, size, speed and time are in
  `src/ui/kit/`. The cat's den behind it is 640 x 640 (`src/ui/pilot/den.webp`), soft if it fills a phone's screen at 3x; its source is
  `art/hero/cats/cabin_den.png`.

## Done when

1. Each screen above is on the page in the kit and reached from home; the play check walks each one.
2. Credits: a test with a pass case (a win pays the base, the level's part and the leftover seconds; an upgrade
   costs its price and is saved) and a fail case (the same test on today's code, where a win pays nothing).
3. The ad's two moments log their events with the A/B arm; "+15 s" works once a try.
4. Each slider's volume, off included, holds after a reload.
5. The user has played through home, a purchase, both ad moments and the album on the iPhone 13.
6. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round; two rounds on the phone.

## Decisions

| Id | Decision |
|---|---|
| TOR-T25-Q1 | Home's layout (`art/sheets/TOR-T25-sheet1.jpg`): C, the cat's den is the whole screen with the cat big in front; credits with a "+" and the gear on top, the name, Play, the race's card, then Upgrades, Shop and Album in a row. (2026-12-11) |
| TOR-T25-Q2 | A small home button and the credits stand on top of both cards. The first time an upgrade can be paid for (after level 2 at the plan's pace) the Upgrades screen opens by itself, once, between the win and the next level; after that a green mark on the home button and on home's Upgrades says one is in reach. (2026-12-11) |
| TOR-T25-Q3 | The pause gets a Home button. Leaving once the clock has started is a lost level (the race's rivals take their turn, as `rules.md` section 7 says); before the first drag it costs nothing. Closing the page is never counted: the page cannot tell it from a phone call. (2026-12-11) |
| TOR-T25-Q4 | The win card's pay is two lines, "Pay +130" and "12 s to spare +24", then the sum flies into the credits; "Extra cargo" leaves the words list. The pay counts the seconds the card shows (rounded up, as the clock shows them). (2026-12-11) |
| TOR-T25-Q5 | The delivery to the client is that count: coins fly for about 1 s and the button works at once. No scene of its own. (2026-12-11) |
| TOR-T25-Q6 | One tap buys an upgrade, with no question first. A row shows five pips, what it gives now and next, and the price; one out of reach is dimmed and its tap opens the shop. (2026-12-11) |
| TOR-T25-Q7 | The race's prizes stay: 1st pays the price of the cheapest next upgrade. (2026-12-11) |
| TOR-T25-Q8 | "+15 s, keep going" and the race: the rivals move at the fail; a win after the ad steps the player forward and the rivals do not move again; a race a rival already won stays won. Such a win pays the pay and nothing for seconds left. (2026-12-11) |
| TOR-T25-Q9 | The mock ad: 5 s with a ring counting down, a made-up ad from the game's world (the cat selling used saucers), marked as a demo; leaving early gives nothing. "Double your pay (ad)" on every win, "+15 s" once a try. Its look is a sheet in chat 3. (2026-12-11) |
| TOR-T25-Q10 | The shop's three packs: 200 credits for $0.99, 600 for $1.99, 1,500 for $3.99. The credits arrive, each pack once a saved game. The line: "No payment taken. This shop is a demo." (2026-12-11) |
| TOR-T25-Q11 | The album holds 16 cards: one for each of the 14 kinds, the farmer as three people (old man, woman, boy). A new card flies off for about 1 s in play, with no words and no pause; home's Album button counts the new ones. Its lines in `src/view/` wait for TOR-T23 or are agreed with it. (2026-12-11) |
| TOR-T25-Q12 | Asked by the user with round 1: the game's logo and icon, better race screens, and new art wherever a placeholder is left. Own ticket after this one, about 2 chats (an inventory, then one option sheet for the logo, the icon and the race screens together); TOR-T29 then loses its logo and icon. Not in this ticket; the coordinator writes it. (2026-12-11) |

Told with round 1, not asked: a save from before this ticket gets the credits its won levels would have paid at the plan's pace; `?ups=plan`,
`?ups=none` and `?ups=2/1/1` set the upgrades for a round or a check, and a plain link plays with what the player owns.

## Handoff

Built by chat 2 and on `main`: credits paid and spent, the owned upgrades, home in the den, the Upgrades screen, the ways home. Not yet on the phone.

**Open, in this order (chat 3):**

1. **The phone round of chat 2's screens** (`docs/sessions/TOR-T25-r1.md`, the `guided-session` skill with its check; the 4443 https preview; TOR-T23 may hold
   the phone on 4444, ask first). Its rows:
   - A private tab: level 1 won (coins into the credits, about 1 s), the race's screen, level 2 won, then Upgrades opening by itself once, a purchase (its sound), `Next level`.
   - A card's home button; home: the den and the cat, the five buttons, under Safari's bars; Shop, Album and the gear are dim until this chat builds them.
   - The pause's Home after the first slide, with "Leaving counts as a lost level." in a running race, and the sound back at that tap (it resumes inside a click).
   - `Race over` under Safari's bars, with a level finished in the race first, in the same tab (`docs/sessions/TOR-T24-r3.md`, R4b); home's music for a full minute
     (it starts over at 48 s); the tick on a button in Chrome (`docs/sessions/TOR-T26-r2.md`, Results).
   The user's own phone save is from before the upgrades: it gets its won levels' pay at once.
2. **A sheet, then the build** of the shop, the mock ad, settings and the album (Q8 to Q11 decided). On sheet 1 already: the quiet button for the ad on both cards
   (`art/sheets/TOR-T25-sheet1.html`, `.quiet`). The round has room for that sheet only: two judging rounds a chat.
3. The read of the diff, from 5980dcd, and the close: chat 4.

**Where chat 3 plugs in:**

- `openShop` in `src/main.ts` is empty: the credits' "+" and a price out of reach call it. `home.shopButton`, `home.albumButton` and `topBar.settingsButton` are
  disabled in the line above it.
- A new screen is a file of its own like `src/ui/upgrades.ts`, styled in `src/ui/meta.css`, with the top row by `topBar.show(mode, credits)`; a new mode needs its
  lines in `meta.css`. `showWallet` repaints the credits and the marks; `topBar.fly(from, sum)` is the coins' flight, for the doubled pay and the packs too.
- The packs taken, the cards held and the new ones are fields of `Progress` (`src/meta/save.ts`, `readProgress`: an absent field must read as "none").
- "+15 s" needs `src/sim/sim.ts` and `src/race/race.ts` (Q8); both are on the Touches line. A win after it pays `winPay(level, 0)`.
- The album's farmers need lines in `src/view/` (Q11): only after TOR-T23, or agreed with it.

**Gotchas:**

- The main button must stay the card's last thing: the race's box is made as tall as the card (`Hud.cardTall`). A taller card moves `mainAt` in
  `tools/play_check.json`; `buttons` there counts the dimmed ones too.
- On the cards 60 px stay free above and below for the top row; the cat gives way first.
- `src/ui/pilot.ts` is TOR-T23's: home only calls its `eyesAt`.
- `rules.md`: sections 6 and 8 only. Section 9's list of events lacks `level_quit`, `upgrades_open` and `upgrade_buy`, which are logged: the coordinator's to place.
- **For the coordinator (Q12):** a new ticket, about 2 chats, after this one: the logo, the icon, the race's screens (saucers, medals and climb are plain CSS shapes in
  `src/race/race.css`) and an inventory of what else is a placeholder; TOR-T29 then loses its logo and icon.
- **Read little:** this ticket, `src/main.ts` (search `topBar`, `openUpgrades`, `goHome`), `src/ui/topBar.ts`, `src/ui/upgrades.ts`, `src/ui/meta.css`, `src/meta/save.ts`.

**Start line:**

**Model:** Opus, high effort.

`Read docs/tickets/TOR-T25-meta-screens.md and do it.`

## Run log

- **Chat 1 (2026-12-11, Opus, high):** the ticket's facts checked against the code and corrected, the round's questions written, nothing asked and nothing built.
  The chat was at 268k tokens, past the quiet zone (260k), when the last facts were in, so by the shared rules the round goes to a fresh chat. Run: `tools/price_table.ts`
  (PASS), `tools/race_prizes.ts`, and the bite batch on levels 1 to 10 at 40 seeds, 33 s (5 of 27 targets missed on today's clocks; its two upgrade sets agree on
  levels 1 and 2, where the plan has none, and differ on 5 to 10, so the switch is read). For TOR-T30: on level 4 the low bot won 85% with none and 57% with the
  plan's, the other way round; 40 seeds, cause unknown. No server was started.

- **Chat 2 (2026-12-11, Opus, high):** sheet 1 (`art/sheets/TOR-T25-sheet1.html`, 390 x 664, the game's own plates and cat), round 1 asked and answered: Q1 to Q12.
  Built: `src/meta/economy.ts` (the pay, buying, `?ups=`), `src/meta/save.ts` (the upgrades, the old save's pay), `src/ui/home.ts`, `topBar.ts`, `upgrades.ts`,
  `gives.ts`, `parts.ts`, `meta.css`; the pause's Home; `den_home.webp` from `art/hero/pack.py`.
  The fail case of Done when 2: chat 2's `save.test.ts` and `economy.test.ts` on the code before it (5980dcd's `src/`) fail at their import, since buying is not there (so the pay's own line was not shown to fail alone); on the new code they
  pass. `tools/price_table.ts` and `tools/race_prizes.ts` print the same as before: rounding the seconds up changes no price (the plan's seconds are whole).
  Checked: the files' tests 62 of 62, tsc clean; the play check on the preview build 75 of 78, its 3 misses old numbers (the win card's button now at 195,607; the win's pay in the credits), then the
  three runs that hold them and the new screens again on the last build, 31 of 31. Each screen looked at in shots at 390 x 664. Not on the phone yet. The chat passed its quiet zone during the build, so the
  phone round goes to chat 3.
